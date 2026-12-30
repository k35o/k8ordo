import { readFile } from 'node:fs/promises';
import { createRequire } from 'node:module';
import { availableParallelism } from 'node:os';

import subsetFont from 'subset-font';
import { beforeAll, describe, expect, it } from 'vite-plus/test';

import type { Font } from '../runtime/fonts';
import { cutFont } from './cut-font';

const CODE: Font = {
  family: 'JetBrains Mono',
  source: 'jetbrains-mono',
  weight: [400, 700],
  cuts: [{ characters: 'a' }],
};

const opened = (font: Buffer): Promise<Buffer> =>
  subsetFont(font, 'a', { targetFormat: 'sfnt', preserveNameIds: [13, 14] });

describe('cutFont', () => {
  let source: Buffer;

  beforeAll(async () => {
    source = await readFile(
      createRequire(import.meta.url).resolve(
        '@fontsource-variable/jetbrains-mono/files/jetbrains-mono-latin-wght-normal.woff2',
      ),
    );
  });

  it('leaves the licence in the file', async () => {
    const cut = await opened(await cutFont(source, CODE, 'a'));

    const licence = Buffer.from('https://scripts.sil.org/OFL', 'utf16le');
    expect(cut.indexOf(licence.swap16())).not.toBe(-1);
  });

  it('keeps the average character width that Safari and Firefox size an input with no width by', async () => {
    const averageWidth = (font: Buffer): number =>
      font.readInt16BE(font.readUInt32BE(font.indexOf('OS/2') + 8) + 2);

    const cut = await opened(await cutFont(source, CODE, 'a'));
    expect(averageWidth(cut)).toBe(averageWidth(await opened(source)));
  });

  it('makes the same files of cuts asked for at once as of one at a time', async () => {
    // 同時に動かす上限（コア数）を超える数
    const texts = Array.from(
      { length: availableParallelism() + 2 },
      (_, index) => String.fromCodePoint(97 + (index % 26), 65 + (index % 26)),
    );
    const alone: Buffer[] = [];
    for (const text of texts) alone.push(await cutFont(source, CODE, text));

    await expect(
      Promise.all(texts.map((text) => cutFont(source, CODE, text))),
    ).resolves.toStrictEqual(alone);
  });

  it('makes a variable font with one weight a static one', async () => {
    const variable = await opened(await cutFont(source, CODE, 'a'));
    const bold = await opened(
      await cutFont(source, { ...CODE, weight: 700 }, 'a'),
    );

    expect(variable.indexOf('fvar')).not.toBe(-1);
    expect(bold.indexOf('fvar')).toBe(-1);
  });

  it('takes a static font at the weight it is given, and refuses two', async () => {
    const bold = await cutFont(source, { ...CODE, weight: 700 }, 'ab');

    await expect(
      cutFont(bold, { ...CODE, weight: 700 }, 'a'),
    ).resolves.toBeInstanceOf(Buffer);
    await expect(cutFont(bold, CODE, 'a')).rejects.toThrow(
      "framework: src/fonts.ts gives 'JetBrains Mono' the weights 400-700, and its source is not a variable font — name the one weight it has",
    );
  });
});
