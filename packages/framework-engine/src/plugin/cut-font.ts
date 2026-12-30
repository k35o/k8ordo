import { once } from 'node:events';
import { createRequire } from 'node:module';
import { availableParallelism } from 'node:os';
import { Worker } from 'node:worker_threads';

import type SubsetFont from 'subset-font';

import type { Font } from '../runtime/fonts';

// 13 はライセンスの記載、14 はその URL。指定しないと切り出したファイルから消えるが、
// OFL などは配るフォントにも残すことを求めている
const LICENCE_NAMES = [13, 14];

const subsetter = async (): Promise<typeof SubsetFont> => {
  try {
    return (await import('subset-font')).default;
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code !== 'ERR_MODULE_NOT_FOUND') {
      throw error;
    }
    throw new Error(
      'framework: src/fonts.ts asks for fonts to be cut, which subset-font does, and it is not installed — add subset-font to the devDependencies',
      { cause: error },
    );
  }
};

const tableOf = (font: Buffer, tag: string): number | null => {
  const tables = font.readUInt16BE(4);
  for (let index = 0; index < tables; index += 1) {
    const record = 12 + index * 16;
    if (font.toString('latin1', record, record + 4) === tag) {
      return font.readUInt32BE(record + 8);
    }
  }
  return null;
};

const averageWidthAt = (font: Buffer): number | null => {
  const os2 = tableOf(font, 'OS/2');
  return os2 === null ? null : os2 + 2;
};

const weightAxisOf = (font: Buffer): readonly [number, number] | null => {
  const fvar = tableOf(font, 'fvar');
  if (fvar === null) return null;
  const axes = fvar + font.readUInt16BE(fvar + 4);
  const [count, size] = [
    font.readUInt16BE(fvar + 8),
    font.readUInt16BE(fvar + 10),
  ];
  for (let index = 0; index < count; index += 1) {
    const axis = axes + index * size;
    if (font.toString('latin1', axis, axis + 4) === 'wght') {
      // 16.16 の固定小数点
      return [
        font.readInt32BE(axis + 4) / 0x1_00_00,
        font.readInt32BE(axis + 12) / 0x1_00_00,
      ];
    }
  }
  return null;
};

const axesFor = (
  { family, weight }: Font,
  axis: readonly [number, number] | null,
): Record<string, number | { min: number; max: number }> | undefined => {
  const [min = 0, max = min] = [weight].flat();
  if (axis === null) {
    if (typeof weight === 'number') return undefined;
    throw new Error(
      `framework: src/fonts.ts gives '${family}' the weights ${weight.join('-')}, and its source is not a variable font — name the one weight it has`,
    );
  }
  if (min < axis[0] || max > axis[1]) {
    throw new Error(
      `framework: src/fonts.ts gives '${family}' the weight ${[weight].flat().join('-')}, and its source has ${axis.join('-')}`,
    );
  }
  return { wght: typeof weight === 'number' ? weight : { min, max } };
};

// woff2 の圧縮は、漢字の入った切り出し 1 つで数秒かかり、WebAssembly が呼んだスレッドの上で動く。
// ここで圧縮すると、切り出しが 1 つずつ順に並ぶうえ、ビルドのほかの仕事も止まるので、別のスレッドで動かす。
// ファイルに分けると、束ねて配る dist の中でも場所を合わせることになるので、字で渡す
const COMPRESS = `
const { parentPort, workerData } = require('node:worker_threads');
const { subsetFont, font, characters, options } = workerData;
require(subsetFont)(Buffer.from(font), characters, options).then((woff2) => {
  parentPort.postMessage(woff2);
});
`;

// 切り出しの数だけ同時に起こすと、細かく分けたフォントでメモリを使い切る
const MOST = availableParallelism();
let running = 0;
const waiting: Array<() => void> = [];

const compress = async (
  font: Buffer,
  characters: string,
  options: Omit<Parameters<typeof SubsetFont>[2], 'targetFormat'>,
): Promise<Buffer> => {
  if (running === MOST) {
    // 終わった方が、running を減らさずに場所を渡す
    await new Promise<void>((resolve) => {
      waiting.push(resolve);
    });
  } else {
    running += 1;
  }
  try {
    const worker = new Worker(COMPRESS, {
      eval: true,
      workerData: {
        subsetFont: createRequire(import.meta.url).resolve('subset-font'),
        font,
        characters,
        options: { ...options, targetFormat: 'woff2' },
      },
    });
    // worker の中で投げたエラーは error として届き、once がそれで reject する
    const [woff2] = (await once(worker, 'message')) as [Uint8Array];
    return Buffer.from(woff2);
  } finally {
    const next = waiting.shift();
    if (next === undefined) running -= 1;
    else next();
  }
};

/** Makes the woff2 of `font` holding `characters`, out of its whole file. */
export const cutFont = async (
  source: Buffer,
  font: Font,
  characters: string,
): Promise<Buffer> => {
  const subsetFont = await subsetter();
  const features =
    font.features === undefined ? {} : { keepFeatures: [...font.features] };
  const whole = await subsetFont(source, ' ', { targetFormat: 'sfnt' });
  const variationAxes = axesFor(font, weightAxisOf(whole));
  const cut = await subsetFont(source, characters, {
    targetFormat: 'sfnt',
    ...(variationAxes === undefined ? {} : { variationAxes }),
    ...features,
    preserveNameIds: LICENCE_NAMES,
  });
  // 太さを狭めると、フォントの平均の字幅が、残した字ではなく全部の字から計算し直されて
  // 縮む。Safari と Firefox は幅の指定が無い入力欄をこの値で測るので、元の値に戻す
  const [from, to] = [averageWidthAt(whole), averageWidthAt(cut)];
  if (from !== null && to !== null) {
    cut.writeInt16BE(whole.readInt16BE(from), to);
  }
  return compress(cut, characters, {
    ...features,
    preserveNameIds: LICENCE_NAMES,
  });
};
