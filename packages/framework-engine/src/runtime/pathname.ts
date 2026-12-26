/**
 * A pathname as the URL carries it, decoded for the filesystem — the one
 * thing the static writer and the server's file lookup both have to do
 * before deciding whether the result may name a file. `null` for an escape
 * that cannot be decoded or a NUL byte, neither of which is a name.
 */
export const decodePathname = (pathname: string): string | null => {
  let decoded: string;
  try {
    decoded = decodeURIComponent(pathname);
  } catch {
    return null;
  }
  return decoded.includes('\0') ? null : decoded;
};

// 空の区間と「\」・制御文字・空白を含むパスは転送しない。ブラウザが別のサイトの
// URL と読む Location（//evil.test・/\evil.test）を作らないため
const SEGMENT = String.raw`[^/\\\x00-\x20\x7f]+`;

/**
 * A pathname with something after the root and no trailing slash, as the
 * source of a regular expression — for a host that takes one, as well as for
 * `withoutTrailingSlash`.
 */
export const SLASHLESS_PATHNAME = `/(?:${SEGMENT}/)*${SEGMENT}`;

const TRAILING_SLASH = new RegExp(`^(${SLASHLESS_PATHNAME})/$`, 'u');

/**
 * Where a pathname spelled with a trailing slash is redirected, or `null`
 * for one that is already how `href` spells it. The table matches both, so
 * without the redirect a page has two URLs — two entries for a search
 * engine, a cache and the analytics.
 */
export const withoutTrailingSlash = (pathname: string): string | null =>
  TRAILING_SLASH.exec(pathname)?.[1] ?? null;

/**
 * A segment no route declares: a pathname that only a catch-all answers is
 * built with it — the static build's `404.html`, and the handler's search
 * for the not-found nearest a page that said `notFound()`.
 */
export const NOT_FOUND_SEGMENT = '__k8ordo-not-found__';

/**
 * The segment a shell is written under, in place of each value it leaves to
 * the browser: `/ja/posts/!fallback`. No route directory can be named it (`!`
 * is outside the grammar's literal segments), and neither
 * `encodeURIComponent` nor the URL parser rewrites `!`, so a host that
 * re-encodes a rewrite target finds the directory under the same spelling.
 */
export const FALLBACK_SEGMENT = '!fallback';
