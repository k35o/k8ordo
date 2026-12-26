import { describe, expect, it } from 'vite-plus/test';

import { siteCharacters } from './site-characters.ts';

describe('the characters the fonts are cut to', () => {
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
  ])('have %s', async (_, characters) => {
    const cut = await siteCharacters();

    expect(
      [...new Set(characters)].filter((character) => !cut.has(character)),
    ).toStrictEqual([]);
  });
});
