/**
 * The type half of the route table: everything here is derived from the
 * pattern strings by inference alone — no code generation. A pattern like
 * `'/:locale/products/:id'` yields its params (`{ locale, id }`).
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
