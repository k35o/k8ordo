# Agent guide — packages/framework-engine

`@k8ordo/framework-engine` — the machinery both of `@k8ordo/framework`'s
modes are built on. **Private**: it is never published. `@k8ordo/framework`
bundles it into its own entries at pack time (`deps.alwaysBundle` in its
`vite.config.ts`) and copies `dist/runtime/` — the three environment
entries, and `runtime/server.ts`, which its `./server` entry points at
rather than bundling, so an application's import and the handler are one
module — beside it, then tells the engine where they landed
(`EngineHost.runtimeDir`) and which mode the application chose
(`EngineHost.mode`). Nothing outside this repository can resolve the name.
The engine bundles `@k8ordo/contracts` in turn (`dist/contracts/`, which
the runtime imports relatively), and the framework copies that directory
beside `dist/runtime/` too. `@k8ordo/field` is a peer, never bundled: the
runtime imports it by name, so the framework's `dist/runtime/` resolves it
from the framework's own peer, the copy an application's declarations come
from.
`./route-files` (`runtime/route-files.ts`) is the third entry, for the
types of every route file: the framework's root re-exports the props
(`PageProps`, `LayoutProps`, `RouteContext`), `Paths` and
`RedirectTarget` from it, and its `./generated` what the generated files
check against and the framework's own `Register`, since a type taken from
`.` brings the plugin's chunk, and with it Vite's types, into the root's
declarations. It sits in `runtime/` because `./server` re-exports `Guard`
from it, and only `runtime/` is copied beside the framework.

The framework's job is to make the application's structure a checkable form:
`routes/` is the pathname space and holds nothing else, execution boundaries
are declared with React's own `'use client'` and enforced, and the type wiring
between the app and `@k8ordo/router` / `@k8ordo/i18n` is
generated rather than hand-written. The shared discipline (React 19 / RSC assumed, Baseline
newly available only) is in the repository root's [`CLAUDE.md`](../../CLAUDE.md).

## Commands

```bash
pnpm test          # unit (node) + browser (Chromium, Firefox and WebKit via Playwright)
pnpm build         # vp pack (@k8ordo/framework bundles the result)
pnpm typecheck
pnpm check         # check:write to auto-fix
```

## The invariants

Before changing an area, read its file: each line below is a rule, and its
reason is in the file its group links to. Write a new rule's reason there,
under a `##` heading that is the rule, and add that heading's text here.

### [`design/generate.md`](design/generate.md) — Generating the route table

- The filesystem stays at the edge.
- `routes/` has no private names.
- Every problem is reported, not just the first.
- One structure, two consumers.
- One generation, three callers.
- The generated table is ordinary source.
- The locale set's `Register` is generated from `src/i18n.ts`.
- `[locale]` is declared by the locale set.
- Declaration order is load-bearing.
- A `[...name]` directory is a rest parameter, and the last directory of its path.
- Shadowing is checked only on a grammatical tree.
- A `params` export is found by parsing, read before render.
- A `paths.ts` is a parameter's values, and only a build into files asks.
- A route file's props are checked in the generated table.
- What the handler reads of the table is one type.
- The table reads a page when a request reaches it, and imports the frame.

### [`design/build.md`](design/build.md) — The build

- The host is named once.
- React's plugin comes with the engine, and only `reactCompiler` reaches it.
- An `.mdx` module gets the RSC plugin's CSS wrapper too.
- An application is built for the browsers that ship what Baseline has newly available, unless it names its own.
- The client build puts what every page loads in two chunks.
- The browser entry has no top-level await.
- The `rsc` and `ssr` entries are `.js` ES modules in either mode.
- Everything inside is in the table's terms; Vite's `base` is at the edges.
- The fonts are cut as their stylesheet is resolved.
- An image is asked for where it is imported.
- The service worker is a build of its own, the same under `vite dev`.
- The RSC plugin's own warning is dropped.

### [`design/env.md`](design/env.md) — The environment and the locale set

- The environment is read against `src/env.ts`, once, where its values are known.
- Every environment loads `src/i18n.ts` before the application.

### [`design/navigation.md`](design/navigation.md) — Navigating in the browser

- The browser holds no route table.
- A redirect answers a payload request as a payload.
- A page has one URL.
- A server edit under `vite dev` reloads the payload, not the document.
- A page rendered per request is used once, briefly, and never across an action; a page written into a file is kept.
- A static build's client files are linked as the payload is asked for.
- A tree carries the pathname it is the page of.
- A Server Action's answer is not applied once a navigation has been.
- A tree once applied keeps its request.
- A tree is rendered once the client components it names have loaded.
- A payload names the client it was rendered for.
- A client component that would not load is answered with a document load.

### [`design/document.md`](design/document.md) — The document: HTML, hydration and policy

- Under a server, a page's request seeds its states' first render.
- Hydration reads the payload the HTML was rendered from.
- A file carries its payload in one script.
- Both entries render the same root.
- The SSR graph holds no browser Flight client.
- The HTML render reads the payload, and walks it before rendering.
- A script in `<head>` comes before the stylesheets.
- The framework places a concern's script and provider.
- A static page's HTML says which client modules its payload named, and which stylesheets its Server Components link.
- HTML rendered for another pathname is hydrated as rendered, then rendered where the browser is.
- Hydration starts once the stream is on screen.
- A document's page is in place in its HTML.
- The framework signs its own inline scripts, and writes the policy that allows them.

### [`design/request.md`](design/request.md) — Answering a request

- Only a page that declared it reads the search.
- `loading.tsx` is the router's `loading`.
- `error.tsx` is the router's `error`; `redirect.ts` holds its place in the table.
- A guard answers or adds, never rewrites.
- `waitUntil()` hands the host a promise that cannot reject, and the handler's second argument is the host.
- What `cached()` keeps is loaded in no request.
- A `route.ts` holds its place in the table and answers outside it.
- A page's `notFound()` is its answer, and a document waits for it.
- The application is told of a failure once, beside the log.
- A reader giving up is not a failure.
- No route file is handed the request.
- The handler owns the methods.
- One pattern walk.

### [`design/static.md`](design/static.md) — Building into files

- A document written into a file keeps the payload it was rendered from.
- A static page that fails to render stops the build.
- A `fallback.tsx` is a shell, and only a build into files has one.
- A shell carries its not-found, and shows it in place.

## Layout

```
src/
  grammar/tree.ts            the routes/ grammar: parse + validate (Problem[])
  generate/emit.ts           buildTable (structure) + routes.gen / register.gen
  generate/write.ts          the filesystem edge: scan, generate, write
  plugin/core.ts             the Vite plugins: RSC pipeline, virtual routes
  plugin/mdx-css.ts          the RSC plugin's CSS wrapper, applied to a compiled .mdx
  plugin/server-actions.ts   which modules declared 'use server'
  runtime/entry.{rsc,ssr,browser}.tsx  the three environments
  runtime/app-router.tsx     the client half: navigation + payloads, and whether this document can render one
  runtime/browser-payloads.ts  the browser's Flight client, wired into app-router: payloads read, Server Actions called
  runtime/payload.ts         what a page is on the wire (tree, pathname, client, action result), and the headers a static build reads
  runtime/csp.ts             the policy the framework writes (defaultPolicy), what framework({ csp }) adds laid over it
  runtime/stylesheets.ts     the RSC plugin's two precedences, and the <style> that keeps the Server Components' first
  runtime/payload-path.ts    where a payload lives: /x → /x/index.rsc
  runtime/is-payload.ts      whether an answer is a payload or a document load
  runtime/prefetch.ts        which link to fetch ahead (on intent, and on screen), and how long a fetched page stays usable
  runtime/client-files.ts    a static build's list of the files each page loads beyond its payload, linked ahead of it
  runtime/revealed.ts        when every streamed boundary is on screen
  runtime/head-scripts.ts    the head's inline scripts, moved ahead of its stylesheets
  runtime/joined-text.ts     a payload's chunks that are text, joined for a file to carry in one script
  runtime/bytes.ts           the bytes held back and those that came after, as one array
  runtime/client-ready.ts    when the client components a payload's trees name have loaded, and whether all did, each element walked handed on
  runtime/recover.tsx        a failed client render falls back to a document load
  runtime/reload.ts          location.reload, the one seam a test can watch
  runtime/reload-once.ts     the document loaded again for a client component that would not load, once per client script
  runtime/action-body.ts     a Server Action's body, read no further than framework({ actionBodyLimit })
  runtime/params.ts          reads the params declarations along a matched stack, and above a not-found; hands acceptLocale what each read
  runtime/search.ts          the page state a page exports as search, checked before its parseUrl reads the search
  runtime/mount.tsx          hydrate the HTML as rendered; renderedHere, whether it was rendered where the browser is
  runtime/hydrating-pathname.ts  the pathname @k8ordo/i18n reads while HTML rendered elsewhere is hydrated, and when it is
  runtime/pathname.ts        decodePathname, before a pathname may name a file, and where a trailing slash is redirected
  runtime/redirect.ts        redirect(), what a guard, a route.ts or a Server Action throws; where a redirect.ts sends a pathname the table matched to it
  runtime/ended.ts           what a guard or a route.ts that threw ended the request with: a 303, or the not-found
  runtime/request-scope.ts   the request in progress: phases, cookies() / requestHeaders() read in every phase, currentCookies() for the seed, responseHeaders() and cookie writes in what answers, nonce(), answer(); waitUntil() and the host it hands promises to (HandlerContext), readInRequest
  runtime/cached.ts          cached(): what a function answers, kept by its arguments and shared by every request
  runtime/server.ts          the request API, which is @k8ordo/framework/server: the framework points that entry here
  runtime/cookies.ts         the Cookie header parsed, the per-request cookie jar and its Set-Cookie lines
  runtime/route-files.ts     every route file's type: the props, Guard, Paths, RedirectTarget, what the generated table checks against, the framework's Register; ROUTE_METHODS; RoutesModule, the generated table as the handler reads it
  runtime/guard.ts           runGuards (outer first, the first that ends it ends it)
  runtime/route.ts           which export answers a method, 405, running it in the route phase, its body read inside the request
  runtime/render.tsx         the matched stack, nested through children; the framework's own not-found, inside the root layout
  runtime/client-reference.ts  whether a component is a client reference, by React's own mark
  runtime/page-watch.ts      a page called as the render calls it, its answer watched
  runtime/page-boundary.tsx  a navigation's late notFound() → a document load; anything else on to error.tsx
  runtime/client-errors.ts   what the root does with an error, by how React met it, and the application told once
  runtime/document-boundary.tsx  around the root layout and the providers: src/document-error.tsx in place of the document
  runtime/fallback-boundary.tsx  around a fallback.tsx: the URL read in the browser, its notFound() shown in place
  runtime/says-not-found.ts  whether a caught error is notFound(), thrown or as its digest
  runtime/shell.ts           whether a matched request is a shell, and the params it fills
  runtime/page-shown.tsx     rendered behind the page's own content: tells the HTML render the page is in place
  runtime/cancel.ts          a stream whose reader giving up is told first, before the render behind it hears
  runtime/env-schema.ts      readEnv: a src/env.ts declaration read over its side of the environment, what it cannot read refused first, refusals worded without a value
  runtime/env-store.ts       settleEnv, run as the handler loads, and what env reads
  runtime/env.ts             @k8ordo/framework/env: env, Register, Env
  runtime/testing.ts         @k8ordo/framework/testing: resetFramework, the hydrating pathname and the env sources forgotten
  runtime/fonts.ts           @k8ordo/framework/fonts: defineFonts, what it refuses, and a unicode-range read
  plugin/fonts.ts            fonts(): src/fonts.ts read, its cuts written to .k8ordo/fonts/, virtual:k8ordo/fonts.css and virtual:k8ordo/fonts
  plugin/cut-font.ts         one cut of a font, through subset-font, compressed in a worker
  plugin/images.ts           images(): an import with ?img, converted and resized into .k8ordo/images/
  plugin/replace-file.ts     a file written whole before it takes its name
  plugin/service-worker.ts   serviceWorker(): src/service-worker.ts bundled and served as /service-worker.js, virtual:k8ordo/service-worker
  runtime/service-worker.ts  the registration, under its Trusted Types policy, once the page has loaded
  plugin/on-error.ts         virtual:k8ordo/on-error: src/on-error.{client,server}.ts and src/document-error.tsx, per environment
  plugin/document.ts         virtual:k8ordo/document: the concerns placed (src/color-scheme.ts, @k8ordo/ui), per environment
  runtime/document-head.ts   the head scripts placed, marked, and taken out before hydration
  plugin/env.ts              publicEnv (the client declaration's defines), the environment handed to vite dev and a static build, virtual:k8ordo/env, the import refusal
  runtime/virtual.d.ts       types of virtual:k8ordo/routes (RoutesModule), virtual:k8ordo/env and K8ORDO_MODE
  host.ts                    Mode, EngineOptions and FRAMEWORK, the package the engine is bundled into
  links.ts                   ./links: href, the router's with [locale] filled in by the current locale
  index.ts
design/                      why each invariant above holds, a file per area
fixtures/
  build.ts                   builds an application below as the mode does —
                             'server' unless told, a static one into
                             dist-static/ — from this package's source, and
                             imports the handler it wrote; or serves it with
                             vite dev
  written-payload.ts         the scripts a document carries its payload in,
                             and the bytes the browser reads out of them
  bare-not-found/src/routes/  an application with no not-found.tsx, which
                             runtime/not-found.page.test.ts opens in each engine
  redirect-beside-literal/src/routes/  a [slug]/redirect.ts beside about/page.tsx,
                             whose handler runtime/redirect-order.test.ts calls
  rest/src/routes/           [...name] directories holding a page under a
                             layout, a page declaring a list of integers, a
                             route.ts under a
                             guard and a redirect.ts, beside a literal and a
                             [name], whose handler runtime/rest.test.ts calls
  ended/src/routes/          a guard that says redirect() after writing a
                             cookie, one that says notFound(), one that says
                             which URL it was handed, and a route.ts that says
                             redirect() or notFound(), whose handler
                             runtime/ended.test.ts calls
  fallback/src/routes/       pages with a fallback.tsx (a server one, one that
                             says notFound(), a 'use client' one, one with a
                             not-found.tsx beside it) under a layout whose
                             declaration refuses a value, which
                             runtime/fallback.test.ts builds in both modes
  streaming/src/routes/      pages that await their data, with and without a
                             loading.tsx (and one under a loading.tsx already
                             on screen, one calling a Server Action, and ones
                             awaiting it under a client component's
                             <Suspense>, under an error.tsx, and in a prop
                             never rendered), which runtime/streaming.page.test.ts
                             streams to each engine
  client-css/src/routes/     a layout rendering a client component that imports
                             CSS, whose HTML runtime/client-css.test.ts reads
  css-targets/src/routes/    a layout importing CSS that uses light-dark() and
                             :dir(), rendering a client component whose CSS
                             uses light-dark(), whose built CSS
                             plugin/css-targets.test.ts reads
  chunks/src/routes/         two pages and a not-found, each with a client
                             component and a CSS Module of its own, under a
                             provider that renders again as it hydrates, which
                             runtime/chunks.page.test.ts builds and opens in each
                             engine with the components' chunks held back
  page-throws/src/routes/    a page whose module throws as it is read, which
                             runtime/page-throws.test.ts builds in both modes
  ssr-deps/src/routes/       pages naming client components with a CSS Module
                             of their own — rendered by a page, a not-found, a
                             module a Server Component imports, a boundary
                             that resolves after the shell, or only passed in
                             a prop, in the shell or in such a boundary, as a
                             value, in a Map, Set, promise, iterator, async
                             iterable or stream — each of those in a chunk of
                             its own — or in a promise a not-found's prop
                             holds that settles after the HTML would be
                             rendered — two default exports, and
                             a page with a CSS Module beside one, which
                             runtime/ssr-deps.page.test.ts builds in both modes
                             and serves under vite dev
  form-state/src/routes/     a form whose Server Action returns a client
                             component, which runtime/form-state.test.ts
                             posts without JavaScript
  file-payload/src/routes/   a page, one whose payload takes many chunks, and
                             one handing a client component bytes that are
                             not text, which runtime/file-payload.test.ts
                             builds into files and asks for their documents
  client-routes/src/routes/  a page, a not-found.tsx and a layout that are
                             each a 'use client' module, and a page that
                             re-exports one, each saying whether it was
                             handed a request, which
                             runtime/client-routes.test.ts builds in both
                             modes and serves under vite dev
  mdx-css/src/routes/        a page importing an .mdx and one reading another
                             through a glob, each .mdx importing CSS, which
                             runtime/mdx-css.test.ts builds with a stand-in
                             MDX compiler
  wait-until/src/routes/     a route.ts calling waitUntil() (with a promise
                             that settles or, asked with ?fail, rejects),
                             one calling it from a late pull of the stream
                             it answered with, and a page calling it as it
                             renders, which runtime/wait-until.test.ts
                             builds and calls with and without a host
  cached/src/                a page reading a cached function, a route.ts
                             forgetting its answer, and two whose cached
                             functions read a cookie and the locale, which
                             runtime/cached.test.ts builds and calls
  fonts/src/                 a src/fonts.ts cutting a package's font in two,
                             which plugin/fonts.test.ts builds and serves
                             under vite dev
  images/src/                a page and a client component importing one
                             image with ?img, which plugin/images.test.ts
                             builds and serves under vite dev
  service-worker/src/        a src/service-worker.ts importing a module, which
                             plugin/service-worker.page.test.ts builds, serves
                             under vite dev, and opens in each engine with
                             Trusted Types enforced
  on-error/src/              every place that throws as a request is answered (a
                             Server and a client component, a route.ts, a
                             guard, a Server Action, a waitUntil()), and an
                             on-error.server.ts keeping what it is told,
                             which runtime/on-error.test.ts builds and calls
  document-error/src/        a root layout whose header throws in the browser
                             under a document-error.tsx that imports CSS,
                             which runtime/document-error.page.test.ts opens in
                             each engine
  head-scripts/src/routes/   a layout writing an inline script in <head> and
                             importing CSS, which runtime/head-scripts.page.test.ts
                             opens in each engine with the CSS held back
  color-scheme/src/          a src/color-scheme.ts the framework places, under
                             a root layout that imports CSS and leaves <html>
                             as it wrote it, which runtime/color-scheme.page.test.ts
                             builds and serves under vite dev
  env/                       a src/env.ts of field.object declarations,
                             a .env, a layout reading env at its module's
                             top level and a page reading a public variable
                             from a Server and a client component, which
                             runtime/env-handler.test.ts builds in both modes
                             and serves under vite dev
  request-seed/src/          a client component printing the seed it renders
                             with, which runtime/request-seed.test.ts builds
                             in both modes and asks with a search and cookies
  locales-first/src/         an i18n.ts that counts its evaluations, and a
                             layout, a page and a client component that never
                             import it and record the count as they load,
                             which runtime/locales-first.test.ts builds and
                             calls
```

## Conventions

- `type`, not `interface`; comments explain why the straightforward version
  was not used.
- Tests state a guarantee in their name, English; comments and commits are
  Japanese except docs/, design/ and this file.
- The files a worker runs in the `unit` project share one process
  (`isolate: false`), so that Vite is loaded once. A test puts back what it
  changes on `process.env`, `globalThis` or a module in `afterEach` or
  `afterAll`. `page` and `browser` keep a process or a page per file.
