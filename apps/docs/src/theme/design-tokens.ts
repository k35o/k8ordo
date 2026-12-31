/**
 * Docs-only design-token view.
 *
 * Everything derivable comes from `@k8ordo/ui/tokens`, which gives each token
 * of the design system's CSS by name, with its value as CSS:
 *   - palette families / shades / hue ← the internal `<hue>-<shade>` tokens
 *   - semantic → palette mappings     ← the aliases (`var(--…)`) of `value`
 *                                       and `dark`
 *   - typography / scales / z-index   ← the tokens of each category
 *
 * Only genuinely authored knowledge is hand-written here: the palette
 * descriptions (design rationale, not in CSS).
 */
import { tokens } from '@k8ordo/ui/tokens';
import type { Token } from '@k8ordo/ui/tokens';

export type Shade = number;

export type PaletteFamily = {
  name: string;
  prefix: string;
  hue: number;
  description: string;
  shades: Record<Shade, string>;
};

export type SemanticToken = { name: string; light: string; dark: string };
export type TextSize = { name: string; fontSize: string; lineHeight: number };
export type NamedScale = { name: string; value: string };
export type Breakpoint = { name: string; rem: string; px: string };

const TOKENS = new Map<string, Token>(Object.entries(tokens));

const aliasOf = (value: string): string | undefined =>
  /^var\(--([\w-]+)\)$/u.exec(value)?.[1];

/** The token's value as CSS, aliases followed to the token they name. */
const cssValue = (name: string): string => {
  const token = TOKENS.get(name);
  if (token === undefined) {
    throw new Error(`design-tokens: --${name} is not a token of @k8ordo/ui`);
  }
  const alias = aliasOf(token.value);
  return alias === undefined ? token.value : cssValue(alias);
};

/** 行の高さは、比のまま（`1.5`）か `calc(a / b)` で書かれている。 */
const ratio = (value: string): number => {
  const match = /^calc\(\s*([\d.]+)\s*\/\s*([\d.]+)\s*\)$/u.exec(value);
  const number =
    match === null ? Number(value) : Number(match[1]) / Number(match[2]);
  if (Number.isNaN(number)) {
    throw new TypeError(`design-tokens: ${value} is not a line-height ratio`);
  }
  return Number(number.toFixed(6));
};

// 接頭辞の付いたトークンを、宣言の順に { 接頭辞を除いた名前, CSS の値 } で並べる
const scale = (prefix: string): NamedScale[] =>
  [...TOKENS.keys()]
    .filter((name) => name.startsWith(prefix))
    .map((name) => ({
      name: name.slice(prefix.length),
      value: cssValue(name),
    }));

const isRem = ({ value }: NamedScale): boolean => value.endsWith('rem');

/** Design rationale that does not exist in CSS; keyed by palette prefix. */
const PALETTE_DESCRIPTIONS: Record<string, string> = {
  gray: 'sky blue tint, minimal chroma for branded neutral',
  cyan: 'Secondary',
  teal: 'Primary',
};

const capitalize = (s: string): string =>
  s.charAt(0).toUpperCase() + s.slice(1);

// パレットは分類の無い `<hue>-<shade>` の色のトークン。宣言の順に並べ、色相は
// 最初の段の oklch から読む
const PALETTE_SHADE_RE = /^([a-z]+)-(\d+)$/u;
const OKLCH_HUE_RE = /^oklch\(\S+ \S+ ([\d.]+)\)$/u;
const shadeSet = new Set<number>();
const prefixOrder: string[] = [];
const hueByPrefix = new Map<string, number>();
for (const [name, { value }] of TOKENS) {
  const match = PALETTE_SHADE_RE.exec(name);
  if (match === null) continue;
  const [, prefix, shade] = match;
  shadeSet.add(Number(shade));
  if (!prefixOrder.includes(prefix)) {
    prefixOrder.push(prefix);
    hueByPrefix.set(prefix, Number(OKLCH_HUE_RE.exec(value)?.[1]));
  }
}

export const SHADES: readonly Shade[] = [...shadeSet].toSorted((a, b) => a - b);
export const PALETTE_PREFIXES: readonly string[] = prefixOrder;
export const WHITE: string = cssValue('white');

export const PALETTE: readonly PaletteFamily[] = PALETTE_PREFIXES.map(
  (prefix) => ({
    name: capitalize(prefix),
    prefix,
    hue: hueByPrefix.get(prefix) ?? Number.NaN,
    description: PALETTE_DESCRIPTIONS[prefix] ?? '',
    shades: Object.fromEntries(
      SHADES.map((shade) => [shade, cssValue(`${prefix}-${shade}`)]),
    ) as Record<Shade, string>,
  }),
);

// `{ name, light, dark }`。light と dark は、そのモードでトークンが指すパレットの段
const semanticTokens = (prefix: string): readonly SemanticToken[] =>
  [...TOKENS]
    .filter(([name]) => name.startsWith(prefix))
    .map(([name, { value, dark = value }]) => ({
      name,
      light: aliasOf(value) ?? value,
      dark: aliasOf(dark) ?? dark,
    }));

export const FG_TOKENS = semanticTokens('color-fg-');
export const BG_TOKENS = semanticTokens('color-bg-');
export const BORDER_TOKENS = semanticTokens('color-border-');
export const PRIMARY_TOKENS = semanticTokens('color-primary-');
export const SECONDARY_TOKENS = semanticTokens('color-secondary-');
export const GROUP_TOKENS = semanticTokens('color-group-');

// rem の文字の大きさごとに、対になる行の高さを持つ。em の大きさ（地の文の中の
// コードなど）はまわりの字に比例するので、段として並べない
export const TEXT_SIZES: readonly TextSize[] = scale('font-size-')
  .filter(isRem)
  .map(({ name, value }) => ({
    name,
    fontSize: value,
    lineHeight: ratio(cssValue(`line-height-${name}`)),
  }));

export const FONT_WEIGHTS: readonly NamedScale[] = scale('font-weight-');
export const LETTER_SPACINGS: readonly NamedScale[] = scale('letter-spacing-');
// 文字の大きさと対の行の高さを除いた、文章の組みで選ぶ行の高さ
export const LINE_HEIGHTS: readonly NamedScale[] = scale('line-height-').filter(
  ({ name }) => !TOKENS.has(`font-size-${name}`),
);
export const RADII: readonly NamedScale[] = scale('radius-').filter(isRem);
export const SHADOWS: readonly NamedScale[] = scale('shadow-').filter(
  ({ name }) => !name.startsWith('inset-') && !name.startsWith('ring-'),
);
export const INSET_SHADOWS: readonly NamedScale[] = scale('shadow-inset-');
export const SPACING: string = cssValue('spacing');
export const cssValueOf = cssValue;

// "64rem" のような単位付き文字列から数値部を取り出すため Number では NaN になる
const remToPx = (rem: string): string => `${Number.parseFloat(rem) * 16}px`;
export const BREAKPOINTS: readonly Breakpoint[] = scale('breakpoint-').map(
  ({ name, value }) => ({ name, rem: value, px: remToPx(value) }),
);

export const Z_INDICES: readonly NamedScale[] = scale('z-index-');
