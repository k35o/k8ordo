import type {
  Field,
  ListData,
  ObjectData,
  ScalarData,
  ValueOf,
} from '@k8ordo/field';

/**
 * The type half of the route table: everything here is derived from the
 * pattern strings by inference alone — no code generation. A pattern like
 * `'/:locale/products/:id'` yields its params (`{ locale, id }`) and its
 * concrete-path type (`` `/${string}/products/${string}` ``).
 */

type SegParam<Segment extends string> = Segment extends `:${infer Name}+`
  ? Record<Name, readonly string[]>
  : Segment extends `:${infer Name}`
    ? Record<Name, string>
    : object;

type SegListParams<Rest extends string> =
  Rest extends `${infer Segment}/${infer Tail}`
    ? SegParam<Segment> & SegListParams<Tail>
    : SegParam<Rest>;

/**
 * `'/:locale/products/:id'` → `{ locale: string; id: string }`, and a rest
 * param — `'/files/:path+'` — is every segment it took:
 * `{ path: readonly string[] }`.
 */
export type ParamsOf<Pattern extends string> = Pattern extends `/${infer Rest}`
  ? SegListParams<Rest>
  : object;

// param は文字（rest param はその並び）なので、フォームの入力欄の種類（password、
// file）と、訪問者に見せる messages の印を型で拒む
type ParamScalar = Field<unknown, ScalarData & { readonly messages?: never }>;

type ParamField =
  | ParamScalar
  | Field<
      unknown,
      ListData & { readonly item: ParamScalar; readonly messages?: never }
    >;

/**
 * The declaration a route file may export as `params` for the params its
 * pattern names — `field.object({ id: field.integer({ min: 1 }) })`: its
 * value is an object whose keys are a subset of those params — a key the
 * pattern does not name has nothing to read — and each a param's string, or a
 * rest param's list of them.
 */
export type ParamsDeclarationFor<Pattern extends string> = Field<
  Partial<Record<keyof ParamsOf<Pattern> & string, unknown>>,
  ObjectData & { readonly fields: Readonly<Record<string, ParamField>> }
>;

type MergedOutput<Declarations extends readonly unknown[]> =
  Declarations extends readonly [...infer Init, infer Last]
    ? Omit<MergedOutput<Init>, keyof ValueOf<Last>> & ValueOf<Last>
    : object;

// 宣言は欠けた値を undefined と読むが、パターンの param は空でない文字で必ずある
type Matched<Output, Names> = {
  [Key in keyof Output]: Key extends Names
    ? Exclude<Output[Key], undefined>
    : Output[Key];
};

/**
 * A pattern's params after the declarations along its stack have read
 * them — outer layouts first, the page last — each replacing what it names
 * with what it read, so of two declarations that name one param, the later
 * one's value is what the page receives. A param of the pattern is never
 * absent, so a declaration's value for it is never `undefined`. Params no
 * declaration names stay strings. A union of stacks gives the union of what
 * each one reads.
 */
export type ParsedParams<
  Pattern extends string,
  Declarations extends readonly unknown[],
> = Declarations extends unknown
  ? Omit<ParamsOf<Pattern>, keyof MergedOutput<Declarations>> &
      Matched<MergedOutput<Declarations>, keyof ParamsOf<Pattern>>
  : never;

/** `{ '/products/:id': [declaration, …] }` → `{ '/products/:id': { id: number } }` */
export type ParsedParamsMap<
  Declarations extends Record<string, readonly unknown[]>,
> = {
  [Pattern in keyof Declarations & string]: ParsedParams<
    Pattern,
    Declarations[Pattern]
  >;
};

type SegPath<Segment extends string> = Segment extends `:${string}`
  ? string
  : Segment;

type SegListPath<Rest extends string> =
  Rest extends `${infer Segment}/${infer Tail}`
    ? `${SegPath<Segment>}/${SegListPath<Tail>}`
    : SegPath<Rest>;

/**
 * `'/:locale/products/:id'` → `` `/${string}/products/${string}` ``. A rest
 * param is a `${string}` too — `'/files/:path+'` → `` `/files/${string}` `` —
 * since a template's `${string}` spans the slashes between its segments.
 */
export type PathFor<Pattern extends string> = Pattern extends `/${infer Rest}`
  ? `/${SegListPath<Rest>}`
  : never;

/**
 * Keys that address the parent's own place instead of a place below it:
 * `'/'` (the branch's index) and `'/(name)'` (a group, which structures the
 * table — its own layout, its own subtree — without touching the URL).
 */
type Transparent<Key extends string> = Key extends '/'
  ? true
  : Key extends `/(${string})`
    ? true
    : false;

/** Composes a parent prefix with a child key. */
export type Join<Prefix extends string, Key extends string> =
  Transparent<Key> extends true
    ? Prefix extends ''
      ? '/'
      : Prefix
    : `${Prefix}${Key}`;

export const isGroupKey = (key: string): boolean => /^\/\([^)]+\)$/u.test(key);

export const joinPattern = (prefix: string, key: string): string =>
  key === '/' || isGroupKey(key)
    ? prefix === ''
      ? '/'
      : prefix
    : `${prefix}${key}`;

/** A URL part decoded, or as written when it does not decode. */
export const decodeOrKeep = (value: string): string => {
  try {
    return decodeURIComponent(value);
  } catch {
    return value;
  }
};

/** What a param value may be on the way into a link: anything with one spelling. */
export type ParamValue = string | number | bigint | boolean;

/** The name a rest segment (`:name+`) gives its param, or `null` for any other segment. */
const restNameOf = (segment: string): string | null =>
  segment.startsWith(':') && segment.endsWith('+')
    ? segment.slice(1, -1)
    : null;

/**
 * A pattern's params out of what URLPattern captured: a `:param` decoded, a
 * rest param (`:name+`) split into the segments it took, each decoded on its
 * own — so an escaped slash stays inside its segment.
 */
export const readParams = (
  pattern: string,
  groups: Readonly<Record<string, string | undefined>>,
): Record<string, string | readonly string[]> => {
  const rest = new Set(pattern.split('/').map(restNameOf));
  const params: Record<string, string | readonly string[]> = {};
  for (const [name, value] of Object.entries(groups)) {
    // Numeric keys are URLPattern's anonymous wildcard captures — the
    // table only names params, so only named ones surface.
    if (/^\d+$/u.test(name) || value === undefined) continue;
    params[name] = rest.has(name)
      ? value.split('/').map(decodeOrKeep)
      : decodeOrKeep(value);
  }
  return params;
};

const isParamValue = (value: unknown): value is ParamValue =>
  typeof value === 'string' ||
  typeof value === 'number' ||
  typeof value === 'bigint' ||
  typeof value === 'boolean';

const restSegments = (
  pattern: string,
  name: string,
  value: unknown,
): string => {
  if (!Array.isArray(value)) {
    throw new TypeError(
      `href: "${pattern}" takes an array of segments for ":${name}+"`,
    );
  }
  if (value.length === 0) {
    throw new TypeError(
      `href: "${pattern}" needs at least one segment for ":${name}+"`,
    );
  }
  return value
    .map((segment: unknown) => {
      if (!isParamValue(segment)) {
        throw new TypeError(
          `href: "${pattern}" got a segment for ":${name}+" that has no URL spelling`,
        );
      }
      // An empty segment would spell `//`, which the pattern does not match.
      if (segment === '') {
        throw new TypeError(
          `href: "${pattern}" got an empty segment for ":${name}+"`,
        );
      }
      return encodeURIComponent(String(segment));
    })
    .join('/');
};

export const buildHref = (
  pattern: string,
  params: Readonly<Record<string, unknown>> | undefined,
): string => {
  if (pattern.includes('*')) {
    throw new TypeError(
      `href: "${pattern}" is a wildcard, which matches pathnames but names none`,
    );
  }
  return pattern
    .split('/')
    .map((segment) => {
      if (!segment.startsWith(':')) return segment;
      const rest = restNameOf(segment);
      const name = rest ?? segment.slice(1);
      const value = params?.[name];
      if (value === undefined) {
        throw new TypeError(
          `href: "${pattern}" needs a value for "${segment}"`,
        );
      }
      if (rest !== null) return restSegments(pattern, name, value);
      // A declaration-typed param arrives as what the page received — a
      // number, a boolean — and a segment is its one spelling, which is what
      // the declaration will read back.
      if (!isParamValue(value)) {
        throw new TypeError(
          `href: "${pattern}" got a value for ":${name}" that has no URL spelling`,
        );
      }
      return encodeURIComponent(String(value));
    })
    .join('/');
};
