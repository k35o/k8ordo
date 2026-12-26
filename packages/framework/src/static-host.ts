import { readFile } from 'node:fs/promises';
import path from 'node:path';

import { withBase, withoutBase } from '@k8ordo/contracts';
import { withoutTrailingSlash } from '@k8ordo/framework-engine';

import { parseRedirects, rewriteFor } from './rewrites';
import type { Rewrite } from './rewrites';
import { isFile, safeJoin } from './static-file';

/**
 * The file a static host serves, and under which status, or the pathname it
 * redirects to.
 */
export type StaticAnswer =
  | { readonly file: string; readonly status: 200 | 404 }
  | { readonly location: string }
  | null;

/** The file a URL names in the client build: itself, or a directory's index.html. */
const fileAt = async (
  client: string,
  pathname: string,
  base: string,
): Promise<string | null> => {
  const own = withoutBase(pathname, base);
  if (own === null) return null;
  const resolved = safeJoin(client, own);
  if (resolved === null) return null;
  if (await isFile(resolved)) return resolved;
  const index = path.join(resolved, 'index.html');
  return (await isFile(index)) ? index : null;
};

const INDEX = '/index.html';

/**
 * The page's own URL, when `own` spells it with a trailing slash or by its
 * file. A directory of the application's `public/` — an `index.html` with no
 * payload beside it — keeps its trailing slash, which its relative URLs are
 * resolved against.
 */
const pageUrlFor = async (
  client: string,
  own: string,
): Promise<string | null> => {
  const slashed = own.endsWith(INDEX) ? own.slice(0, 1 - INDEX.length) : own;
  const page =
    slashed === '/' && slashed !== own ? '/' : withoutTrailingSlash(slashed);
  if (page === null) return null;
  const directory = safeJoin(client, page);
  if (directory === null) return null;
  const [html, payload] = await Promise.all(
    ['index.html', 'index.rsc'].map((name) =>
      isFile(path.join(directory, name)),
    ),
  );
  return html === true && payload === false ? null : page;
};

/**
 * What a static host serves for a GET of `pathname` (the request's, base
 * included). A page asked for by another spelling is redirected to its URL;
 * the rest is Netlify's order: the file; a directory's `index.html`; the
 * first `200` rule's target (`…/` is its `index.html`); else `404.html`
 * under 404, asked for by name or not; `null` when there is not even that,
 * or the URL is outside the base. Rules are matched against the whole pathname, since their lines
 * carry the base.
 */
export const resolveStatic = async (
  client: string,
  rules: readonly Rewrite[],
  pathname: string,
  base: string,
): Promise<StaticAnswer> => {
  const own = withoutBase(pathname, base);
  if (own === null) return null;
  const page = await pageUrlFor(client, own);
  if (page !== null) return { location: withBase(page, base) };
  const notFound = path.join(client, '404.html');
  const file = await fileAt(client, pathname, base);
  if (file !== null) return { file, status: file === notFound ? 404 : 200 };
  const target = rewriteFor(rules, pathname);
  const rewritten = target === null ? null : await fileAt(client, target, base);
  if (rewritten !== null) return { file: rewritten, status: 200 };
  return (await isFile(notFound)) ? { file: notFound, status: 404 } : null;
};

/** The `200` rules of the client build's `_redirects`; none without one. */
export const readRules = async (client: string): Promise<Rewrite[]> => {
  let text: string;
  try {
    text = await readFile(path.join(client, '_redirects'), 'utf8');
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === 'ENOENT') return [];
    throw error;
  }
  return parseRedirects(text);
};
