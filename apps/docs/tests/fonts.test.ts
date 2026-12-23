import subsetFont from 'subset-font';
import { beforeAll, describe, expect, it } from 'vite-plus/test';

import { cutSiteFonts, siteCharacters } from '../scripts/site-fonts.ts';

describe('siteCharacters', () => {
  it.each([
    [
      'the weekdays Intl names in a calendar',
      [1, 2, 3, 4, 5, 6, 7]
        .map((day) =>
          new Intl.DateTimeFormat('ja', { weekday: 'short' }).format(
            new Date(2026, 0, day),
          ),
        )
        .join(''),
    ],
    ['the marks beside emphasised Japanese in Prose', '﹅'],
    ['the dots a browser hides a password behind', '•●'],
    ['kana that only a visitor would type', 'ゎゐゑゔヱヷ'],
  ])('has %s', async (_, characters) => {
    const cut = await siteCharacters();

    expect(
      [...new Set(characters)].filter((character) => !cut.has(character)),
    ).toStrictEqual([]);
  });
});

describe('cutSiteFonts', () => {
  let fonts: Readonly<Record<string, Buffer>>;

  beforeAll(async () => {
    fonts = await cutSiteFonts();
  }, 60_000);

  const uncompress = (name: string): Promise<Buffer> =>
    subsetFont(fonts[name], 'a', {
      targetFormat: 'sfnt',
      preserveNameIds: [13, 14],
    });

  it.each([
    ['m-plus-2-latin.woff2', 'SIL Open Font License'],
    ['m-plus-2-japanese.woff2', 'SIL Open Font License'],
    ['noto-sans-jp-latin.woff2', 'SIL Open Font License'],
    ['noto-sans-jp-japanese.woff2', 'SIL Open Font License'],
    ['jetbrains-mono.woff2', 'https://scripts.sil.org/OFL'],
  ])('leaves the licence in %s', async (name, licence) => {
    const font = await uncompress(name);

    const utf16be = Buffer.from(licence, 'utf16le').swap16();
    expect(font.indexOf(utf16be)).not.toBe(-1);
  });

  // macOS の Chromium はこの値を使わないので、手元の画面では縮んでも気づけない
  it('keeps the average character width that Safari and Firefox size an input with no width by', async () => {
    const font = await uncompress('noto-sans-jp-latin.woff2');

    const os2 = font.readUInt32BE(font.indexOf('OS/2') + 8);
    expect(font.readInt16BE(os2 + 2)).toBe(981);
  });
});
