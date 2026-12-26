import { mkdir, mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import path from 'node:path';

import subsetFont from 'subset-font';
import { build } from 'vite';
import {
  afterAll,
  afterEach,
  beforeAll,
  describe,
  expect,
  it,
} from 'vite-plus/test';

import { buildFixture, serveFixture } from '../../fixtures/build';
import type { BuiltFixture } from '../../fixtures/build';
import type { Font } from '../runtime/fonts';
import { fonts } from './fonts';

const JETBRAINS_MONO =
  '@fontsource-variable/jetbrains-mono/files/jetbrains-mono-latin-wght-normal.woff2';

/** What the first `href` matched by `pattern` in `html` is, or a URL of nothing. */
const hrefOf = (html: string, pattern: RegExp): string =>
  pattern.exec(html)?.groups?.href ?? '/none';

const extensionsOf = (outputs: Awaited<ReturnType<typeof build>>): string[] =>
  [outputs]
    .flat()
    .flatMap((built) => ('output' in built ? built.output : []))
    .map(({ fileName }) => path.extname(fileName))
    .toSorted();

const fontSizesOf = (outputs: Awaited<ReturnType<typeof build>>): number[] =>
  [outputs]
    .flat()
    .flatMap((built) => ('output' in built ? built.output : []))
    .flatMap((file) =>
      file.type === 'asset' && file.fileName.endsWith('.woff2')
        ? [file.source.length]
        : [],
    )
    .toSorted((a, b) => a - b);

/** Whether `font` has a glyph for `character`. */
const holds = async (font: Buffer, character: string): Promise<boolean> => {
  // 字形が無い字だけを切り出したフォントは、.notdef だけになる
  const only = async (text: string): Promise<number> =>
    (await subsetFont(font, text, { targetFormat: 'sfnt' })).length;
  return (await only(character)) > (await only('\u{E000}'));
};

describe('an application with src/fonts.ts', () => {
  let built: BuiltFixture | undefined;
  let html = '';
  let css = '';

  const client = (href: string): Promise<Buffer> =>
    readFile(path.join(built?.out ?? '', 'client', href));

  const cutFor = async (range: string): Promise<Buffer> => {
    const face = css.split('@font-face').find((rule) => rule.includes(range));
    const url = /url\((?<url>[^)]+)\)/u.exec(face ?? '')?.groups?.url ?? '';
    return client(url.replaceAll('"', ''));
  };

  beforeAll(async () => {
    built = await buildFixture('fonts');
    html = await (
      await built.handler(new Request('https://k8ordo.test/'))
    ).text();
    const sheet = /<link[^>]*rel="stylesheet"[^>]*href="(?<href>[^"]+)"/u.exec(
      html,
    )?.groups?.href;
    css = (await client(sheet ?? '')).toString('utf8');
  }, 120_000);

  afterAll(async () => {
    await built?.dispose();
  });

  it('links a stylesheet with a rule for each cut, in the order they are listed', () => {
    expect(css.match(/unicode-range:[^;}]+/gu)).toStrictEqual([
      'unicode-range:U+80-FF',
      'unicode-range:U+0-7F',
    ]);
    expect(css).toContain('font-weight:400 700');
    expect(css).toContain('font-display:swap');
  });

  it('preloads the cut that asks to be, once, by the URL the stylesheet names', () => {
    const preloads = [...html.matchAll(/<link[^>]*rel="preload"[^>]*>/gu)].map(
      ([link]) => link,
    );
    expect(preloads).toHaveLength(1);
    const [preload = ''] = preloads;
    expect(preload).toContain('as="font"');
    expect(preload).toContain('crossorigin=""');
    const href = hrefOf(preload, /href="(?<href>[^"]+)"/u);
    expect(css.split('@font-face').at(-1)).toContain(href);
  });

  it('holds what the files it names spell and what it was given, in the range of the cut', async () => {
    const accented = await cutFor('U+80-FF');
    const ascii = await cutFor('U+0-7F');
    expect(await holds(accented, 'é')).toBe(true);
    expect(await holds(accented, 'è')).toBe(true);
    expect(await holds(accented, 'c')).toBe(false);
    expect(await holds(ascii, 'c')).toBe(true);
    expect(await holds(ascii, 'è')).toBe(false);
  });

  it('leaves out the files a pattern starting with ! names', async () => {
    expect(await holds(await cutFor('U+0-7F'), '~')).toBe(false);
  });

  it('places them for a page under vite dev', async () => {
    const served = await serveFixture('fonts', { mode: 'server' });
    try {
      const page = await (await fetch(`${served.origin}/`)).text();
      const sheet = hrefOf(page, /href="(?<href>[^"]+fonts\.css[^"]*)"/u);
      const answered = await fetch(`${served.origin}${sheet}`, {
        headers: { accept: 'text/css' },
      });
      expect(await answered.text()).toContain('@font-face');
      const font = hrefOf(page, /rel="preload"[^>]*href="(?<href>[^"]+)"/u);
      expect((await fetch(`${served.origin}${font}`)).status).toBe(200);
    } finally {
      await served.close();
    }
  }, 60_000);
});

describe('fonts() by itself', () => {
  const roots: string[] = [];

  afterEach(async () => {
    for (const root of roots.splice(0)) {
      await rm(root, { recursive: true, force: true });
    }
  });

  const app = async (source: string | null): Promise<string> => {
    // パッケージの書体を解決できるよう、このパッケージの下に置く
    const root = await mkdtemp(
      path.join(import.meta.dirname, '../../node_modules/.fonts-'),
    );
    roots.push(root);
    await mkdir(path.join(root, 'src'));
    await writeFile(
      path.join(root, 'src/preview.js'),
      "import 'virtual:k8ordo/fonts.css';",
    );
    if (source !== null) {
      await writeFile(path.join(root, 'src/fonts.ts'), source);
    }
    return root;
  };

  const run = async (source: string | null) => {
    const root = await app(source);
    return build({
      root,
      configFile: false,
      logLevel: 'silent',
      plugins: [fonts()],
      build: { write: false, rolldownOptions: { input: 'src/preview.js' } },
    });
  };

  const exporting = (font: Partial<Font>): string =>
    `export default [${JSON.stringify({
      family: 'Code',
      source: JETBRAINS_MONO,
      weight: 400,
      cuts: [{ characters: 'a' }],
      ...font,
    })}];`;

  it('answers virtual:k8ordo/fonts.css where the framework does not run', async () => {
    expect(extensionsOf(await run(exporting({})))).toStrictEqual([
      '.css',
      '.js',
      '.woff2',
    ]);
  });

  it('makes a character two cuts name part of the later one only', async () => {
    const sizes = async (cuts: Font['cuts']): Promise<number[]> =>
      fontSizesOf(await run(exporting({ cuts })));

    expect(
      await sizes([{ characters: 'abcdef' }, { characters: 'defghi' }]),
    ).toStrictEqual(
      await sizes([{ characters: 'abc' }, { characters: 'defghi' }]),
    );
  });

  it.each([
    [
      'no src/fonts.ts',
      null,
      /framework: virtual:k8ordo\/fonts\.css holds the fonts src\/fonts\.ts names, and .+ has no src\/fonts\.ts/u,
    ],
    [
      'no default export',
      'export const fonts = [];',
      /framework: src\/fonts\.ts has no default export — export what defineFonts\(\) returns/u,
    ],
    [
      'a source that is not there',
      exporting({ source: './nowhere.ttf' }),
      /framework: src\/fonts\.ts cuts 'Code' out of \.\/nowhere\.ttf, and there is no such file/u,
    ],
    [
      'patterns no file matches',
      exporting({ cuts: [{ charactersIn: ['src/**/*.mdx'] }] }),
      /framework: src\/fonts\.ts cuts 'Code' to the characters in src\/\*\*\/\*\.mdx, and no file under .+ is one of them/u,
    ],
    [
      'a cut whose range none of its characters is in',
      exporting({ cuts: [{ characters: 'a', range: 'U+3000-30FF' }] }),
      /framework: src\/fonts\.ts cuts 'Code' to no character: cuts\[0\] holds none in U\+3000-30FF/u,
    ],
    [
      'a cut whose characters the later ones hold',
      exporting({ cuts: [{ characters: 'a' }, { characters: 'ab' }] }),
      /framework: src\/fonts\.ts cuts 'Code' to a file no page would read: the cuts after cuts\[0\] hold all of its characters/u,
    ],
    [
      'a weight the source does not have',
      exporting({ weight: 900 }),
      /framework: src\/fonts\.ts gives 'Code' the weight 900, and its source has 100-800/u,
    ],
  ])('stops the build for %s', async (_, source, message) => {
    await expect(run(source)).rejects.toThrow(message);
  });
});
