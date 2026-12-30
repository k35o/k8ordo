import { existsSync } from 'node:fs';
import { readdir, writeFile, readFile } from 'node:fs/promises';
import type { ServerResponse } from 'node:http';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

import { normalizePathname, withBase, withoutBase } from '@k8ordo/contracts';
import {
  decodePathname,
  exportsOf,
  FALLBACK_SEGMENT,
  fallbackShapes,
  isPayloadPath,
  isServerActionModule,
  LOCALES_MODULE,
  pagePathFor,
  pagesReadingSearch,
  parseRouteTree,
  readExports,
  REEXPORTS_ALL,
  ROUTES_DIR,
  scanRoutes,
  serverActionModules,
  restDirOf,
  slotOf,
  defaultPolicy,
  withAdded,
  withoutTrailingSlash,
} from '@k8ordo/framework-engine';
import type {
  EngineOptions,
  FallbackShape,
  RouteDir,
} from '@k8ordo/framework-engine';
import { contentType } from 'mime-types';
import type {
  Connect,
  Logger,
  Plugin,
  ResolvedConfig,
  RunnableDevEnvironment,
  ViteDevServer,
} from 'vite';

import { sitemap } from './documents';
import { formatHeaders } from './headers';
import type { StaticVercelDeploy } from './options';
import {
  answersOf,
  localesOf,
  catchAllPath,
  catchAllRefusals,
  isConcrete,
  patternsNeedingPaths,
  answeringPatterns,
  planPaths,
  planRefusals,
  routeFileRefusals,
  shadowedShells,
  SITEMAP_PATHNAME,
  suppliedFrom,
} from './paths';
import type { Asked, Shell } from './paths';
import {
  builtRules,
  cloudflareCounts,
  cloudflareMatches,
  formatRedirects,
  PLACEHOLDER,
  rewriteFor,
  rewritesAfterFiles,
  rulesOf,
  shellRules,
} from './rewrites';
import { readRules, resolveStatic } from './static-host';
import {
  actionRefusal,
  guardRefusal,
  READ_BY_NAME,
  reexportRefusal,
  refusing,
  restRefusal,
  routeRefusal,
  searchRefusal,
  SERVER_ENTRY,
  serverImportRefusal,
  unwritable,
} from './static-refusals';
import {
  failureMessages,
  inParallel,
  leakingShells,
  renderNotFound,
  renderPage,
  renderRoute,
  renderShell,
  summaryOf,
  typesOf,
  writeClientFiles,
} from './static-render';
import type { Handler, Render } from './static-render';
import { writeStaticVercelOutput } from './vercel-output';

export type StaticOptions = EngineOptions & {
  /**
   * Every route rendered at build time and written to files; no server at
   * run time, so nothing that answers a request (Server Actions, guards, the
   * request API) builds.
   */
  readonly mode: 'static';
  /**
   * The origin the site is served from — `https://example.com`, with no
   * path. The build asks for every page and `route.ts` under it, so it is
   * the origin of the `request.url` a `route.ts` reads, and it writes
   * `sitemap.xml`, listing every page it rendered at its URL, Vite's `base`
   * included, but a page whose robots `<meta>` says `noindex`. A `route.ts` that writes `sitemap.xml` is the application's
   * own list, and the build leaves the file to it.
   */
  readonly site: string;
  /**
   * Where the build is deployed besides `dist/client/`: `vercel()` writes
   * `.vercel/output/` from the same files, with no function. Without it,
   * the build is for a host that reads `_redirects` and `_headers`.
   */
  readonly deploy?: StaticVercelDeploy;
};

type PathValues = (
  file: string,
  above: Readonly<Record<string, string>>,
) => Promise<Asked>;

/** What `vite dev` reads of the routes: the tree, and its shells' shapes. */
type DevRoutes = {
  readonly tree: RouteDir;
  readonly failed: boolean;
  readonly shapes: readonly FallbackShape[];
  /** The patterns a paths.ts has to give values for, as URLPatterns. */
  readonly needing: readonly URLPattern[];
  /** Every pattern but the catch-alls, in the matcher's order. */
  readonly declared: ReadonlyArray<{
    readonly pattern: string;
    readonly matcher: URLPattern;
  }>;
};

/** What `vite dev` reads of the paths.ts files: what the build would write. */
type DevPlan = {
  readonly paths: ReadonlySet<string>;
  readonly shells: readonly Shell[];
  /** A paths.ts threw: nothing is known, so every value is rendered. */
  readonly failed: boolean;
};

const NO_PLAN: DevPlan = { paths: new Set(), shells: [], failed: true };

/** Every file below a directory, relative to it, POSIX separators. */
const filesBelow = async (dir: string): Promise<string[]> =>
  (await readdir(dir, { recursive: true, withFileTypes: true }))
    .filter((entry) => entry.isFile())
    .map((entry) =>
      path
        .relative(dir, path.join(entry.parentPath, entry.name))
        .split(path.sep)
        .join('/'),
    )
    .toSorted();

const messageOf = (error: unknown): string =>
  error instanceof Error ? error.message : String(error);

/**
 * Static mode: the same request handler the server mode runs per request is
 * called at build time — once for each route, whose HTML and the payload it
 * was rendered from are both written to files.
 * There is no server here, and the build refuses a Server Action, because a
 * file cannot receive one.
 */
export const staticMode = (
  options: StaticOptions,
  host: { readonly runtimeDir: string },
): Plugin[] => {
  // ページのポリシーは、フレームワークの既定にアプリが足したもの
  const policy = withAdded(defaultPolicy({ by: 'hash' }), options.csp ?? {});
  const { origin } = new URL(options.site);
  let root = '';
  let routesDir = '';
  let base = '/';
  let logger: Logger | undefined;
  let plugins: ResolvedConfig['plugins'] = [];
  // Who imports the request API, found while the environments build and
  // named once they have — no module graph lists an import by the specifier
  // it was written as.
  const serverImporters = new Set<string>();

  let routesRead: Promise<DevRoutes> | undefined;
  let planRead: Promise<DevPlan> | undefined;
  let devServer: ViteDevServer | undefined;
  const noticed = new Set<string>();
  const warned = new Set<string>();

  const fromRoot = (file: string): string =>
    path.relative(root, path.join(routesDir, file));

  const devRoutes = (): Promise<DevRoutes> =>
    (routesRead ??= (async () => {
      const { tree, problems } = parseRouteTree(await scanRoutes(routesDir));
      const failed = problems.length > 0;
      return {
        tree,
        failed,
        shapes: failed ? [] : fallbackShapes(tree),
        needing: failed
          ? []
          : patternsNeedingPaths(tree).map(
              (pathname) => new URLPattern({ pathname }),
            ),
        declared: failed
          ? []
          : answeringPatterns(tree).map(({ pattern }) => ({
              pattern,
              matcher: new URLPattern({ pathname: pattern }),
            })),
      };
    })());

  /**
   * A paths.ts under `vite dev`, asked through the handler's own entry in the
   * RSC environment's runner — the graph the pages are in, so it sees the
   * application's aliases, an edit to it, or to what it imports, is what the
   * next call reads, and it receives the params above as the build hands them.
   */
  const devValues = async (
    file: string,
    above: Readonly<Record<string, string>>,
  ): Promise<Asked> => {
    const environment = devServer?.environments.rsc;
    if (environment === undefined || !('runner' in environment)) {
      throw new Error('framework: the rsc environment cannot run a paths.ts');
    }
    const { runner } = environment as RunnableDevEnvironment;
    const { pathValues } = await runner.import<{ pathValues: PathValues }>(
      path.join(host.runtimeDir, 'entry.rsc.mjs'),
    );
    return pathValues(file, above);
  };

  /**
   * What the build would write, as the paths.ts files say now. Kept until a
   * file under `routes/` changes — and asked for again when a request names
   * a value it does not hold, since the values come from data that changes
   * with no file changing.
   */
  const devPlan = (again = false): Promise<DevPlan> => {
    if (again) planRead = undefined;
    return (planRead ??= (async () => {
      const { tree } = await devRoutes();
      let supplied;
      try {
        supplied = await suppliedFrom(tree, devValues);
      } catch (error) {
        // 覚えない。値の出どころが直れば、ファイルが変わらなくても次で読める
        planRead = undefined;
        const message = `k8ordo: a paths.ts failed, so vite dev renders every value with page.tsx: ${messageOf(error)}`;
        if (!warned.has(message)) {
          warned.add(message);
          logger?.error(message);
        }
        return NO_PLAN;
      }
      const plan = planPaths(tree, supplied);
      for (const refusal of [
        ...supplied.problems,
        ...planRefusals(
          plan,
          shadowedShells(tree, plan.shells, new Set(plan.paths)),
        ),
      ]) {
        if (warned.has(refusal)) continue;
        warned.add(refusal);
        logger?.warn(`k8ordo: the build will refuse this: ${refusal}`);
      }
      return { paths: new Set(plan.paths), shells: plan.shells, failed: false };
    })());
  };

  /**
   * Under `vite dev`, a value no paths.ts returns is answered as the build's
   * host would answer it — so what works locally is what is deployed. With a
   * fallback.tsx beside its page, that is the shell: the URL is rewritten to
   * the shell pathname before the RSC plugin's handler reads it. Without
   * one, it is the not-found: a document is rewritten to the pathname the
   * build renders `404.html` from, and a payload — a file the host does not
   * have — is a plain 404, which the browser answers by loading the
   * document. Everything else passes untouched.
   */
  const answerUnbuilt = async (
    request: Connect.IncomingMessage,
    response: ServerResponse,
  ): Promise<boolean> => {
    if (request.method !== 'GET' && request.method !== 'HEAD') {
      return false;
    }
    // RSC プラグインと同じく originalUrl を読む。base はそちらに残っている
    const url = new URL(request.originalUrl ?? request.url ?? '/', origin);
    const own = withoutBase(url.pathname, base);
    if (own === null) {
      return false;
    }
    // 末尾の / を除く転送はハンドラが答える。殻の URL に書き換えると見えなくなる
    if (withoutTrailingSlash(own) !== null) {
      return false;
    }
    const payload = isPayloadPath(own);
    const page = payload ? pagePathFor(own) : own;
    const routes = await devRoutes();
    if (routes.failed) {
      return false;
    }
    // 値の要らない URL（モジュールやアセットを含む）は、遅い paths.ts を待たせない
    if (!routes.needing.some((matcher) => matcher.test({ pathname: page }))) {
      return false;
    }
    const pathname = normalizePathname(page);
    // 表で先に宣言された、値の要らないパターンが答える URL（/posts/new など）
    const first = routes.declared.find(({ matcher }) =>
      matcher.test({ pathname }),
    );
    if (first === undefined || isConcrete(first.pattern)) {
      return false;
    }
    if (
      pathname
        .split('/')
        .some((segment) => decodePathname(segment) === FALLBACK_SEGMENT)
    ) {
      return false;
    }
    let state = await devPlan();
    if (!state.failed && !state.paths.has(pathname)) {
      state = await devPlan(true);
    }
    if (state.failed || state.paths.has(pathname)) {
      return false;
    }
    const notice = (key: string, message: string): void => {
      if (noticed.has(key)) return;
      noticed.add(key);
      logger?.info(message);
    };
    // ホストと同じ規則を同じ順に試す。殻を渡された順に試すと、具体的な場所を
    // 先に並べた _redirects とは別の殻で答えることがある。ペイロードもページの
    // pathname で比べるので、文書の規則だけで足りる
    const answered = shellRules(state.shells, '/')
      .filter((rule) => rule.to.endsWith('/'))
      .find((rule) => rewriteFor([rule], page) !== null);
    if (answered !== undefined) {
      const shell = answered.to.slice(0, -1);
      const target = `${withBase(payload ? `${shell}/index.rsc` : shell, base)}${url.search}`;
      request.originalUrl = target;
      request.url = target;
      const pattern = state.shells.find((each) =>
        shellRules([each], '/').some((rule) => rule.from === answered.from),
      )?.pattern;
      const fallback = routes.shapes.find(
        (shape) => shape.pattern === pattern,
      )?.file;
      if (fallback !== undefined) {
        notice(
          fallback,
          `k8ordo: no paths.ts returns ${pathname}, so vite dev answers it with ${fallback}'s shell, as the build's host will`,
        );
      }
      return false;
    }
    notice(
      first.pattern,
      `k8ordo: no paths.ts returns ${pathname}, so vite dev answers it with the not-found, as the build's host will — return its value from the paths.ts of ${first.pattern} to render it`,
    );
    const notFoundAt = catchAllPath(routes.tree);
    if (payload || notFoundAt === null) {
      response.writeHead(404).end();
      return true;
    }
    const target = `${withBase(notFoundAt, base)}${url.search}`;
    request.originalUrl = target;
    request.url = target;
    return false;
  };

  /**
   * Writes `dist/client/_redirects` once every file is in place — the
   * built URLs a shell rule would also catch, the application's own rules
   * from `public/_redirects`, then the shells' — and returns what Cloudflare
   * would get wrong reading it.
   */
  const writeRedirects = async ({
    clientDir,
    shells,
    notPages,
    publicDir,
  }: {
    readonly clientDir: string;
    readonly shells: readonly Shell[];
    readonly notPages: readonly string[];
    readonly publicDir: string;
  }): Promise<string[]> => {
    const misread: string[] = [];
    const shellRewrites = shellRules(shells, base);
    // dist/client/ のものは、emptyOutDir: false なら前のビルドが重ねた後の
    // ファイルが残っている。アプリのものは public から読む
    const own = await ownPublicFile(publicDir, '_redirects');
    const ownRules = own === null ? [] : rulesOf(own);
    const hiding = ownRules.flatMap(({ line, from }) => {
      if (!from.includes('*') && !PLACEHOLDER.test(from)) return [];
      const hidden = shells.find((shell) =>
        cloudflareMatches(from, withBase(shell.pathname, base)),
      );
      return hidden === undefined
        ? []
        : [
            `k8ordo: ${path
              .relative(root, path.join(publicDir, '_redirects'))
              .split(path.sep)
              .join(
                '/',
              )} line "${line}" matches ${hidden.location} before its shell's rule, so that shell is never served`,
          ];
    });
    misread.push(...hiding);
    const built = builtRules(
      await filesBelow(clientDir),
      notPages,
      shellRewrites,
      ownRules.map(({ from }) => from),
      base,
    );
    for (const from of built.unlisted) {
      const read = from.includes('*')
        ? '"*" as a splat'
        : `"${PLACEHOLDER.exec(from)?.[0] ?? ':'}" as a placeholder`;
      misread.push(
        `k8ordo: _redirects cannot list ${from} — Cloudflare and Netlify read ${read}, so on Cloudflare a shell answers it`,
      );
    }
    const text = formatRedirects(built.rules, own, shellRewrites);
    await writeFile(path.join(clientDir, '_redirects'), text);
    const counted = cloudflareCounts(text);
    if (counted.static > 2000) {
      misread.push(
        `k8ordo: _redirects has ${String(counted.static)} rules Cloudflare counts as static; it reads 2,000 and skips the rest, so a built page past them is answered by its shell there`,
      );
    }
    if (counted.dynamic > 100) {
      misread.push(
        `k8ordo: _redirects has ${String(counted.dynamic)} rules Cloudflare counts as dynamic; it reads 100 and ignores the rest of the file — the shell payload rules go first (navigations to those values become document loads), then document rules (those values 404)`,
      );
    }
    return misread;
  };

  const prerender: Plugin = {
    name: 'k8ordo:static',

    configResolved(config) {
      ({ root, plugins, base, logger } = config);
      routesDir = path.resolve(root, ROUTES_DIR);
    },

    configureServer: {
      // pre の返す関数は、Vite の内部ミドルウェアの後、RSC プラグインの
      // ハンドラの前に入る。モジュールの URL を殻の規則が取ることはない
      order: 'pre',
      handler(server) {
        devServer = server;
        return () => {
          server.middlewares.use(middlewareOf(answerUnbuilt));
        };
      },
    },

    // vite preview serves a static build the way a host does: the written
    // files with their policy <meta>, the build's `_redirects`, a real
    // 404.html — never a render of the handler, which only the build runs.
    // Ahead of Vite's own middlewares, so the base is still on the URL and
    // the RSC plugin's handler is never reached under it.
    async configurePreviewServer(server) {
      const { config } = server;
      const client = path.resolve(
        config.root,
        config.environments.client?.build.outDir ?? 'dist/client',
      );
      const rules = await readRules(client);
      const answeredHere = async (
        request: Connect.IncomingMessage,
        response: ServerResponse,
      ): Promise<boolean> => {
        const url = new URL(`${origin}${request.url ?? '/'}`);
        if (withoutBase(url.pathname, config.base) === null) return false;
        if (request.method !== 'GET' && request.method !== 'HEAD') {
          response.writeHead(405, { allow: 'GET, HEAD' }).end();
          return true;
        }
        const served = await resolveStatic(
          client,
          rules,
          url.pathname,
          config.base,
        );
        if (served === null) {
          response.writeHead(404).end();
          return true;
        }
        if ('location' in served) {
          response
            .writeHead(308, { location: `${served.location}${url.search}` })
            .end();
          return true;
        }
        const file = path
          .relative(client, served.file)
          .split(path.sep)
          .join('/');
        // Vite の静的ファイルはディレクトリの index.html を引かないので、
        // ファイルそのものの URL に書き換えて渡す。ただし Vite（sirv）は
        // decodeURI でしか戻さず、? と # を含む名前はどう綴っても届かない
        if (served.status === 200 && !/[?#]/u.test(file)) {
          request.url = `${withBase(encodeURI(`/${file}`), config.base)}${url.search}`;
          return false;
        }
        const type = contentType(path.extname(served.file));
        response.writeHead(served.status, {
          'content-type': type === false ? 'application/octet-stream' : type,
        });
        response.end(
          request.method === 'HEAD' ? undefined : await readFile(served.file),
        );
        return true;
      };
      server.middlewares.use(middlewareOf(answeredHere));
    },

    watchChange(file) {
      // `routes` と `routes-x` を取り違えないよう、区切りまで含めて見る
      if (!path.resolve(file).startsWith(`${routesDir}${path.sep}`)) return;
      routesRead = undefined;
      planRead = undefined;
      noticed.clear();
      warned.clear();
    },

    // Ahead of Vite's own resolver, which would answer the specifier first.
    resolveId: {
      order: 'pre',
      handler(source, importer) {
        if (source !== SERVER_ENTRY || importer === undefined) return null;
        const [module = importer] = importer.split('?');
        // The RSC plugin resolves a specifier that lands in node_modules a
        // second time, from the root's index.html, to see whether the root
        // sees the same package — an importer no application has.
        if (module === path.join(root, 'index.html')) return null;
        const file = path.relative(root, module);
        // vite dev は使われた時点で、ビルドは全部集めてから名指しする
        if (this.environment.mode === 'dev') {
          throw refusing([serverImportRefusal([file])]);
        }
        serverImporters.add(file);
        return null;
      },
    },

    // The build refuses a Server Action and a guard.ts (below); `vite dev` is
    // a running server that would happily accept the POST and run the guard,
    // and what works in development and does nothing in production is the
    // worst of the two. So the refusal is said here as well, the moment the
    // module is compiled — asking the same questions the build asks (the
    // registry for an action, the grammar for a guard), so the two cannot
    // come to disagree.
    transform: {
      // After `rsc:use-server`, which is what fills that registry. Its own
      // transform prepends a runtime import, so a module's text stops
      // answering the question the moment it has run — which is why this
      // reads the registry rather than the code it is handed.
      order: 'post',
      async handler(_code, id) {
        // Only while a dev server is running. A build asks once at the end,
        // by name, and names every offending module at once; asking here too
        // would replace that list with whichever file compiled first.
        if (this.environment.mode !== 'dev') return null;
        const [module = id] = id.split('?');
        // 文法は / 区切りで読む。Windows の path.relative は \ で区切って返す
        const file = path.relative(routesDir, module).split(path.sep).join('/');
        const slot = file.startsWith('..') ? null : slotOf(file);
        const restDir = file.startsWith('..') ? null : restDirOf(file);
        if (restDir !== null)
          throw refusing([restRefusal([fromRoot(restDir)])]);
        if (slot === 'guard') {
          throw refusing([guardRefusal([path.relative(root, module)])]);
        }
        const names = READ_BY_NAME.has(slot ?? '')
          ? exportsOf(await readFile(module, 'utf8'), file)
          : new Set<string>();
        if (names.has(REEXPORTS_ALL)) {
          throw refusing([reexportRefusal([path.relative(root, module)])]);
        }
        const methods = slot === 'route' ? unwritable(names) : [];
        if (methods.length > 0) {
          throw refusing([
            routeRefusal([[path.relative(root, module), methods]]),
          ]);
        }
        if (slot === 'page' && names.has('search')) {
          throw refusing([searchRefusal([path.relative(root, module)])]);
        }
        if (!isServerActionModule({ plugins }, id)) return null;
        throw refusing([actionRefusal([path.relative(root, id)])]);
      },
    },

    buildApp: {
      order: 'post',
      async handler(builder) {
        const { tree } = parseRouteTree(await scanRoutes(routesDir));
        const rscOut = builder.environments.rsc?.config.build.outDir;
        const client = builder.environments.client?.config;
        if (rscOut === undefined || client === undefined) {
          throw new Error(
            'framework: the build ran without the rsc and client environments',
          );
        }
        // 値を返す paths.ts も、ページと同じく組み上がったバンドルから読む
        const built = (await import(
          pathToFileURL(path.resolve(root, rscOut, 'index.js')).href
        )) as {
          default: Handler;
          pathValues: PathValues;
          payloadOf: (response: Response) => ArrayBuffer | undefined;
        };
        const supplied = await suppliedFrom(tree, built.pathValues);
        const plan = planPaths(tree, supplied);
        const answers = answersOf(tree, plan.paths);
        // RSC の仕組みは action とリクエストの API をどちらのモードでもコンパイル
        // するので、static で受けないと言えるのはビルドが断るときだけ
        const actions = serverActionModules(builder.config);
        const importers = [...serverImporters].toSorted();
        const refusals = [
          ...supplied.problems,
          ...planRefusals(
            plan,
            shadowedShells(tree, plan.shells, new Set(plan.paths)),
          ),
          ...catchAllRefusals(tree),
          ...(actions.length > 0 ? [actionRefusal(actions)] : []),
          ...(importers.length > 0 ? [serverImportRefusal(importers)] : []),
          ...routeFileRefusals(tree, plan, answers, { named: fromRoot }),
        ];
        if (refusals.length > 0) throw refusing(refusals);

        // outDir はすでに絶対パスのことがあるので resolve で受ける
        const clientDir = path.resolve(root, client.build.outDir);
        const render: Render = {
          handler: built.default,
          payloadOf: built.payloadOf,
          clientDir,
          urlFor: (pathname) => `${origin}${withBase(pathname, base)}`,
          policy,
        };
        const notFoundAt = catchAllPath(tree);
        const fallbacks = new Map(
          fallbackShapes(tree).map((shape) => [shape.pattern, shape.file]),
        );
        const rendered = [
          ...(await inParallel(
            plan.paths.map(
              (pathname) => () =>
                answers.get(pathname)?.kind === 'route'
                  ? renderRoute(render, pathname)
                  : renderPage(render, pathname),
            ),
          )),
          ...(notFoundAt === null
            ? []
            : [await renderNotFound(render, notFoundAt)]),
          ...(await inParallel(
            plan.shells.map(
              (shell) => () => renderShell(render, shell, fallbacks),
            ),
          )),
        ];
        const failures = failureMessages(rendered);
        if (failures.length > 0) throw refusing(failures);

        for (const location of await leakingShells(clientDir, plan.shells)) {
          builder.config.logger.warn(
            `k8ordo: the shell for ${location} has "${FALLBACK_SEGMENT}" in its HTML — a layout wrote the shell's pathname into the page (a link, a canonical URL); derive what depends on the URL in a client component`,
          );
        }
        await writeClientFiles(clientDir, rendered);
        // リダイレクトはペイロードを書く。ペイロードの無いのは route.ts のファイルだけ
        const payloadless = rendered.flatMap((each) =>
          each.kind === 'route' ? [each.pathname] : [],
        );
        // アプリが route.ts で書いた sitemap.xml は、そのサイトの一覧。上書きしない
        const listed = answers.get(SITEMAP_PATHNAME)?.kind !== 'route';
        if (listed) {
          const pages = new Map(
            rendered.flatMap((each) =>
              each.kind === 'document' &&
              each.page !== null &&
              !each.page.said.noindex
                ? [[each.page.pathname, each.page.said.modified] as const]
                : [],
            ),
          );
          const locales = existsSync(path.join(root, LOCALES_MODULE))
            ? localesOf([...pages.keys()], answers)
            : null;
          await writeFile(
            path.join(clientDir, SITEMAP_PATHNAME),
            sitemap(
              render.urlFor,
              [...pages].map(([pathname, modified]) => ({
                pathname,
                modified,
                alternates: locales?.get(pathname),
              })),
            ),
          );
        }
        const { deploy } = options;
        const declared = options.headers ?? {};
        const publicDir = client.build.copyPublicDir
          ? builder.config.publicDir
          : '';
        if (Object.keys(declared).length > 0) {
          await writeFile(
            path.join(clientDir, '_headers'),
            formatHeaders(declared, await ownPublicFile(publicDir, '_headers')),
          );
        }
        if (plan.shells.length > 0) {
          const misread = await writeRedirects({
            clientDir,
            shells: plan.shells,
            notPages: payloadless,
            publicDir,
          });
          // Vercel は _redirects を読まない。それでも書くのは vite preview と
          // serve のため
          if (deploy === undefined) {
            for (const message of misread) builder.config.logger.warn(message);
          }
        }
        if (deploy !== undefined) {
          await writeStaticVercelOutput(
            { root, client: clientDir, base },
            {
              rewrites: rewritesAfterFiles(plan.shells, payloadless, base),
              notFound: notFoundAt !== null,
              types: typesOf(rendered),
            },
            deploy.options,
            declared,
          );
          builder.config.logger.info('k8ordo: wrote .vercel/output');
        }

        builder.config.logger.info(
          `k8ordo: wrote ${summaryOf(plan, {
            notFound: notFoundAt !== null,
            sitemap: listed,
          })}`,
        );
      },
    },
  };

  const refuse: Plugin = {
    name: 'k8ordo:static-refuses',
    buildApp: {
      order: 'pre',
      async handler() {
        const files = await scanRoutes(routesDir);
        const guards = files
          .filter((file) => slotOf(file) === 'guard')
          .map((file) => fromRoot(file));
        const restDirs = [
          ...new Set(files.flatMap((file) => restDirOf(file) ?? [])),
        ].map((dir) => fromRoot(dir));
        const exported = await readExports(routesDir, files);
        const routes = [...exported]
          .filter(([file]) => slotOf(file) === 'route')
          .map(([file, names]) => [fromRoot(file), unwritable(names)] as const)
          .filter(([, methods]) => methods.length > 0);
        const searching = [...pagesReadingSearch(exported)].map((file) =>
          fromRoot(file),
        );
        const reexporting = [...exported]
          .filter(
            ([file, names]) =>
              READ_BY_NAME.has(slotOf(file) ?? '') && names.has(REEXPORTS_ALL),
          )
          .map(([file]) => fromRoot(file));
        const refusals = [
          ...(restDirs.length > 0 ? [restRefusal(restDirs)] : []),
          ...(guards.length > 0 ? [guardRefusal(guards)] : []),
          ...(routes.length > 0 ? [routeRefusal(routes)] : []),
          ...(searching.length > 0 ? [searchRefusal(searching)] : []),
          ...(reexporting.length > 0 ? [reexportRefusal(reexporting)] : []),
        ];
        if (refusals.length > 0) throw refusing(refusals);
      },
    },
  };

  return [refuse, prerender];
};

/**
 * A Connect middleware from a step that says whether it answered the request
 * — Connect awaits nothing, so a step that rejects reaches `next` this way.
 */
const middlewareOf =
  (
    answered: (
      request: Connect.IncomingMessage,
      response: ServerResponse,
    ) => Promise<boolean>,
  ): Connect.NextHandleFunction =>
  (request, response, next) => {
    void (async () => {
      let done: boolean;
      try {
        done = await answered(request, response);
      } catch (error) {
        next(error);
        return;
      }
      if (!done) next();
    })();
  };

/** The application's own file of that name in `public/`, if there is one. */
const ownPublicFile = async (
  publicDir: string,
  name: string,
): Promise<string | null> => {
  if (publicDir === '') return null;
  try {
    return await readFile(path.join(publicDir, name), 'utf8');
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === 'ENOENT') return null;
    throw error;
  }
};
