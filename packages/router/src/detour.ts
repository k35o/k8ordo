import { DETOUR_BRAND } from '@k8ordo/contracts';

/** What a host's `load` answers with in place of a page. */
export type Detour =
  | { readonly [DETOUR_BRAND]: 'redirect'; readonly url: string }
  | { readonly [DETOUR_BRAND]: 'document' };

/**
 * Answers `useInterceptedNavigation`'s `load` with another URL: the one
 * being loaded redirects there. A push or replace follows it before its URL
 * commits, in the same history entry, up to 20 in a row; a URL on another
 * origin, one the host does not claim, or a 21st is handed to the browser.
 * A relative URL is read against the one being loaded. A traversal or a
 * load in place has committed its URL already, so the document is loaded
 * again instead.
 */
export const redirectTo = (url: string | URL): Detour => ({
  [DETOUR_BRAND]: 'redirect',
  url: String(url),
});

/**
 * Answers `useInterceptedNavigation`'s `load` with "only a document load can
 * show this URL" — the answer was not the host's. A push or replace hands
 * the navigation to the browser from the URL still on screen, with the same
 * history behaviour and state. A traversal or a load in place has committed
 * its URL already, so the document is loaded again.
 */
export const loadDocument = (): Detour => ({ [DETOUR_BRAND]: 'document' });

export const isDetour = (value: unknown): value is Detour =>
  typeof value === 'object' && value !== null && DETOUR_BRAND in value;
