import { createHash, randomUUID } from 'node:crypto';
import { existsSync } from 'node:fs';
import { glob, mkdir, readFile, rename, writeFile } from 'node:fs/promises';
import path from 'node:path';

import { runnerImport } from 'vite';
import type { Plugin } from 'vite';

import { defineFonts, fontName, readRange } from '../runtime/fonts';
import type { Font, FontCut } from '../runtime/fonts';
import { cutFont } from './cut-font';

/** Where an application says what its fonts are, from its root. */
export const FONTS_MODULE = 'src/fonts.ts';

/** The stylesheet of the application's `@font-face` rules. */
export const FONTS_STYLESHEET = 'virtual:k8ordo/fonts.css';

const VIRTUAL_FONTS = 'virtual:k8ordo/fonts';
const RESOLVED_FONTS = `\0${VIRTUAL_FONTS}`;
const OUT_DIR = '.k8ordo/fonts';

// 切り出し方を変えた版に上げたとき、前の版が切り出したファイルを使い回さない
const RECIPE = 1;

type CutFile = { readonly file: string; readonly cut: FontCut };

type Placed = {
  readonly stylesheet: string;
  readonly preloaded: readonly string[];
  /** The files `src/fonts.ts` imports, itself included. */
  readonly modules: readonly string[];
};

const heldBy = async (
  root: string,
  font: Font,
  index: number,
): Promise<ReadonlySet<string>> => {
  const { range, characters = '', charactersIn } = font.cuts[index] ?? {};
  const held = new Set(characters);
  if (charactersIn !== undefined) {
    const files = await Array.fromAsync(
      glob(
        charactersIn.filter((pattern) => !pattern.startsWith('!')),
        {
          cwd: root,
          exclude: charactersIn
            .filter((pattern) => pattern.startsWith('!'))
            .map((pattern) => pattern.slice(1)),
          withFileTypes: true,
        },
      ),
    );
    const texts = await Promise.all(
      files
        .filter((file) => file.isFile())
        .map((file) => readFile(path.join(file.parentPath, file.name), 'utf8')),
    );
    if (texts.length === 0) {
      throw new Error(
        `framework: ${FONTS_MODULE} cuts '${font.family}' to the characters in ${charactersIn.join(', ')}, and no file under ${root} is one of them`,
      );
    }
    for (const text of texts) for (const character of text) held.add(character);
  }
  const ranges = range === undefined ? null : readRange(range);
  const shown = new Set(
    [...held].filter((character) => {
      const point = character.codePointAt(0) ?? 0;
      return (
        !/\p{Cc}/u.test(character) &&
        (ranges === null ||
          ranges.some(([first, last]) => first <= point && point <= last))
      );
    }),
  );
  if (shown.size === 0) {
    throw new Error(
      `framework: ${FONTS_MODULE} cuts '${font.family}' to no character: cuts[${String(index)}] holds none${range === undefined ? '' : ` in ${range}`}`,
    );
  }
  return shown;
};

/** The characters each cut of `font` is made of. */
const charactersOf = async (root: string, font: Font): Promise<string[]> => {
  const held = await Promise.all(
    font.cuts.map((_, index) => heldBy(root, font, index)),
  );
  return held.map((characters, index) => {
    // ブラウザは、範囲の重なる @font-face を後ろから探す。後ろの切り出しにある字を
    // 前にも入れると、読まれない字の分だけファイルが重くなる
    const later = held.slice(index + 1);
    const own = [...characters].filter(
      (character) => !later.some((cut) => cut.has(character)),
    );
    if (own.length === 0) {
      throw new Error(
        `framework: ${FONTS_MODULE} cuts '${font.family}' to a file no page would read: the cuts after cuts[${String(index)}] hold all of its characters`,
      );
    }
    return own.toSorted().join('');
  });
};

const faceOf = (font: Font, { file, cut }: CutFile): string =>
  [
    '@font-face {',
    `  font-family: ${JSON.stringify(font.family)};`,
    `  font-weight: ${[font.weight].flat().join(' ')};`,
    '  font-display: swap;',
    // 小さい書体を CSS に data: で埋め込むと、preload した同じファイルを使わない
    `  src: url(${JSON.stringify(`./${path.basename(file)}?no-inline`)}) format("woff2");`,
    ...(cut.range === undefined ? [] : [`  unicode-range: ${cut.range};`]),
    '}',
    '',
  ].join('\n');

/**
 * dev と Storybook のように 2 つのプロセスが同じ書体を切り出すことがあるので、
 * 書きかけを配らせないよう、別の名前で書き終えてから置き換える。
 */
const replaceFile = async (
  file: string,
  content: Buffer | string,
): Promise<void> => {
  const written = `${file}.${randomUUID()}.tmp`;
  await writeFile(written, content);
  await rename(written, file);
};

const readOr = async (file: string): Promise<string | null> =>
  existsSync(file) ? readFile(file, 'utf8') : null;

/** Cuts the fonts whose characters or source changed since the last cut. */
const placeFonts = async (
  root: string,
  locate: (source: string) => Promise<string | null>,
): Promise<Placed> => {
  const module = path.join(root, FONTS_MODULE);
  const { module: exported, dependencies } = await runnerImport<{
    default?: readonly Font[];
  }>(module, { root, logLevel: 'silent' });
  if (exported.default === undefined) {
    throw new Error(
      `framework: ${FONTS_MODULE} has no default export — export what defineFonts() returns`,
    );
  }
  const fonts = defineFonts(exported.default);
  const outDir = path.join(root, OUT_DIR);
  await mkdir(outDir, { recursive: true });

  const placed = await Promise.all(
    fonts.map(async (font) => {
      const file = await locate(font.source);
      if (file === null || !existsSync(file)) {
        throw new Error(
          `framework: ${FONTS_MODULE} cuts '${font.family}' out of ${font.source}, and there is no such file`,
        );
      }
      const source = await readFile(file);
      const { weight, features } = font;
      const characters = await charactersOf(root, font);
      return Promise.all(
        font.cuts.map(async (cut, index): Promise<CutFile> => {
          const cutTo = characters[index] ?? '';
          const target = path.join(
            outDir,
            `${fontName(font)}-${String(index)}.woff2`,
          );
          const key = createHash('sha256')
            .update(source)
            .update(JSON.stringify([RECIPE, cutTo, weight, features]))
            .digest('hex');
          const keyFile = `${target}.key`;
          if (!existsSync(target) || (await readOr(keyFile)) !== key) {
            await replaceFile(target, await cutFont(source, font, cutTo));
            await replaceFile(keyFile, key);
          }
          return { file: target, cut };
        }),
      );
    }),
  );

  const stylesheet = path.join(outDir, 'fonts.css');
  const rules = fonts
    .flatMap((font, index) =>
      (placed[index] ?? []).map((file) => faceOf(font, file)),
    )
    .join('\n');
  if ((await readOr(stylesheet)) !== rules) {
    await replaceFile(stylesheet, rules);
  }
  return {
    stylesheet,
    preloaded: placed
      .flat()
      .filter(({ cut }) => cut.preload === true)
      .map(({ file }) => file),
    modules: [module, ...dependencies.map((file) => path.resolve(root, file))],
  };
};

/**
 * `virtual:k8ordo/fonts`, which the RSC entry renders beside every page: the
 * stylesheet and the preloads. `preload()` rather than a `<link>`, for which
 * React writes a second preload of the same URL.
 */
const fontsModuleSource = ({ preloaded }: Placed): string =>
  [
    "import { preload } from 'react-dom';",
    `import '${FONTS_STYLESHEET}';`,
    ...preloaded.map(
      (file, index) =>
        `import font${String(index)} from ${JSON.stringify(`${file}?url&no-inline`)};`,
    ),
    '',
    'export const Fonts = () => {',
    ...preloaded.map(
      (_, index) =>
        `  preload(font${String(index)}, { as: 'font', type: 'font/woff2' });`,
    ),
    '  return import.meta.viteRsc.loadCss();',
    '};',
    '',
  ].join('\n');

/**
 * The fonts `src/fonts.ts` names, as the stylesheet
 * `virtual:k8ordo/fonts.css`. `framework()` holds it and places the
 * stylesheet in every page; a Storybook, which runs without `framework()`,
 * takes the plugin by itself and imports the stylesheet in its preview.
 */
export const fonts = (): Plugin => {
  let root = '';
  let placing: Promise<Placed> | undefined;
  let modules: readonly string[] = [];

  const place = (
    locate: (source: string) => Promise<string | null>,
  ): Promise<Placed> => {
    placing ??= placeFonts(root, locate).then(
      (placed) => {
        ({ modules } = placed);
        return placed;
      },
      (error: unknown) => {
        placing = undefined;
        throw error;
      },
    );
    return placing;
  };

  return {
    name: 'k8ordo:fonts',
    enforce: 'pre',

    configResolved(config) {
      ({ root } = config);
    },

    configureServer(server) {
      server.watcher.on('all', (_event, file) => {
        const changed = path.resolve(file);
        if (
          changed === path.join(root, FONTS_MODULE) ||
          modules.includes(changed)
        ) {
          void server.restart();
        }
      });
    },

    // 切り出しは buildStart ではなくここで始める。アプリのプラグインが buildStart で
    // 書き出したファイルの字も、集められるようにするため
    async resolveId(source) {
      if (source === VIRTUAL_FONTS) return RESOLVED_FONTS;
      if (source !== FONTS_STYLESHEET) return null;
      if (!existsSync(path.join(root, FONTS_MODULE))) {
        throw new Error(
          `framework: ${FONTS_STYLESHEET} holds the fonts ${FONTS_MODULE} names, and ${root} has no ${FONTS_MODULE}`,
        );
      }
      return (await place((font) => located(this, root, font))).stylesheet;
    },

    async load(id) {
      if (id !== RESOLVED_FONTS) return null;
      if (!existsSync(path.join(root, FONTS_MODULE))) {
        return 'export const Fonts = null;\n';
      }
      return fontsModuleSource(
        await place((font) => located(this, root, font)),
      );
    },
  };
};

type Resolver = {
  readonly resolve: (
    source: string,
    importer: string,
  ) => Promise<{ readonly id: string } | null>;
};

const located = async (
  context: Resolver,
  root: string,
  source: string,
): Promise<string | null> =>
  (await context.resolve(source, path.join(root, FONTS_MODULE)))?.id ?? null;
