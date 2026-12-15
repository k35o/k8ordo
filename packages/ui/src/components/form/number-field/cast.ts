import { toPrecision } from '../../../internal/to-precision';

const FLOATING_POINT_REGEX = /^[Ee0-9+\-.]$/u;

const isInvalidCharacter = (value: string): boolean =>
  FLOATING_POINT_REGEX.test(value);

const sanitize = (value: string): string =>
  value
    .split('')
    .filter((char) => isInvalidCharacter(char))
    .join('');

const parse = (value: string | number): number =>
  // 入力途中の "1.1.1" や "1e" を NaN にせず先頭の数値として解釈する（下の test が保証する仕様）
  Number.parseFloat(value.toString().replaceAll(/[^\w.-]+/gu, ''));

// NFKC は全角の数字、符号、小数点を半角にするが、IME が「-」と「.」のキーで
// 出す「ー」「。」と、数式の負号 U+2212 はそのまま残す
const toHalfWidth = (value: string): string =>
  value.normalize('NFKC').replaceAll(/[−ー]/gu, '-').replaceAll('。', '.');

const separatorsOf = (
  locale: string,
): { group: string | undefined; decimal: string } => {
  const parts = new Intl.NumberFormat(locale).formatToParts(1_000_000.5);
  const find = (type: 'group' | 'decimal') =>
    parts.find((part) => part.type === type)?.value.normalize('NFKC');
  return { group: find('group'), decimal: find('decimal') ?? '.' };
};

// 欄が書き戻す値は、送る値と同じく小数点が「.」の書き方なので、ロケールの
// 小数点が文字に無ければ「.」を小数点のまま読む。de の「1.234」は 1.234 になる
const toPeriodDecimal = (value: string, locale: string): string => {
  const { group, decimal } = separatorsOf(locale);
  if (decimal === '.' || !value.includes(decimal)) {
    return value;
  }
  const ungrouped = group === undefined ? value : value.replaceAll(group, '');
  return ungrouped.replaceAll(decimal, '.');
};

export const cast = (
  value: string,
  precision: number | undefined,
  locale: string,
): number | null => {
  const parsedValue = parse(
    sanitize(toPeriodDecimal(toHalfWidth(value), locale)),
  );
  if (Number.isNaN(parsedValue)) return null;
  return toPrecision(parsedValue, precision);
};

if (import.meta.vitest) {
  const { expect, it } = import.meta.vitest;

  it('文字を数値に変換する', () => {
    expect(cast('1', 0, 'ja')).toBe(1);
    expect(cast('1.1', 1, 'ja')).toBe(1.1);
    expect(cast('1.1.1', 1, 'ja')).toBe(1.1);
    expect(cast('1e4', 0, 'ja')).toBe(10_000);
    expect(cast('-19', 0, 'ja')).toBe(-19);
  });

  it('数値として読めない文字は null にする', () => {
    expect(cast('', 0, 'ja')).toBeNull();
    expect(cast('abc', 0, 'ja')).toBeNull();
    expect(cast('-', 0, 'ja')).toBeNull();
  });

  it('precision の桁数に丸める', () => {
    expect(cast('2.5', 0, 'ja')).toBe(3);
    expect(cast('2.4', 0, 'ja')).toBe(2);
    expect(cast('1.55', 1, 'ja')).toBe(1.6);
    expect(cast('1.1', 2, 'ja')).toBe(1.1);
  });

  it('IME をオンにしたまま打った全角の数字、符号、小数点を読む', () => {
    expect(cast('１５', 0, 'ja')).toBe(15);
    expect(cast('－１．５', 1, 'ja')).toBe(-1.5);
    expect(cast('＋３', 0, 'ja')).toBe(3);
    expect(cast('１ｅ３', 0, 'ja')).toBe(1000);
  });

  it('IME が「-」と「.」のキーで出す「ー」と「。」を負号と小数点として読む', () => {
    expect(cast('ー１５', 0, 'ja')).toBe(-15);
    expect(cast('１。５', 1, 'ja')).toBe(1.5);
  });

  it('U+2212 の負号を負号として読む', () => {
    expect(cast('−3', 0, 'en')).toBe(-3);
  });

  it('桁区切りと小数点は、渡したロケールのものとして読む', () => {
    expect(cast('1,500', 0, 'ja')).toBe(1500);
    expect(cast('１，５００', 0, 'ja')).toBe(1500);
    expect(cast('1,500', 0, 'en')).toBe(1500);
    expect(cast('1,5', 1, 'fr')).toBe(1.5);
    expect(cast('1 234,5', 1, 'fr')).toBe(1234.5);
    expect(cast('1 234,5', 1, 'fr')).toBe(1234.5);
    expect(cast('1.234,5', 1, 'de')).toBe(1234.5);
  });

  it('小数点が「,」のロケールでも、「,」の無い文字の「.」は欄が書いた小数点として読む', () => {
    expect(cast('1.5', 1, 'de')).toBe(1.5);
    expect(cast('-0.25', 2, 'fr')).toBe(-0.25);
  });
}
