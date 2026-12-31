import { createHash } from 'node:crypto';
import { existsSync } from 'node:fs';
import { mkdir, readFile } from 'node:fs/promises';
import path from 'node:path';

import type Sharp from 'sharp';
import type { Plugin } from 'vite';

import { replaceFile } from './replace-file';

const OUT_DIR = '.k8ordo/images';

/** Narrower copies are made at the ones below the width of the image. */
const WIDTHS = [640, 960, 1280, 1920, 2560, 3840];

// sharp の既定の 50 では、画面を写した画像の文字がにじむ
const QUALITY = 65;

// 変換の時間は、ほとんどが AV1 の圧縮で決まる。sharp の既定の 4 と比べて、3 は見た目が変わらないまま
// 時間が半分以下になり、数 % 重くなるだけで済む。2 からは細かい所の画質が落ちる
const EFFORT = 3;

// 作り方を変えた版に上げたとき、前の版が作ったファイルを使い回さない
const RECIPE = 2;

type Copy = { readonly width: number; readonly file: string };

type Imported = {
  readonly width: number;
  readonly height: number;
  /** From the narrowest; the last is the image at its own width. */
  readonly copies: readonly Copy[];
};

/** What is kept in the directory of a content, whichever files hold it. */
type Made = {
  readonly width: number;
  readonly height: number;
  /** The image itself is served at its own width; `copies` are the narrower. */
  readonly servedAsIs: boolean;
  /** Named within the directory, from the narrowest. */
  readonly copies: readonly Copy[];
};

const encoder = async (asked: string): Promise<typeof Sharp> => {
  try {
    return (await import('sharp')).default;
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code !== 'ERR_MODULE_NOT_FOUND') {
      throw error;
    }
    throw new Error(
      `framework: ${asked} is resized by sharp, and it is not installed — add sharp to the devDependencies`,
      { cause: error },
    );
  }
};

const make = async (
  file: string,
  source: Buffer,
  dir: string,
  asked: string,
): Promise<Made> => {
  const sharp = await encoder(asked);
  const {
    format,
    compression,
    pages = 1,
    orientation = 1,
    autoOrient: { width, height },
  } = await sharp(source)
    .metadata()
    .catch((error: unknown) => {
      throw new Error(`framework: ${asked} is not an image sharp can read`, {
        cause: error,
      });
    });
  if (format === 'svg') {
    throw new Error(
      `framework: ${asked} is an SVG, which is drawn sharp at any width — import it without ?img`,
    );
  }
  if (pages > 1) {
    throw new Error(
      `framework: ${asked} is animated, and a resized copy would be a still — import it without ?img`,
    );
  }

  await mkdir(dir, { recursive: true });
  // AVIF をもう一度 AVIF にすると、大きくなるか荒れるだけなので、元のファイルを配り、
  // いちばん時間のかかる元の幅では作らない
  const servedAsIs = compression === 'av1' && orientation === 1;
  const narrower = WIDTHS.filter((each) => each < width);
  const encoded = await Promise.all(
    (servedAsIs ? narrower : [...narrower, width]).map(async (each) => ({
      width: each,
      content: await sharp(source)
        .autoOrient()
        .resize({ width: each })
        .avif({ quality: QUALITY, effort: EFFORT })
        .toBuffer(),
    })),
  );
  const heaviest = servedAsIs
    ? source.length
    : (encoded.at(-1)?.content.length ?? 0);
  const { name } = path.parse(file);
  const copies = await Promise.all(
    encoded
      // 元とほとんど変わらない重さの版は、選ばれても得が無い
      .filter(
        (copy) => copy.width === width || copy.content.length < heaviest * 0.9,
      )
      .map(async (copy): Promise<Copy> => {
        const made = `${name}-${String(copy.width)}w.avif`;
        await replaceFile(path.join(dir, made), copy.content);
        return { width: copy.width, file: made };
      }),
  );
  return { width, height, servedAsIs, copies };
};

const imageModuleSource = ({ width, height, copies }: Imported): string => {
  const own = copies.length - 1;
  return [
    ...copies.map(
      (copy, index) =>
        `import copy${String(index)} from ${JSON.stringify(`${copy.file}?url&no-inline`)};`,
    ),
    '',
    'export default {',
    `  src: copy${String(own)},`,
    `  srcSet: ${
      own === 0
        ? 'undefined'
        : `[${copies.map((copy, index) => `copy${String(index)} + ' ${String(copy.width)}w'`).join(', ')}].join(', ')`
    },`,
    `  width: ${String(width)},`,
    `  height: ${String(height)},`,
    '};',
    '',
  ].join('\n');
};

/**
 * `import photo from './photo.png?img'`: the image as AVIF, at its own width
 * and at narrower ones, as the `src`, `srcSet`, `width` and `height` an
 * `<img>` takes. `framework()` holds it; a Storybook or a test, which run
 * without `framework()`, take the plugin by itself.
 */
export const images = (): Plugin => {
  let root = '';
  const making = new Map<string, Promise<Imported>>();

  const importedOf = async (file: string): Promise<Imported> => {
    const source = await readFile(file);
    const key = createHash('sha256')
      .update(JSON.stringify([RECIPE, WIDTHS, QUALITY, EFFORT]))
      .update(source)
      .digest('hex')
      .slice(0, 16);
    const asked = `${path.relative(root, file)}?img`;
    const dir = path.join(root, OUT_DIR, key);
    const listed = path.join(dir, `${path.parse(file).name}.json`);
    // 同じ画像は、rsc・ssr・client の 3 つの環境から続けて求められる
    return making.getOrInsertComputed(`${file}\0${key}`, async () => {
      let made: Made;
      if (existsSync(listed)) {
        made = JSON.parse(await readFile(listed, 'utf8')) as Made;
      } else {
        made = await make(file, source, dir, asked);
        await replaceFile(listed, JSON.stringify(made));
      }
      const { width, height, servedAsIs } = made;
      const copies = made.copies.map((copy) => ({
        width: copy.width,
        file: path.join(dir, copy.file),
      }));
      return {
        width,
        height,
        copies: servedAsIs ? [...copies, { width, file }] : copies,
      };
    });
  };

  return {
    name: 'k8ordo:images',
    enforce: 'pre',

    configResolved(config) {
      ({ root } = config);
    },

    async load(id) {
      const [file = '', query = ''] = id.split('?');
      if (!new URLSearchParams(query).has('img')) return null;
      if (!path.isAbsolute(file) || !existsSync(file)) return null;
      return imageModuleSource(await importedOf(file));
    },
  };
};
