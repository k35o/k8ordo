import { cp, readdir, rm, writeFile } from 'node:fs/promises';
import path from 'node:path';

import { withBase } from '@k8ordo/contracts';
import { sharedDir, SLASHLESS_PATHNAME } from '@k8ordo/framework-engine';

import type { DeclaredHeaders } from './headers';
import { isParamSegment } from './paths';
import type { Rewrite } from './rewrites';
import { isFile } from './static-file';
import { bundleWaitUntil, WAIT_UNTIL_FILE } from './vercel-wait-until';

/**
 * A route as Vercel's Build Output API (v3) reads it, written to
 * `.vercel/output/config.json` as given — the fields an application needs.
 */
export type VercelRoute = {
  /**
   * A regular expression Vercel matches against the whole pathname, the
   * query left out — `^/posts/` does not match `/posts/first`, `^/posts/.+$`
   * does — regardless of case unless `caseSensitive`.
   */
  readonly src: string;
  /** A path in the deployment, or a URL elsewhere. */
  readonly dest?: string;
  readonly status?: number;
  readonly headers?: Readonly<Record<string, string>>;
  /** Keep matching the routes after this one: a route that only adds headers. */
  readonly continue?: boolean;
  /**
   * Look for `dest` among the files; when none is there, go on with `dest`
   * as the pathname.
   */
  readonly check?: boolean;
  readonly caseSensitive?: boolean;
  readonly has?: ReadonlyArray<{
    readonly type: 'header';
    readonly key: string;
    readonly value?: string;
  }>;
};

export type VercelOptions = {
  /**
   * Under `mode: 'static'`, routes tried before any file, and before a
   * page's other spellings are redirected to its URL.
   */
  readonly beforeFiles?: readonly VercelRoute[];
  /**
   * Under `mode: 'static'`, routes tried once neither a file nor a shell
   * answered, before `404.html`.
   */
  readonly beforeNotFound?: readonly VercelRoute[];
  /**
   * Under `mode: 'server'`, how long the function may run for one request,
   * in seconds, or `'max'` for the plan's maximum. Without it, Vercel's
   * default for the plan.
   */
  readonly maxDuration?: number | 'max';
  /**
   * Under `mode: 'server'`, the Vercel regions the function is deployed to
   * (`['hnd1']`). Without it, the project's own setting.
   */
  readonly regions?: readonly string[];
};

export type StaticRoutes = Pick<
  VercelOptions,
  'beforeFiles' | 'beforeNotFound'
>;

/** Where the build writes the environments, all absolute. */
export type BuildDirs = {
  readonly client: string;
  readonly rsc: string;
  readonly ssr: string;
};

/**
 * What `.vercel/output/` is written from, once every file is in place,
 * besides the client build it publishes.
 */
export type StaticOutput = {
  /** `rewritesAfterFiles`. */
  readonly rewrites: readonly Rewrite[];
  /** Whether `404.html` was written. */
  readonly notFound: boolean;
  /**
   * The `Content-Type` each route.ts's `GET` answered with, by the file it
   * wrote: its path inside the client build, `/`-separated. A `GET` that
   * named none is not here.
   */
  readonly types: ReadonlyMap<string, string>;
};

/** The function every request that names no file is rewritten to. */
const FUNCTION = 'handler';

/**
 * The hashed assets are marked immutable in the `hit` phase — only once a
 * file answered — so a missing one is never cached for a year. `src` spells
 * out the rest of the path, since Vercel matches it against the whole path
 * and a prefix alone matches no file; `important`, as `@vercel/next` marks
 * its own hashed files, keeps another route's `Cache-Control` from taking
 * its place.
 */
const immutableAssets = (base: string) => ({
  src: `^${RegExp.escape(`${base}assets/`)}.+$`,
  headers: { 'cache-control': 'public, max-age=31536000, immutable' },
  continue: true,
  important: true,
});

/**
 * The headers `framework()` declared, ahead of every other route: a route
 * that only adds headers and goes on, so they are on whatever the routes
 * after it lead to. None declared, no route.
 */
const declaredRoutes = (headers: DeclaredHeaders) =>
  Object.keys(headers).length === 0
    ? []
    : [{ src: '^/.*$', headers, continue: true }];

/** Files first, and whatever names none goes to the handler. */
const configFor = (base: string, headers: DeclaredHeaders) => ({
  version: 3,
  routes: [
    ...declaredRoutes(headers),
    { handle: 'filesystem' },
    { src: '^/.*$', dest: `/${FUNCTION}` },
    { handle: 'hit' },
    immutableAssets(base),
  ],
});

/**
 * A `_redirects` rule as a route of Vercel's: `from` as an anchored regex —
 * a placeholder one segment, every literal run escaped whole, so it starts
 * with `/` rather than with a letter `RegExp.escape` would spell in hex — and
 * a directory target as its `index.html`, since Vercel serves a rewrite's
 * `dest` as the file it names. Case-sensitive, as the table's matching is.
 */
const routeOf = (rule: Rewrite) => {
  let source = '';
  let literal = '';
  for (const [index, segment] of rule.from.split('/').entries()) {
    const run = index === 0 ? segment : `/${segment}`;
    if (index > 0 && isParamSegment(segment)) {
      source += `${RegExp.escape(`${literal}/`)}[^/]+`;
      literal = '';
    } else {
      literal += run;
    }
  }
  source += RegExp.escape(literal);
  return {
    src: `^${source}$`,
    dest: rule.to.endsWith('/') ? `${rule.to}index.html` : rule.to,
    caseSensitive: true,
  };
};

/**
 * A page asked for with a trailing slash or by its file, redirected to its
 * URL, and `404.html` under 404 by its own name — Vercel would serve all
 * three under 200. A directory of the application's `public/` is served at
 * its trailing slash ahead of them, since its relative URLs are resolved
 * against it.
 */
const spellingRoutes = (
  base: string,
  own: readonly string[],
  notFound: boolean,
) => {
  const prefix = base.slice(0, -1);
  const root = RegExp.escape(`${prefix}/`);
  const page = `${prefix === '' ? '' : RegExp.escape(prefix)}(${SLASHLESS_PATHNAME})`;
  const to = (location: string) => ({
    status: 308,
    headers: { Location: location },
  });
  return [
    ...own.map((directory) => {
      const at = withBase(`/${directory}/`, base);
      return {
        src: `^${RegExp.escape(at)}(?:index\\.html)?$`,
        dest: `${at}index.html`,
        caseSensitive: true,
      };
    }),
    { src: `^${root}index\\.html$`, ...to(withBase('/', base)) },
    { src: `^${page}/(?:index\\.html)?$`, ...to(`${prefix}$1`) },
    ...(notFound
      ? [
          {
            src: `^${root}404\\.html$`,
            dest: withBase('/404.html', base),
            status: 404,
          },
        ]
      : []),
  ];
};

/**
 * The directories of the client build the application put there itself: an
 * `index.html` with no payload beside it, as their URLs spell them.
 */
const ownDirectories = async (client: string): Promise<string[]> => {
  const files = new Set(
    (await readdir(client, { recursive: true, withFileTypes: true }))
      .filter((entry) => entry.isFile())
      .map((entry) => path.join(entry.parentPath, entry.name)),
  );
  return [...files]
    .filter(
      (file) =>
        path.basename(file) === 'index.html' &&
        path.dirname(file) !== client &&
        !files.has(path.join(path.dirname(file), 'index.rsc')),
    )
    .map((file) =>
      path
        .relative(client, path.dirname(file))
        .split(path.sep)
        .map((segment) => encodeURIComponent(segment))
        .join('/'),
    )
    .toSorted();
};

/**
 * The declared headers, the application's `beforeFiles`, the page URLs'
 * other spellings, then the files — a `beforeFiles` route may write a
 * declared name over; only what names none is
 * rewritten — a value the build did not write to its shell, the payload URL
 * of a built URL that is not a page to HTML — and what nothing rewrote goes
 * through the application's `beforeNotFound` to the build's `404.html`. A
 * file a route.ts wrote is served with the type its `GET` answered, even
 * where the extension says the same, so no file is left to the types Vercel
 * gives an extension.
 */
const staticConfigFor = (
  base: string,
  { rewrites, notFound, types }: StaticOutput,
  own: readonly string[],
  { beforeFiles = [], beforeNotFound = [] }: StaticRoutes,
  headers: DeclaredHeaders,
) => ({
  version: 3,
  routes: [
    ...declaredRoutes(headers),
    ...beforeFiles,
    ...spellingRoutes(base, own, notFound),
    { handle: 'filesystem' },
    ...rewrites.map((rule) => routeOf(rule)),
    ...beforeNotFound,
    ...(notFound
      ? [{ src: '^/.*$', dest: withBase('/404.html', base), status: 404 }]
      : []),
    { handle: 'hit' },
    immutableAssets(base),
  ],
  ...(types.size === 0
    ? {}
    : {
        // ビルドはファイルを並べて書くので、書き終えた順は毎回違う
        overrides: Object.fromEntries(
          [...types]
            .toSorted(([a], [b]) => (a < b ? -1 : 1))
            .map(([file, contentType]) => [
              withBase(`/${file}`, base).slice(1),
              { contentType },
            ]),
        ),
      }),
});

/**
 * A Node.js function that hands Vercel the handler as it is: the launcher
 * calls `fetch` with a `Request` and streams the `Response` back.
 */
const FUNCTION_CONFIG = {
  runtime: 'nodejs26.x',
  handler: 'index.mjs',
  launcherType: 'Nodejs',
  shouldAddHelpers: false,
  supportsResponseStreaming: true,
};

/**
 * `app.js.br` beside `app.js` is a copy compressed for `serve`. Vercel
 * compresses on its own, and every file is one more to upload.
 */
const isCompressedCopy = async (file: string): Promise<boolean> => {
  const original = file.replace(/\.(?:br|gz)$/u, '');
  return original !== file && (await isFile(original));
};

const json = (value: unknown): string => `${JSON.stringify(value, null, 2)}\n`;

/** What the function is, beyond the handler it holds. */
export type FunctionOptions = Pick<VercelOptions, 'maxDuration' | 'regions'> & {
  /**
   * The modules that import `waitUntil` from `@k8ordo/framework/server`,
   * each relative to the root. With any, the function hands the handler
   * `@vercel/functions`' `waitUntil`, bundled beside it.
   */
  readonly waitUntil?: readonly string[];
};

/**
 * The function's entry: the handler as `fetch`, and with `waitUntil`, the
 * host's handed to it beside every request.
 */
const entryFor = (handler: string, waitUntil: boolean): string =>
  waitUntil
    ? `import handler from './${handler}';\nimport { waitUntil } from './${WAIT_UNTIL_FILE}';\n\nexport default { fetch: (request) => handler(request, { waitUntil }) };\n`
    : `import handler from './${handler}';\n\nexport default { fetch: handler };\n`;

/**
 * The build laid out as Vercel's Build Output API (v3) reads it, under
 * `<root>/.vercel/output`: the client build as static files at Vite's `base`,
 * and the request handler as the one function behind them. Only `output/` is
 * replaced — `vercel pull` keeps the project's link and settings beside it.
 * An application that calls `waitUntil()` gets `@vercel/functions`' in the
 * function, and without the package installed nothing is written but the
 * refusal.
 */
export const writeVercelOutput = async (
  root: string,
  dirs: BuildDirs,
  base: string,
  headers: DeclaredHeaders = {},
  { maxDuration, regions, waitUntil = [] }: FunctionOptions = {},
): Promise<void> => {
  const output = path.join(root, '.vercel', 'output');
  await rm(output, { recursive: true, force: true });
  const func = path.join(output, 'functions', `${FUNCTION}.func`);
  // 無ければここで止まる。ほかを書く前に
  if (waitUntil.length > 0) await bundleWaitUntil(root, func, waitUntil);

  await cp(dirs.client, path.join(output, 'static', base), {
    recursive: true,
    filter: async (source) => !(await isCompressedCopy(source)),
  });

  // rsc は ssr を相対パスで import するので、2 つの位置関係ごと写す
  const shared = sharedDir(dirs.rsc, dirs.ssr);
  await Promise.all(
    [dirs.rsc, dirs.ssr].map((dir) =>
      cp(dir, path.join(func, path.relative(shared, dir)), { recursive: true }),
    ),
  );
  const entry = path
    .relative(shared, path.join(dirs.rsc, 'index.js'))
    .split(path.sep)
    .join('/');
  await writeFile(
    path.join(func, 'index.mjs'),
    entryFor(entry, waitUntil.length > 0),
  );
  await writeFile(path.join(func, 'package.json'), json({ type: 'module' }));
  await writeFile(
    path.join(func, '.vc-config.json'),
    json({
      ...FUNCTION_CONFIG,
      ...(maxDuration === undefined ? {} : { maxDuration }),
      ...(regions === undefined ? {} : { regions }),
    }),
  );
  await writeFile(
    path.join(output, 'config.json'),
    json(configFor(base, headers)),
  );
};

/**
 * A static build laid out as Vercel's Build Output API (v3) reads it: the
 * client build as static files at Vite's `base`, and the rewrites a host
 * applies once no file answered as routes, around them the application's
 * own — no function. `_redirects` and `_headers` stay behind: Vercel reads
 * neither, and would serve them as files.
 */
export const writeStaticVercelOutput = async (
  {
    root,
    client,
    base,
  }: { readonly root: string; readonly client: string; readonly base: string },
  output: StaticOutput,
  routes: StaticRoutes = {},
  headers: DeclaredHeaders = {},
): Promise<void> => {
  const dir = path.join(root, '.vercel', 'output');
  await rm(dir, { recursive: true, force: true });
  const left = new Set(
    ['_redirects', '_headers'].map((name) => path.join(client, name)),
  );
  await cp(client, path.join(dir, 'static', base), {
    recursive: true,
    filter: (source) => !left.has(source),
  });
  await writeFile(
    path.join(dir, 'config.json'),
    json(
      staticConfigFor(
        base,
        output,
        await ownDirectories(client),
        routes,
        headers,
      ),
    ),
  );
};
