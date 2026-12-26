import { describe, expect, it } from 'vite-plus/test';

import { defineFonts, fontName, readRange } from './fonts';
import type { Font } from './fonts';

const FONT: Font = {
  family: 'M PLUS 2',
  source: './m-plus-2.ttf',
  weight: 700,
  cuts: [{ characters: 'a' }],
};

const given = (font: object): readonly Font[] => [{ ...FONT, ...font }];

describe('defineFonts', () => {
  it('returns the fonts it was given', () => {
    expect(defineFonts([FONT])).toStrictEqual([FONT]);
  });

  it.each([
    ['a list with nothing in it', [], /takes a list of fonts, and got none/u],
    [
      'an option it does not have',
      given({ style: 'italic' }),
      /cannot take fonts\[0\]: it has style, and a font takes family, source, weight, features, cuts/u,
    ],
    ['no family', given({ family: '' }), /it has no family/u],
    ['no source', given({ source: undefined }), /it has no source/u],
    [
      'a weight no font has',
      given({ weight: 'bold' }),
      /it has the weight "bold", and a weight is a number from 1 to 1000/u,
    ],
    [
      'a pair of weights the heavier first',
      given({ weight: [700, 400] }),
      /it has the weight \[700,400\]/u,
    ],
    [
      'a feature that is not a tag',
      given({ features: ['tabular-nums'] }),
      /it has features that are not a list of OpenType tags/u,
    ],
    ['no cuts', given({ cuts: [] }), /it has no cuts/u],
    [
      'a cut with no characters',
      given({ cuts: [{ preload: true }] }),
      /it has cuts\[0\], which holds no characters/u,
    ],
    [
      'a cut with an option it does not have',
      given({ cuts: [{ characters: 'a', unicodeRange: 'U+0-7F' }] }),
      /which has unicodeRange, and a cut takes range, characters, charactersIn, preload/u,
    ],
    [
      'a range that is not one',
      given({ cuts: [{ characters: 'a', range: '0-7F' }] }),
      /which has the range "0-7F", and a range is like 'U\+0-2FFF'/u,
    ],
    [
      'the same family and weight twice',
      [FONT, FONT],
      /was given 'M PLUS 2' at 700 twice — put its cuts in one font/u,
    ],
  ])('refuses %s', (_, fonts, message) => {
    expect(() => defineFonts(fonts)).toThrow(TypeError);
    expect(() => defineFonts(fonts)).toThrow(message);
  });
});

describe('readRange', () => {
  it.each([
    ['U+26', [[0x26, 0x26]]],
    ['u+0-7f', [[0, 0x7f]]],
    [
      'U+3000-30FF, U+4E00-9FFF',
      [
        [0x30_00, 0x30_ff],
        [0x4e_00, 0x9f_ff],
      ],
    ],
    ['U+4??', null],
    ['U+7F-0', null],
    ['U+110000', null],
    ['', null],
  ])('reads %s', (range, expected) => {
    expect(readRange(range)).toStrictEqual(expected);
  });
});

describe('fontName', () => {
  it.each([
    [FONT, 'm-plus-2-700'],
    [{ ...FONT, weight: [400, 700] as const }, 'm-plus-2-400-700'],
    [{ ...FONT, family: '源ノ角ゴシック' }, '源ノ角ゴシック-700'],
  ])('names the files of %o', (font, name) => {
    expect(fontName(font)).toBe(name);
  });
});
