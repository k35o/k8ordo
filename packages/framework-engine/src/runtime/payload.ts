import type { RequestSeed } from '@k8ordo/contracts';
import type { ReactNode } from 'react';

/**
 * What a page is, on the wire. Always an object rather than the tree itself,
 * because a Server Action's answer travels back with the page it re-rendered
 * — one round trip, and the client never has to ask what it is looking at.
 */
export type Payload = {
  tree: ReactNode;
  /**
   * Where this payload was rendered for. A client component's first render
   * has no Navigation API to ask, so `usePathname` reads it from here.
   */
  pathname: string;
  /**
   * The search this payload was rendered with (`?q=shoes`, or `''`) — only
   * when its page declared what of the search it reads. A client navigation
   * that moves the search loads such a page again; any other page renders
   * the same whatever the search holds, and has none.
   */
  search?: string;
  /**
   * Under server mode, the request's search and the cookies a
   * `@k8ordo/state` cookie state wrote, which seed a state's first render:
   * the HTML's, and the browser's hydration of it. A file has no request
   * and carries none, so a state renders its defaults there.
   */
  seed?: RequestSeed;
  /**
   * The client this payload was rendered for: the URL of the script its
   * page's HTML loads. A document running another script cannot be trusted
   * to render it.
   *
   * A URL rather than an id minted per build, because the bundler hashes
   * into that name everything the script can load: a deploy that changed
   * nothing in the browser leaves open tabs navigating as before, and servers
   * built apart from the same source agree.
   */
  client: string;
  /** What the action returned, when this response answers one. */
  returnValue?: unknown;
  /**
   * Where the visitor is sent instead: by an action, or, answering a page's
   * payload, by its `redirect.ts` or a guard's `redirect()`.
   */
  redirect?: string;
  /**
   * `useActionState`'s state, for a form posted without JavaScript. Typed
   * loosely because React does not export the shape from a public entry; the
   * SSR entry hands it straight back to `renderToReadableStream`.
   */
  formState?: unknown;
  /**
   * A shell's only: the nearest not-found, rendered for the shell. What its
   * fallback.tsx's client code shows in place when it says notFound(), since a
   * file cannot be asked for another answer.
   */
  notFound?: ReactNode;
};

/** The header a client-invoked Server Action is addressed with. */
export const ACTION_ID_HEADER = 'x-k8ordo-action';

/**
 * What `notFound()` becomes once the RSC render has sent it to the browser:
 * the error's digest. The value it was thrown as does not cross the wire.
 */
export const NOT_FOUND_DIGEST = 'K8ORDO_NOT_FOUND';

/**
 * Said by the handler under mode: 'static' alone, on the not-found a page
 * answered with `notFound()`: the build tells it apart from a param a declaration
 * refused, which is a 404 as well.
 */
export const NOT_FOUND_HEADER = 'x-k8ordo-not-found';

/**
 * Said by the handler under mode: 'static' alone, on a page's HTML: the
 * nonce its inline scripts were signed with, which the build turns into the
 * hashes a `Content-Security-Policy` names. A file cannot carry a nonce —
 * everyone reads the same one.
 */
export const NONCE_HEADER = 'x-k8ordo-nonce';

/**
 * Said by the handler under mode: 'static' alone, on a shell's HTML and
 * payload: the pattern whose fallback.tsx rendered it. The table walks in its
 * own order, so a shell pathname can be answered by another pattern than the
 * one the build asked for, and the build compares instead of guessing.
 */
export const SHELL_HEADER = 'x-k8ordo-shell';

/** What a client module a payload names needs, as the build's manifest lists it. */
export type ClientDeps = {
  readonly js: readonly string[];
  readonly css: readonly string[];
};

/**
 * Said by the handler under mode: 'static' alone, on a page's HTML: every
 * client module the payload it rendered names (`clientDepsHeader`) — what
 * the HTML render was handed to link — which the build lists in
 * `CLIENT_FILES_PATH`.
 */
export const CLIENT_DEPS_HEADER = 'x-k8ordo-client-deps';

/**
 * The value of `CLIENT_DEPS_HEADER`. Encoded, because a header's value is
 * bytes, and a chunk is named after a module, whose name need not be ASCII.
 */
export const clientDepsHeader = (named: Iterable<ClientDeps>): string =>
  encodeURIComponent(JSON.stringify([...named]));

/** What `clientDepsHeader` said. */
export const readClientDeps = (value: string): ClientDeps[] =>
  JSON.parse(decodeURIComponent(value)) as ClientDeps[];

/**
 * Said by the handler under mode: 'static' alone, on a page's HTML: every
 * stylesheet the Server Components of the payload it rendered link
 * (`serverStylesheetsHeader`), which the build lists in `CLIENT_FILES_PATH`
 * beside the client modules' files.
 */
export const SERVER_STYLESHEETS_HEADER = 'x-k8ordo-server-stylesheets';

/**
 * The value of `SERVER_STYLESHEETS_HEADER`, encoded as `clientDepsHeader`
 * is, for a stylesheet is named after a module too.
 */
export const serverStylesheetsHeader = (hrefs: Iterable<string>): string =>
  encodeURIComponent(JSON.stringify([...hrefs]));

/** What `serverStylesheetsHeader` said. */
export const readServerStylesheets = (value: string): string[] =>
  JSON.parse(decodeURIComponent(value)) as string[];

/**
 * Where a static build lists the files each page needs beyond its payload —
 * its client components' scripts and stylesheets, and its Server Components'
 * stylesheets — at the root of the site under Vite's `base`. A navigation
 * links them as it asks for the payload, instead of once the payload has
 * named them — a round trip sooner.
 */
export const CLIENT_FILES_PATH = '/client-files.json';

/**
 * What `CLIENT_FILES_PATH` holds: every file once, and for each page — by
 * its payload's path, under the base, as a browser's URL spells it — the
 * indexes of its files. A file every document links is left out: the
 * document the visitor arrived on loaded it already.
 */
export type ClientFiles = {
  readonly files: readonly string[];
  readonly pages: Readonly<Record<string, readonly number[]>>;
};
