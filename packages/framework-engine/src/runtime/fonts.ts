/**
 * `@k8ordo/framework/fonts`: what `src/fonts.ts` says the application's
 * fonts are. The framework cuts them out of the whole fonts, writes their
 * `@font-face` rules and preloads the ones that ask, so an application
 * names its fonts here and in a `font-family`, and nowhere else.
 */

/** One file cut out of a font: the characters it holds, and when it is read. */
export type FontCut = {
  /**
   * The `unicode-range` a browser reads the file for, as CSS writes it:
   * `U+0-2FFF`, or several with commas. A character of the cut outside it
   * is left out of the file. Without it, the file is read by every page
   * using the family.
   */
  readonly range?: string;
  /** Characters the file holds. */
  readonly characters?: string;
  /**
   * Files whose every character the file holds: glob patterns from the
   * application's root, where one starting with `!` leaves files out.
   */
  readonly charactersIn?: readonly string[];
  /** Asked for by every page's HTML, before the stylesheet is read. */
  readonly preload?: boolean;
};

export type Font = {
  /** The name a `font-family` uses. */
  readonly family: string;
  /**
   * The whole font, a `.ttf`, `.otf`, `.woff` or `.woff2`: a path relative
   * to `src/fonts.ts`, or a file of an installed package.
   */
  readonly source: string;
  /**
   * The weight the family has from this font, or the lightest and the
   * heaviest of a variable one. A variable font is cut down to it.
   */
  readonly weight: number | readonly [number, number];
  /**
   * The OpenType features the files keep, `kern` and `palt` among them. All
   * of the font's, unless told; a feature left out does nothing in CSS.
   */
  readonly features?: readonly string[];
  /** The files. A character two of them name goes into the later one. */
  readonly cuts: readonly [FontCut, ...FontCut[]];
};

const FONT_KEYS = ['family', 'source', 'weight', 'features', 'cuts'];
const CUT_KEYS = ['range', 'characters', 'charactersIn', 'preload'];

const LAST_CODE_POINT = 0x10_ff_ff;

/**
 * The code points a `unicode-range` covers, or `null` when it is not one.
 * `U+4??` is the same as `U+400-4FF`, which is the one way to write it here.
 */
export const readRange = (
  range: string,
): ReadonlyArray<readonly [number, number]> | null => {
  const read = range.split(',').map((part) => {
    const matched =
      /^U\+(?<first>[\da-f]{1,6})(?:-(?<last>[\da-f]{1,6}))?$/iu.exec(
        part.trim(),
      )?.groups;
    if (matched?.first === undefined) return null;
    const first = Number.parseInt(matched.first, 16);
    const last = Number.parseInt(matched.last ?? matched.first, 16);
    return first <= last && last <= LAST_CODE_POINT
      ? ([first, last] as const)
      : null;
  });
  return read.every((part) => part !== null) ? read : null;
};

const isWeight = (value: unknown): value is number =>
  typeof value === 'number' && value >= 1 && value <= 1000;

const isWeightRange = (value: unknown): value is readonly [number, number] => {
  if (!Array.isArray(value) || value.length !== 2) return false;
  const [lightest, heaviest] = value as unknown[];
  return isWeight(lightest) && isWeight(heaviest) && lightest < heaviest;
};

const isText = (value: unknown): value is string =>
  typeof value === 'string' && value.trim() !== '';

const isTextList = (value: unknown): value is readonly string[] =>
  Array.isArray(value) && value.length > 0 && value.every(isText);

const isRecord = (value: unknown): value is Readonly<Record<string, unknown>> =>
  typeof value === 'object' && value !== null && !Array.isArray(value);

const strays = (value: object, known: readonly string[]): string[] =>
  Object.keys(value).filter((key) => !known.includes(key));

const cutProblem = (cut: unknown): string | null => {
  if (!isRecord(cut)) return 'is not an object';
  const unknown = strays(cut, CUT_KEYS);
  if (unknown.length > 0) {
    return `has ${unknown.join(', ')}, and a cut takes ${CUT_KEYS.join(', ')}`;
  }
  const { range, characters, charactersIn, preload } = cut;
  if (
    range !== undefined &&
    (typeof range !== 'string' || readRange(range) === null)
  ) {
    return `has the range ${JSON.stringify(range)}, and a range is like 'U+0-2FFF' or 'U+3000-30FF, U+4E00-9FFF'`;
  }
  if (characters === undefined && charactersIn === undefined) {
    return 'holds no characters — give it characters, charactersIn, or both';
  }
  if (characters !== undefined && typeof characters !== 'string') {
    return 'has characters that are not a string';
  }
  if (charactersIn !== undefined && !isTextList(charactersIn)) {
    return "has a charactersIn that is not a list of patterns, like ['src/**/*.tsx']";
  }
  if (preload !== undefined && typeof preload !== 'boolean') {
    return 'has a preload that is not true or false';
  }
  return null;
};

const fontProblem = (font: unknown): string | null => {
  if (!isRecord(font)) return 'is not an object';
  const unknown = strays(font, FONT_KEYS);
  if (unknown.length > 0) {
    return `has ${unknown.join(', ')}, and a font takes ${FONT_KEYS.join(', ')}`;
  }
  const { family, source, weight, features, cuts } = font;
  if (!isText(family)) return 'has no family, the name a font-family uses';
  if (!isText(source)) return 'has no source, the file of the whole font';
  if (!isWeight(weight) && !isWeightRange(weight)) {
    return `has the weight ${JSON.stringify(weight)}, and a weight is a number from 1 to 1000, or a pair of them, the lighter first`;
  }
  if (
    features !== undefined &&
    !(isTextList(features) && features.every((tag) => /^\w{4}$/u.test(tag)))
  ) {
    return "has features that are not a list of OpenType tags, like ['kern', 'palt']";
  }
  if (!Array.isArray(cuts) || cuts.length === 0) {
    return 'has no cuts, the files to make of it';
  }
  for (const [index, cut] of cuts.entries()) {
    const problem = cutProblem(cut);
    if (problem !== null) return `has cuts[${String(index)}], which ${problem}`;
  }
  return null;
};

/** What the files of `font` are named after, and what no two fonts share. */
export const fontName = ({ family, weight }: Font): string =>
  `${family
    .toLowerCase()
    .replaceAll(/[^\p{L}\p{N}]+/gu, '-')
    .replaceAll(/^-|-$/gu, '')}-${[weight].flat().join('-')}`;

/**
 * The application's fonts, for `src/fonts.ts` to export by default.
 *
 * ```ts
 * export default defineFonts([
 *   {
 *     family: 'M PLUS 2',
 *     source: './styles/fonts/m-plus-2.ttf',
 *     weight: 700,
 *     cuts: [
 *       { range: 'U+3000-FFEF', charactersIn: ['src/**\/*.tsx'] },
 *       { range: 'U+0-2FFF', charactersIn: ['src/**\/*.tsx'], preload: true },
 *     ],
 *   },
 * ]);
 * ```
 */
export const defineFonts = (fonts: readonly Font[]): readonly Font[] => {
  const given: unknown = fonts;
  if (!Array.isArray(given) || given.length === 0) {
    throw new TypeError('defineFonts() takes a list of fonts, and got none');
  }
  const names = new Set<string>();
  for (const [index, font] of fonts.entries()) {
    const problem = fontProblem(font);
    if (problem !== null) {
      throw new TypeError(
        `defineFonts() cannot take fonts[${String(index)}]: it ${problem}`,
      );
    }
    const name = fontName(font);
    if (names.has(name)) {
      throw new TypeError(
        `defineFonts() was given '${font.family}' at ${[font.weight].flat().join('-')} twice — put its cuts in one font`,
      );
    }
    names.add(name);
  }
  return fonts;
};
