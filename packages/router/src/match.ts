import { normalizePathname } from '@k8ordo/contracts';

import { useShownPathname } from './location';
import { readParams } from './paths';
import type { ParamsOf } from './paths';
import type { RegisteredNavigablePattern, RegisteredPattern } from './register';

/**
 * A pattern from the table, or a table pattern followed by `/*` to mean
 * "everything below it" — the shape a navigation asks about when it wants
 * to know which section of the site is showing. The pattern's own page is
 * not below it: `/x/*` matches `/x/y` and not `/x`.
 */
export type MatchablePattern =
  | RegisteredPattern
  // 表が無いときは `/*` の側を never にして、理由の文 1 つにする。和集合のまま
  // だと、型エラーに理由でなくこの型の名前が出る
  | `${RegisteredNavigablePattern & `/${string}`}/*`;

export type MatchOptions = {
  /**
   * For a `/*` pattern: count the pattern's own page as well, so `/x/*`
   * answers `/x` too — what a section link asks when it wants to be marked
   * on the index as much as below it. Off by default, where `/x/*` is
   * strictly below.
   */
  readonly inclusive?: boolean;
};

/**
 * Whether a pathname is the one a pattern names, and with which params. Pure
 * and table-free — the pattern is checked against `Register`, the pathname
 * is whatever the caller holds — which is why it works where no table is
 * mounted, under the framework included, and in a Server Component: a
 * framework layout marks its current link with `matchPath(p, pathname)`.
 * Compare patterns this way, never `pathname === href(p)`: `pathname` is in
 * the table's terms and `href` carries Vite's `base`.
 */
export const matchPath = <P extends MatchablePattern>(
  pattern: P,
  pathname: string,
  options?: MatchOptions,
): ParamsOf<P> | null => {
  if (options?.inclusive === true && pattern.endsWith('/*')) {
    // The index has the same params as the section, minus the wildcard's
    // anonymous capture — which is dropped below anyway.
    const own = pattern.slice(0, -'/*'.length);
    const index = matchPath(
      (own === '' ? '/' : own) as MatchablePattern,
      pathname,
    );
    if (index !== null) return index as ParamsOf<P>;
  }
  const result = new URLPattern({ pathname: pattern }).exec({
    pathname: normalizePathname(pathname),
  });
  if (result === null) return null;
  return readParams(pattern, result.pathname.groups) as ParamsOf<P>;
};

/**
 * `matchPath` against the page this component renders in — so a sidebar can
 * ask "is a page under `/docs/*` showing" without a table in the browser,
 * which is the question `useParams` cannot answer under the framework. Not
 * against the URL: it commits before the next page is on screen, and a page
 * being left would render once more for a pathname that is not its own.
 */
export function useMatch<P extends MatchablePattern>(
  pattern: P,
  options?: MatchOptions,
): ParamsOf<P> | null {
  return matchPath(pattern, useShownPathname('useMatch'), options);
}
