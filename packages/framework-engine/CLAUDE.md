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

- **The filesystem stays at the edge.** `parseRouteTree` is a pure function
  over a list of paths, so the grammar's rules are what get tested, never the
  disk. Anything that reads directories is a thin wrapper around it, and
  says what it could not read rather than reading it as nothing: a missing
  `src/routes/` is named (`scanRoutes`), and a route file that cannot be
  read or a `package.json` that is not JSON is thrown — taken for empty,
  each built a site with every URL a 404, or a `Register` silently short.
- **`routes/` has no private names.** Every directory is a URL segment, a
  `_`-prefixed one included, and every file is a route file or an error;
  components, data and helpers live outside `routes/`. Only `.`-prefixed
  names are skipped, because the system and editors leave them behind
  (`.DS_Store`, swap files) and a build must not fail over one.
- **Every problem is reported, not just the first.** Parsing collects
  `Problem[]` and returns them with a best-effort tree; the plugin decides how
  to present them. A build that fails should name everything wrong at once.
- **One structure, two consumers.** `buildTable` builds the route table
  generically over what a route file resolves to — identifiers when emitting
  source, real components when a test hands the result to the router's own
  `defineRoutes`. That is why the integration test can prove the emitted table
  matches correctly without evaluating generated text.
- **One generation, three callers.** `buildStart`, `watchChange` and the
  plugin's `api.generate()` (`EngineApi`) all run `generate()` from
  `generate/write.ts` with the options `configResolved` read. `buildStart`
  awaits the api itself, so a build and `@k8ordo/framework`'s
  `k8ordo generate`, which resolves the config and calls the api without
  building, write the same files and refuse a broken `routes/` with the
  same message, every problem in it.
- **The generated table is ordinary source.** It uses the router's public API
  and the route file types of `runtime/route-files.ts` — through
  `@k8ordo/framework/generated`, so the generated files never name the
  router — and would be identical to what someone wrote by hand from the
  same directories — reviewable in a diff, with no private hooks into the
  router. It writes no type of its own beyond `Loaded` and `Checked`, so a
  route file's type is declared once. `register.gen.ts` augments two
  interfaces on that entry: `RouterRegister`, the router's `Register`
  re-exported under that name, which the re-export carries through to the
  router's own declaration (`routes`, and `params`, what a link takes), and
  the framework's own `Register` (`search`, `pathsParams`, `boundParams`),
  which only the framework's types read. `fixtures/build.ts` aliases
  `@k8ordo/framework/generated` to `@k8ordo/router`, since this package
  cannot depend on the one that bundles it; the build reads only
  `defineRoutes` from it, the rest being types.
- **The locale set's `Register` is generated from `src/i18n.ts`.**
  `localeSetOf` (`generate/write.ts`) looks for it only in an application
  whose `package.json` lists `@k8ordo/i18n` and from whose root the package
  resolves: the manifest, because a package installed for another's sake
  can be hoisted into an application that never uses it — whose own
  `locales` would then make every locale `never`; the resolution, because the augmentation
  names the package and TypeScript refuses one it cannot find. When
  `src/i18n.ts` exports `locales`, read with `exportsOf` as a route file's
  exports are (nothing is imported; a type-only export and `export *` do
  not count; the file is parsed as `.ts`, not TSX), `register.gen.ts`
  imports `locales` type-only from it, extensionless like the table's
  imports, and augments `@k8ordo/i18n`'s `Register` with
  `locale: LocaleOf<typeof locales>`. When the file is there without that
  export, nothing is generated for i18n and `generate` returns a warning
  the plugin logs once, since every message would otherwise fail to
  compile with an error that names the missing `Register`, not the export. An application with no `src/i18n.ts` gets
  neither and writes the augmentation by hand, as one outside the framework
  does. `watchChange` regenerates on every change to `<root>/src/i18n.ts`
  (Vite already watches the root) and leaves the route table's modules
  alone then, since only the type-only `register.gen.ts` can change. A
  hand-written augmentation left in an application still compiles:
  TypeScript accepts a property declared twice with one type.
- **`[locale]` is declared by the locale set.** When `src/i18n.ts` exports
  `locales` (the same `localeSetOf`), `beliefs` (`generate/emit.ts`) puts
  `LOCALE_DECLARATION` among a `[locale]` directory's declarations, as if
  its layout exported `locales.params`, ahead of the layout's own; the
  table imports `locales` from the module (`i18n_locales`) and reads it as
  `i18n_locale_params`. So every page, not-found, shell and `paths.ts`
  below the directory reads it as a layout's declaration is read — the
  directory's own `paths.ts` excepted, since it is asked for the value —
  and `/fr/…` is a pathname the patterns below do not answer, with no
  route file writing it. Without the set `[locale]` is an ordinary
  parameter. `register.gen.ts` adds `boundParams: { locale }` to the
  framework's `Register` then, which `src/links.ts`' `href` (the framework's,
  `./links`) reads: the router's `bindParams` over `currentLocale()` from
  `@k8ordo/contracts`, so a link to a `/:locale/…` pattern takes no locale.
  `generate/emit.test.ts` holds the stacks and the register.
- **The environment is read against `src/env.ts`, once, where its values
  are known.** `src/env.ts` exports `server` and `client`,
  `field.object({ … })` declarations (`@k8ordo/field`) told apart
  by Vite's `envPrefix`. `runtime/env-schema.ts`'s `readEnv` refuses an
  export that is not one (`src/env.ts: it exports client, which is not
  a declaration — …`), then, before reading anything, every declared name of
  the other side, every `list` or `object` field (a variable holds one
  string), every `password` or `file` (a form's controls) and every field
  with `messages` (a refusal is worded for the log, in English), together
  under `src/env.ts: the <side> declaration
  declares what it cannot read:`. Then it reads the declaration with
  `readText` over a Proxy that hides the other side's names (Object's own
  members aside) and never lists the environment — Deno refuses a listing
  without full `--allow-env`; `readText` touches only the declared keys. Unset
  (and, but for text, empty) is absent: `default`, else refused by
  `required`, else the kind's empty value (`undefined` for most). Each
  issue is worded by `@k8ordo/field`'s `explain`, which never holds the
  value (`  DATABASE_URL: is missing`), under `src/env.ts: the environment does
  not satisfy the <side> declaration:`. A declaration only
  produces strings, finite numbers, booleans and `undefined`, so there is
  no check for an asynchronous reader, a non-object output, a message
  quoting the value, or a client value JSON cannot write. The public
  side is Vite's: the `config` hook (`plugin/env.ts`'s `publicEnv`)
  imports `src/env.ts` with Vite's `runnerImport` when it exports `client`,
  reads `loadEnv(mode, envDir, envPrefix)` through that declaration, and
  returns `define['import.meta.env.NAME']` for each name it declares (one
  read as `undefined` is defined as `undefined`) — Vite merges an
  application's define over its own env in dev and in a build, so the
  value replaces the string everywhere. The refusal is kept, not thrown (`clientProblem`):
  `buildStart` throws it in a build, `vite dev` logs it and answers every
  request with it, and `k8ordo generate`, which resolves the config and
  builds nothing, never says it. The server side is read in the RSC graph,
  as the handler loads: `entry.rsc.tsx` imports `envProblem` from
  `virtual:k8ordo/env` first among its imports, whose module imports
  `settleEnv` from `runtime/env-store.ts` by the runtime directory's path
  (the module `@k8ordo/framework/env`, `runtime/env.ts`, reads from) and
  `server` from `src/env.ts`, and settles them — so a module the table
  imports may read `env` at its top level. Its source is `process.env` in
  a server build; under `vite dev` and a static build, which run the
  handler in this process, it is `loadEnv(mode, envDir, '')` handed over
  through `envSourcesSlot` (`@k8ordo/contracts`) on `globalThis`, keyed
  by root (`publishEnvSource` in `configResolved`), never written into
  code, and `process.env` where that is absent (a static build's handler
  imported by a test). Outside `vite dev` a problem throws as the handler
  loads — a static build stops, `node dist/server.js` exits — and under it
  `settleEnv` hands the problem back and `respond` answers every request
  with a `500` saying it. `env` is a Proxy over what `settleEnv` kept: it
  throws before the handler read the environment, with no `server`
  declaration (`env: it holds nothing, since src/env.ts exports no server declaration
  — …`), and under `vite dev` while a problem stands, and refuses writes.
  `resolveId` refuses `@k8ordo/framework/env` in every environment but
  `rsc` — the browser's, and the SSR render of client components, which
  runs where the handler never read it — at once under `vite dev` and by
  name in one error at the engine's `buildApp` (`post`, ahead of the
  modes' own). The generator types both sides (`envModuleOf` reads the
  exports by syntax): `register.gen.ts` augments `@k8ordo/framework/env`'s
  `Register` with `env: Produced<typeof server>` (`Produced` reads the
  declaration's `'~types'`, so an export that is not `field.object` is a
  type error there, as is a field that is not a `Variable`: a kind one
  string spells, but `password`, and without the `messages` mark), and Vite's global `ImportMetaEnv` with what `client`
  reads and `ViteTypeOptions` with `strictImportMetaEnv`, whenever either
  is exported; a `src/env.ts` exporting neither is warned about (`… export
  the declarations as server and client`). `vite dev` restarts on any change to
  `src/env.ts`, as Vite does on a `.env` file, since the defines are
  config. `runtime/env-schema.test.ts` and `runtime/env.test.ts` hold the
  reading, `plugin/env.test.ts` the defines, and `runtime/env-handler.test.ts`
  builds `fixtures/env/` in both modes and serves it under `vite dev`.
- **Every environment loads `src/i18n.ts` before the application.** A
  locale set registers itself as it is evaluated, and `@k8ordo/i18n`'s
  `text()` needs one registered where it is called
  (`packages/i18n/CLAUDE.md`), so all three entries — `entry.browser.tsx`,
  `entry.rsc.tsx` and `entry.ssr.tsx` — import `virtual:k8ordo/locales`:
  the file when the root has one, an empty module when not. In the RSC
  entry it sits above `virtual:k8ordo/routes`, whose layouts are static
  imports and would otherwise run first. The RSC and SSR environments are
  separate module graphs, so each evaluates the file; both register on the
  same `globalThis`. A route file that never imports the set still finds it,
  on either side.
- **Declaration order is load-bearing.** `not-found.tsx` is emitted last in
  its branch because the router matches in declaration order; every route the
  app actually declared has to out-rank the catch-all. Literal directories are
  emitted before parameters, and a parameter before a rest parameter, for the
  same reason — a directory tree has no
  order of its own, and the alphabet would put `[slug]` before `about`.
- **A `[...name]` directory is a rest parameter, and the last directory of
  its path.** `kind: 'rest'`, key `/:name+` — the router's one-or-more — so
  it answers one segment or more below its parent and never the parent's own
  URL. Not "catch-all" in the code or the docs: that word is taken by a
  not-found's `/*`. The grammar refuses a directory below one (a route group
  included), a second one under the same parent, a name an ancestor took, and
  the files that would mean nothing there: `not-found.tsx` (nothing is below
  it), and `fallback.tsx` and `paths.ts` (a build into files writes none of
  it). There is no optional form: `[[...name]]` is a malformed `[name]`.
  `rank` orders it after a `[name]` beside it and before a not-found, since
  it also takes the one segment `[name]` takes. The handler needs nothing of
  its own: the router hands the param over as its segments, each decoded, and
  `Match['params']` is the type everything between the match and the route
  file carries (the declarations, a guard, a shell's known params) — a
  `params` reads the array with `field.list(…)`, one refused segment
  refusing the pattern, and may replace it. A `redirect.ts`
  target moves one with the same spelling, `:name+`, every segment as the URL
  spelled it; `:name` there has no value. Mode-free here: what refuses it
  under `'static'` is `@k8ordo/framework`, through `restDirOf`.
  `grammar/tree.test.ts` holds the grammar, `generate/emit.integration.test.ts`
  the order, and `runtime/rest.test.ts` the built handler.
- **Shadowing is checked only on a grammatical tree.** `unreachableRoutes`
  builds URLPatterns from directory names, and a name the grammar rejected is
  not a pattern — running it on a broken tree throws instead of reporting. So
  a build with grammar problems names all of those at once, and shadowing on
  the next run.
- **The host is named once.** `FRAMEWORK` (`src/host.ts`) is the package
  the application installed — the only name resolvable from the project root
  once the engine is bundled — so the generated files' banner and
  `.gitignore`, the optimizer's `include` entries, and any message that tells
  a person what to install say `@k8ordo/framework`, never this package.
  `EngineHost.mode` (`'static' | 'server'`) is what differs between the two
  modes, and reaches the runtime as `import.meta.env.K8ORDO_MODE`.
  `EngineOptions.headers` reaches it the same way, as
  `import.meta.env.K8ORDO_HEADERS`: the handler's entry exports it as
  `headers`, for whatever serves the build's files, and under `'server'`
  adds each to an answer that has no header of that name (`withDeclared`).
- **React's plugin comes with the engine, and only `reactCompiler` reaches
  it.** `engine()` returns `@vitejs/plugin-react` beside the RSC plugin, so
  an application never adds one and Fast Refresh is wired either way.
  `EngineOptions.reactCompiler` turns on the plugin's `compiler` (React
  Compiler in Rust, `oxc-transform-react`), and none of the plugin's own
  options pass through: they are `@experimental`, typed `any` unless
  `oxc-transform-react` is installed, and would bring Vite's types into the
  `./server` declarations, which share `EngineOptions`'s chunk (`host.ts`).
  The plugin compiles only the environments whose consumer is the client,
  so Server Components and the HTML render of client components stay as
  written; `@k8ordo/framework`'s `refusals.test.ts` reads that from a
  build's source maps. `oxc-transform-react` is `@k8ordo/framework`'s
  optional peer, not this package's.
- **An `.mdx` module gets the RSC plugin's CSS wrapper too.** The RSC
  plugin wraps the exported components of a module that imports CSS so the
  page links it, and only for a file named `.js`, `.jsx`, `.ts` or `.tsx`;
  the test is in the plugin, with no option to widen it. An `.mdx` an
  application's plugin compiled is passed over, and its CSS reached a page
  only where every import of it carried `?vite-rsc-css-export=default`.
  `plugin/mdx-css.ts` runs the plugin's own `transformRscCssExport`
  (`@vitejs/plugin-rsc/plugin`) on a compiled `.md`/`.mdx` that imports CSS
  statically, under the plugin's own rule for which exports to wrap, and
  leaves an id carrying the query to the plugin. It sits before `rsc()` in
  the array: the wrapper calls `import.meta.viteRsc.loadCss()`, which a
  later transform of the plugin replaces. `runtime/mdx-css.test.ts` builds
  `fixtures/mdx-css/` with a stand-in compiler emitting what an MDX compiler
  does (a default `function MDXContent`, the file's imports kept).
- **An application is built for the browsers that ship what Baseline has
  newly available, unless it names its own.** Vite's default is the widely
  available set it fixed at a release (Chrome 111, Safari 16.4), for which
  Lightning CSS rewrites `light-dark()` into variables resolved where a
  token is declared — a `data-color-scheme` below the root no longer
  changes what it holds — and `:dir(rtl)` into `:lang()` selectors, which
  no longer follow `dir`. `newlyAvailableTargets` (`@k8ordo/contracts`, which
  `@k8ordo/ui/css-target` reads too) asks
  `baseline-browser-mapping` for the versions as browserslist's `baseline
  newly available` does (widely available 30 months from now), and the
  plugin sets them only where the
  application set nothing, since a `config` hook's return overrides what
  the application wrote: the top-level `build.cssTarget` (when neither
  `build.target` nor `build.cssTarget` is set), `css.lightningcss.targets`,
  and the client environment's `build.target`. The CSS target is top-level
  because the RSC plugin sets `builder.sharedConfigBuild`, under which every
  environment's CSS is minified with the top-level config;
  `css.lightningcss.targets` is the other pass, the transform, when
  `css.transformer` is `'lightningcss'`. `rsc` and `ssr` keep Vite's own
  target: a server reads that code, and the browsers' versions would leave
  syntax it cannot parse. `core.test.ts` resolves configs that set each of
  them; `plugin/css-targets.test.ts` builds `fixtures/css-targets/` under
  `transformer: 'lightningcss'` and reads `light-dark()` and `:dir()` back
  as written.
- **The browser holds no route table.** `runtime/app-router.tsx` claims every
  same-origin URL and learns from the answer; anything that is not a payload
  (`runtime/is-payload.ts`) becomes a document load (`loadDocument()`, which
  the router hands to the browser before the URL commits), which is also the
  recovery path when a render fails. The client router's "unmatched pathnames
  are not intercepted" does not apply here.
- **A redirect answers a payload request as a payload.** `fetch` follows a
  `3xx` to an answer that is not a payload, and the navigation would become a
  document load after the URL had moved. So `redirect.ts` and a guard's
  `redirect()` answer a payload request with `200` and a payload carrying
  only `redirect` (the field a Server Action's answer already has), the
  cookies and headers beside it kept, and `load` answers
  `redirectTo(payload.redirect)`, which the router follows before the URL
  commits. A static build writes that payload beside the redirect's page.
- **A page has one URL.** The table matches `/about/` as `/about`, so the
  handler redirects a read of the first to the second (`308`, the search
  kept), as `href` spells it. It does so before the guards and whether or not
  a route matched, since a static host redirects before it knows; a
  `redirect.ts` still answers first, sparing a hop. A pathname with an empty
  segment, a backslash or a control character is not redirected: a browser
  reads `//evil.test` in a `Location` as another site.
- **A server edit under `vite dev` reloads the payload, not the document.**
  The RSC plugin tells the browser `rsc:update` and leaves the rest to the
  framework: `app-router.tsx` loads the current URL's payload again, drops
  what it prefetched, and renders the new tree in a transition, so client
  state survives the way Fast Refresh keeps it. `import.meta.hot` is spelled
  out at every use there — Vite gives a module its HMR context only where the
  source says it, and a destructured `hot` (what a lint autofix suggests)
  silently turns the listener off. `examples/static-basic`'s `dev.test.ts`
  edits a page under a running dev server to hold this. The route table is
  regenerated in `watchChange`, which Vite awaits before moving a change
  through the module graph, and hard-invalidated after: the update only
  soft-invalidates it, and the old table would import a deleted page.
- **A page rendered per request is used once, briefly, and never across an
  action; a page written into a file is kept.** `app-router.tsx` listens on
  the document (capture phase) for `pointerover`, `focusin` and
  `pointerdown` on a link `prefetchTargetOf` accepts — same origin and under
  the base, no `download`, no other `target`, not the page on screen, no
  `data-k8ordo-prefetch="false"` on it or the nearest element carrying the
  attribute — and reads that page's payload the way a navigation would
  (`fetchPage`, which waits for the client components it names, so those
  are loaded too). Every load goes through `createPageCache`, in one of two
  kinds chosen by `payloadsAreFiles()` (`K8ORDO_MODE === 'static'` and not
  `DEV`; read at each use, since a test switches it). **Renders** (server
  mode, and `vite dev` in either): a prefetch is handed to the next
  navigation of that page within `PREFETCH_LIFETIME` (30 s from the start)
  and forgotten, a navigation's own load is not held, and a Server Action's
  answer forgets everything. Keep it single-use: a page taken twice would
  show a server-mode page as it was when first hovered. **Files** (a static
  build): every load is held — a prefetch's, a navigation's own, and the
  document's page (`keep`, from what `AppRouter` arrived with) — with no
  lifetime, and handed to every navigation, going back and forward
  included, up to `KEPT_PAGES` (50), the least recently used given up first
  (never one a navigation waits for). In both, a failed load is forgotten at
  once; a load forgotten while still on its way and with nobody waiting is
  aborted; and a navigation that took a load on its way aborts it with its
  signal unless another navigation still waits for it, which is what keeps
  the router's "a superseded navigation's fetch is cancelled" true for a
  prefetched page. Among files a settled load is never aborted — its tree
  may be on screen. Under files and a coarse primary pointer
  (`(pointer: coarse)`, followed through `change`), `prefetchInView` also
  prefetches the links on screen: an `IntersectionObserver` over every
  `a[href]` (a `MutationObserver` observes the ones React adds and
  unobserves the ones it removes, which an observer would otherwise keep
  alive), one at a time in the order they came into view, a link that left
  before its turn passed over, at `priority: 'low'` (intents fetch at
  `'auto'`). A link waits its turn only once it has stayed on screen
  `IN_VIEW_DWELL` (1 s: a link scrolled past, or one just come into view,
  is rarely the one tapped next), and nothing is fetched before the
  document's `load` event — a page hydrated earlier would share the
  connection with its own fonts and images — nor, under files, before
  `readClientFiles` has read the list (`AppRouter`'s callback awaits it),
  which would leave a page's files waiting for its payload to name them.
  One at a time, so a tap shares the connection with one prefetch at most,
  and with none once the router names the page change: `AppRouter` hands
  `usePendingPathname()` to `InView.pending`, and while it names a pathname
  nothing more starts and a prefetch on its way to another pathname is
  called off — its signal makes `PageCache.prefetch` forget the load that
  call started, unless a navigation already waits for it — and its link
  is put first in line for when the page is on screen. No
  `requestIdleCallback` (not in Safari), no Speculation Rules (Chromium
  only), no Network Information (not Baseline), and no viewport prefetch
  under renders, where each link would be a server render.
  `prefetch.test.ts` holds both kinds and the called-off prefetch;
  `prefetch.browser.test.tsx` the watching, on fake `setTimeout` for the
  dwell; `app-router.browser.test.tsx` the wiring in either mode.
- **A static build's client files are linked as the payload is asked for.**
  The static build writes `CLIENT_FILES_PATH` (`/client-files.json`, under
  the base; `ClientFiles` in `payload.ts`) from the `CLIENT_DEPS_HEADER` and
  `SERVER_STYLESHEETS_HEADER` of every HTML it wrote
  (`packages/framework/CLAUDE.md`). Under files
  `AppRouter` reads it once (`readClientFiles`, `priority: 'low'`; a list
  that cannot be read leaves nothing behind), and `fetchPage` links the
  page's files before its request leaves (`preloadClientFiles`, looked up
  by the payload's path without its search): a script as
  `<link rel="modulepreload">`, a stylesheet as `<link rel="preload"
  as="style">` through react-dom's `preload`, each once per document and
  none the document links already
  (a stylesheet it applied, preloaded again, is a fetch nobody uses), with
  `crossOrigin=''` as Vite's preload helper asks, so its later request is
  served from the preload, and at the payload's priority (`fetchPriority`):
  left to the default, a prefetch's scripts go at High and its stylesheets
  at VeryHigh, beside the navigation they were meant to speed up (with
  `low`, Chromium fetches the scripts at Low and takes a stylesheet down
  one step only, to High). A
  prefetch's client stylesheets are used as it loads the page's client
  components. A Server Component's stylesheet is listed too: unlisted,
  React preloads it from the payload's hints as the payload is read (the
  Flight server emits one for every `<link rel="stylesheet">` it renders),
  at the default priority, a round trip after the request — and a page
  change commits only once its stylesheets with a precedence have loaded,
  so a navigation nothing was prefetched for waited on that round trip.
  React's `preload` and nothing else: React takes a
  `<link rel="preload" as="style">` it did not insert itself for one
  already loaded (`preloadStylesheet` in react-dom 19.3), and commits the
  page without waiting, its stylesheet still on its way; its own it marks
  pending until `load`, and waits on. Its key is the `href`, so the hint
  for one the list linked adds nothing. Those of a page fetched ahead stay
  unused until it is visited, which Chromium warns about once per file.
  `<link rel="prefetch">` would not warn, and is not in Safari.
  A stylesheet is preloaded, not applied: the list may come from a newer
  deploy than the document, and its CSS would restyle the page on screen.
  The client component's own import applies a client one, and React a
  Server Component's as the page commits, as without the list.
  `client-files.browser.test.tsx` holds the reading and linking, and
  `examples/static-basic`'s `build.test.ts` that the built site links a
  page's files while its payload is held back, and shows a page only once
  its Server Component's stylesheet, held back, has loaded.
- **Under a server, a page's request seeds its states' first render.**
  `@k8ordo/state` renders its defaults on the server and in the hydration
  that follows unless something hands it the request, and the framework
  does that for the application: under `mode: 'server'` the handler puts
  `Payload.seed` on every payload — the request's search, and of its
  cookies (the jar as the guards and the action left it, as the page's
  render reads it) only the ones a cookie state writes (`stateCookies`) —
  and `AppRouter` provides the hydration payload's under
  `RequestSeedContext`, both `@k8ordo/contracts`', since this package cannot
  import the optional peer. Every other cookie stays out: a seed is written
  into the HTML and the payload, and a session cookie there is one any
  script reads. Under `mode: 'static'` there is no request and no seed, so a
  file shows the defaults. `runtime/request-seed.test.ts` builds
  `fixtures/request-seed/` in both modes.
- **A tree carries the pathname it is the page of.** `Applied` holds it
  beside the tree (normalized, in the URL's terms; `null` in the HTML
  render), and `AppRouter` hands the deferred one to the router's
  `HostProvider` (`@k8ordo/router/host`, which places every context a host
  provides) as `treePathname`, the contracts' `TreePathname`, for a page
  state to read the values of its own page while the URL already names the
  next. Every road that applies a
  tree sets it: a navigation with the URL it loaded, a Server Action's
  answer with the URL it was posted to (`answerAction`'s `url`), `vite
  dev`'s reload with the URL it fetched, and a shell's not-found with the
  shell's. Not
  `Payload.pathname`, which is in the table's terms and, for a shell, the
  shell's. `app-router.browser.test.tsx` holds the navigation and the
  action.
- **A Server Action's answer is not applied once a navigation has been.**
  The answer is the page the action was posted from, re-rendered, and it
  waits for its client components and what the page awaits outside a
  `<Suspense>`; applied after a navigation it would put the page left
  behind under the URL gone to. `answerAction` compares how many trees
  navigations (and `vite dev`'s reload) have applied with the count taken
  as the action was sent, and only hands back the value when they differ.
  Answers do not count, so actions called in a row apply in turn.
  `runtime/streaming.page.test.ts` holds both.
- **A tree once applied keeps its request.** A payload is applied before a
  page under a `<Suspense>` (its `loading.tsx`) has sent what it awaits, and
  that arrives later, inside a tree already applied — kept off the screen
  while the boundary is already showing a page. Cancelled then, the request
  throws its abort inside that page, where `Recover` takes it for a failure
  and loads the document. So the signal a payload was fetched under — a
  navigation's, or a prefetch's — cancels it only until its tree is applied
  (`hold` unties it), and `AppRouter` cancels it once the tree is neither the
  one asked for nor the one on screen — except among files, where nothing
  cancels it after that: the page stays in the cache, and cut short it would
  come back broken. The router's "a superseded navigation's fetch is
  cancelled" still holds, one render later.
  `runtime/streaming.page.test.ts` overtakes such a navigation with a click, and
  overtakes one into a page awaiting its data outside any `<Suspense>`, which
  is not applied before it arrives, with a click, with Back and with a
  search.
- **A tree is rendered once the client components it names have loaded.**
  The Flight client hands a client component over as a lazy element type
  and starts importing it as the payload is read; a render that meets one
  still loading suspends there, and the nearest `<Suspense>` shows its
  fallback — over the server's HTML on a first render, as soon as a
  context above a dehydrated boundary changes, and as a new page's
  `<Suspense>` in a navigation. `whenClientReady` (`runtime/client-ready.ts`) walks a
  payload's trees — element types and props, arrays, plain objects, rows on
  their way — and settles once every lazy type has loaded and every row
  has arrived, except, for `rows: 'leave'`, a row still on its way inside a
  `<Suspense>`, whose fallback stands in for it as a transition leaves it.
  The first document waits for everything (`'wait'`); `fetchPage`
  (navigations, prefetches, `vite dev`'s reload) and `answerAction` wait with
  `'leave'` before the tree is applied. It reads React's shared shapes only
  (an element's `$$typeof`, `type` and `props`, a lazy's `$$typeof`,
  `_payload` and `_init`, which throws a thenable while it waits): a React
  that changed them would end the wait at once and bring the flicker back,
  which `runtime/chunks.page.test.ts` sees in every engine.
- **The client build puts what every page loads in two chunks.** The
  client environment's `codeSplitting` has two groups: `index`, what the
  entry loads statically (Rolldown's `$initial` tag, priority 2), which keeps
  the entry chunk's name; and `frame`, the RSC plugin's client-reference
  group modules of the RSC entry's own chunk (priority 1) — the client
  components of every layout, error and loading file, which the table
  imports, and the framework's boundaries. Every page loads both, so a
  module either shares with a page is put there rather than split into a
  file every page then loads as well (Rolldown splits a module reached from
  two different sets of entries into a chunk of its own). The frame group
  names only the group modules and lets Rolldown add what they import as it
  does once the tree is shaken: a closure walked over `importedIds` goes
  through a module that only lists exports and pulls in what pages alone
  use. Which group modules are the frame's is read in the client build's
  `buildEnd` (`frameGroupsOf`), off the RSC plugin's manager (experimental,
  as `server-actions.ts` says): the RSC bundle's entry chunk's module ids,
  and each reference's `groupChunkId`, which the client build sets as it
  loads the reference groups, before it splits anything. Vite merges an
  application's `codeSplitting` with this one, so an application's group
  wins only with a priority above 2, its `manualChunks` is ignored, and
  `false` is overridden — `references/framework.md` says so.
  `runtime/chunks.page.test.ts` holds that a module the frame shares with a page
  lands in the frame's file, and that a page's part of a module listing
  exports for both stays in the page's file; `examples/static-basic`'s
  `build.test.ts` that the entry imports no file of its own; and
  `runtime/ssr-deps.page.test.ts` splits React off at priority 3.
- **The browser entry has no top-level await.** A chunk of client components
  imports what it shares with the entry from the entry's chunk, and so waits
  for the entry to finish evaluating; an entry awaiting those components in
  its evaluation would never finish. `entry.browser.tsx` does its waiting in
  `start()`, called and not awaited.
- **The `rsc` and `ssr` entries are `.js` ES modules in either mode.** They
  are pinned to `[name].js`, and `buildApp` writes `package.json`
  (`type: module`) in the directory the two outputs share, refusing one
  that holds the application, for the names the framework imports them by
  whatever the application's `type`; why, and what tests it, is in
  `packages/framework/CLAUDE.md`.
- **Everything inside is in the table's terms; Vite's `base` is at the
  edges.** The handler takes the base off the request (`withoutBase` from
  `@k8ordo/contracts`; a URL outside it is a plain `404`) before anything else reads
  the pathname, so payload paths, redirects, the match and `pathname` never
  see it; a `redirect.ts` target gets it back in front (`locationOf`), while
  `redirect(to)` from a guard, a route.ts or a Server Action is a URL and is
  sent as given. The client
  claims only same-origin URLs under the base, and `renderedHere`
  (`runtime/mount.tsx`) compares the payload's `pathname` with `location`
  minus the base. `entry.rsc` exports
  `base` (`import.meta.env.BASE_URL` as built) for `serve`, and the plugin
  refuses a base that is not a path from the root (`'./'`, another origin),
  under which no URL says which page it is.
- **Hydration reads the payload the HTML was rendered from.**
  `runtime/entry.ssr.tsx` injects the RSC stream into the HTML and
  `runtime/entry.browser.tsx` reads it back; nothing refetches on load, which
  is what lets a prerendered `404.html` come alive.
- **A file carries its payload in one script.** `rsc-html-stream` writes a
  script per chunk of the payload, and a file's policy names each inline
  script by its hash, which no compression shrinks: the largest page of
  `apps/docs` had 296 of them. Under `'static'` the payload has been read to
  its end before the HTML render starts, so there is nothing to gain by
  writing it in parts, and `renderHtml` hands it over through
  `joinedTextStream` (`runtime/joined-text.ts`), which joins every run of
  chunks that are text. A chunk that is not (Flight writes a typed array as
  its own bytes) stays a script of its own: the library writes such a chunk
  whole as base64, so the text joined to it would swell with it, and spreads
  it into one argument per byte, which throws past about 120 KB. The library
  also holds a character cut at the end of a chunk back for the next one,
  and loses it when that one is not text, so its bytes go ahead of the chunk
  that is not. A server writes every chunk as it renders.
  `runtime/joined-text.test.ts` holds that nothing is lost wherever a payload
  is cut, `runtime/file-payload.test.ts` that a built page has one script and
  that one with bytes in its payload reads back whole, and
  `runtime/streaming.page.test.ts` that a server sends the payload ahead of what
  the page still waits for.
- **Both entries render the same root.** `useId` derives an id from where
  its component sits among its siblings all the way up, and hydration keeps
  the HTML's attributes, so a sibling of the application only one entry
  renders gives every id below it one value in the HTML and another in the
  browser: a reference by id the browser makes (an `anchor-name` set from
  a ref, a lookup by `getElementById`) then misses the element. So
  everything at the root besides the application is in `DocumentRoot`
  (`runtime/document-root.tsx`), which both entries render around it: the
  SSR entry's `Root` and the browser's `AppRouter` are its only child, and
  `PageShownContext`, which only the SSR entry provides, is a context, which
  `useId` does not count. The browser renders its `<style>` too, with no
  nonce: React finds the HTML's by its `href` and keeps it.
  `runtime/hydrate-id.page.test.ts` compares the ids of a layout's and a page's
  client component in the HTML and once hydrated, from a static build, a
  server build and `vite dev`.
- **The SSR graph holds no browser Flight client.** `@vitejs/plugin-rsc/browser`
  installs its own loader for client references the moment it is imported,
  and the SSR one it replaces is what puts a client component's stylesheet
  (`preinit`) and script (`modulepreload`) into the HTML. `app-router.tsx` is
  rendered by the SSR entry too, so it imports nothing from there: the
  browser entry imports `runtime/browser-payloads.ts`, which hands it how a
  payload is read (`setPayloadReader`) and registers the Server Action
  callback that ends in `answerAction`. Whether the browser's loader won
  depended on the order the bundle evaluated the two; an application whose
  SSR entry evaluated `app-router.tsx` last shipped HTML with no client
  stylesheet at all. `runtime/client-css.test.ts` builds such an application.
- **The HTML render reads the payload, and walks it before rendering.**
  `renderHtml` starts `createFromReadableStream` in the component it renders
  (`Root`), never before `renderToReadableStream`, and renders `AppRouter`
  once `whenClientReady` has walked the trees it read. A client reference's
  `preinit` (its CSS, a stylesheet with a precedence) and `modulepreload`
  (its JS) reach the HTML only from inside React's SSR request: synchronously
  as it renders, or through the `AsyncLocalStorage` it runs its work in (the
  RSC plugin sets `globalThis.AsyncLocalStorage` in the `ssr` environment,
  which the edge build of `react-dom/server` reads as it loads). The plugin
  calls the two when a reference's module first loads in the process (in a
  build only) and when the Flight client reads one of its exports once it
  has loaded. Read before the render, a reference whose module loaded as the
  payload was read — the first page in the process to name it, a not-found
  or a module a Server Component imported alike — left no `<link>`. Read
  inside it but not walked, an element only passed in a prop and never
  rendered is read by nothing on any page after that first one, while the
  browser's first render waits for its script all the same. Static mode
  walks with `rows: 'wait'`, every row before the tree renders, and does not
  leave the links to the walk: the RSC render hands the RSC plugin's
  `onClientReference` (`renderToReadableStream`'s third argument, which its
  README marks experimental) a callback that keeps, per reference (its id
  and export name), the export's name and the manifest's `deps`; the handler
  reads the payload to its end — a not-found's too, whose rows the HTML
  render would not wait for — before the HTML render starts, and hands it
  what was kept; and `Root` asks React for each one's files before it reads
  the payload (`linkClientDeps`), as the plugin asks: the client entry's
  scripts at the default priority — which ones, only the plugin's manifest
  module says, read under the type the plugin exports for it — the rest
  low, the stylesheets under its precedence. React writes a file as first
  asked for, so the head is the same whichever modules had loaded. The
  walk does not open a Map, a Set, a promise, an iterator, an async
  iterable or a stream a prop holds. An iterator, sync or async, is handed
  over to run once and a stream to one reader, so walking either would
  spend it before the component sees it; a Map, a Set, a promise and an
  async iterable could be walked, and are not. So a server, which links
  only what the walk and the render read, links an element only such a
  container holds where its module first loads in the process. A server
  walks with `'follow'`: it waits only for the client components named in
  what has arrived, and walks a row still on its way once it arrives, in a
  continuation that inherits the request and runs before React renders
  what waited for the row, so its links come first — a stylesheet as a
  preload, React adding none once the shell is out. Waiting for such a row
  held the shell back: the walk sees the payload, not what renders it, so a
  `<Suspense>` a client component renders (a page's own, or the one an
  `error.tsx` puts above it) and an element only passed in a prop look like
  rows outside every boundary. A row that arrives once React has finished
  leaves no link; the browser loads it from the payload. Awaiting the walk
  (`use(ready)`) matters under `vite dev`, where a reference's links come
  only from a read after its module has loaded, which the walk makes once
  its wait ends. Ahead of `Root`, `DocumentRoot` writes one `<style>` of
  its own, empty (`STYLESHEET_ORDER_HREF`), under the precedence the RSC
  plugin links a Server Component's stylesheets with
  (`SERVER_STYLESHEETS`), and that is what keeps every Server Component's
  stylesheet — the root layout's first — before every client component's,
  however the page was reached. React orders the precedences in `<head>` as
  each is first asked for, and a static render asks for every client
  reference's before it reads the payload, so without it a file's head
  would have the client components' first; everywhere else they come last — a client navigation
  (a prefetch included) appends what it loads to the head while React puts
  a Server Component's new stylesheet after the last of its precedence, a
  server's streamed part and `vite dev` add theirs at the end. Under a
  server React signs the style with the answer's nonce
  (`nonce: { script, style }`); under static mode it carries none, because
  React then writes no `<style precedence>` that lacks the nonce, and an
  application cannot sign one in a file — the framework's build names it by
  hash instead (`packages/framework/CLAUDE.md`). No order is kept among
  the client references' own: a static head has them in the order the RSC
  render named them, which a Server Component waiting for data can change
  from one build to the next, a server in the order it read them, and a
  navigation in the order it loads them; an override between two goes by
  specificity. Nor is a stylesheet ever taken out: once loaded, by a page
  or a prefetch, it applies to every page after it in the tab.
  `formState` is read apart: React takes it as the render starts, and the
  RSC environment's value holds client components as references the SSR
  cannot render, so when the payload carries one (`carriesFormState`, a
  form posted without JavaScript) another branch of the stream is read for
  it first. `runtime/ssr-deps.page.test.ts` builds pages naming client
  components each of those ways — and, in static mode, in each of those
  containers, and in a not-found's promise that settles late — with React
  in a chunk of its own, so the client entry loads more than itself, and
  renders each twice, cold and loaded — in production, since a test build
  tags every reference per render and loads it afresh, which hides the
  loss — holding the static heads of the last two the same both times, a
  static head's links the same as a server's (each file named without its
  hash, since the client entry reads the mode), where the plugin alone asks,
  on the pages a render reads whole, and a server's links of the contained
  ones only where they first load, and, on a page with both, the page's own
  stylesheets before its client components' in either mode, the ordering
  `<style>` unsigned in a file and signed by a server; and it serves them
  under `vite dev`
  with one component's transform slowed, which fails without `use(ready)`;
  `runtime/streaming.page.test.ts` holds that a server sends the shell before
  what a page waits for under a client component's `<Suspense>`, under an
  `error.tsx`, and in a prop never rendered; `runtime/form-state.test.ts`
  posts a form whose action returns a client component.
- **A script in `<head>` comes before the stylesheets.** React writes what
  it hoists into `<head>` — the stylesheets with a precedence, the
  framework's ordering `<style>` among them — ahead of the head's own
  children, so an inline script the root layout put there comes after
  them. A script after a stylesheet waits for it to load, and the browser
  may paint in between: on k8o.me a colour-scheme script so placed let 12
  of 32 dark loads paint light first. `renderHtml` pipes React's stream
  through `scriptsBeforeStylesheetsStream` (`runtime/head-scripts.ts`),
  which holds the bytes until `</head>` has arrived, moves each inline
  classic script of the head (no `src`, no `type`) ahead of the first
  `<link rel="stylesheet">` or `<style>` there, in order, and passes the
  rest on as it comes; a document that does not open with a `<head>` is
  passed on from its first bytes. It reads the head as HTML is parsed —
  what a `<script>`, `<style>`, `<noscript>`, `<template>`, `<title>` or
  `<textarea>` holds is text, never an element of the head — so a
  `</head>` in a script's text is not the end, and a stylesheet inside a
  `<noscript>` is not one. Hydration finds a moved script, since React
  hydrates `<head>` skipping what it does not expect; under static mode
  the policy's `<meta>`, which `@k8ordo/framework` puts right after
  `<head>` later, still comes first. `runtime/head-scripts.page.test.ts` holds
  the reading on strings and split streams, and builds
  `fixtures/head-scripts/`, whose layout's script runs in every engine
  while the stylesheet is held back, and hydrates with nothing reported.
- **The framework places a concern's script and provider.**
  `virtual:k8ordo/document` (`plugin/document.ts`) is generated per
  environment from `documentConcernsOf`: `@k8ordo/color-scheme` when the
  application lists it, resolves it and `src/color-scheme.ts` exports
  `colorScheme` (read by syntax; one that does not is warned about once),
  and `@k8ordo/ui` when it lists and resolves that. Both are the
  framework's optional peers: only this generated source names them, never
  the engine's code. The HTML render and the browser get `headElements`
  (`ColorSchemeScript`) and `DocumentProviders` (`ColorSchemeProvider`
  around `ToastProvider`), which `DocumentRoot` puts around the
  application in both, so ids stay the same; the RSC environment gets only
  `rewritesHtml`, importing no client component. A root layout writes its
  own `<head>`, which leaves no place in the tree for an element of the
  framework's: `renderHtml` renders `headElements` with the answer's nonce
  to markup (`renderToStaticMarkup`) between two comments
  (`markedHead`), and `scriptsBeforeStylesheetsStream` puts that ahead of
  every stylesheet and every inline script of the head — after
  `<meta charSet>`, and under static mode after the policy's `<meta>`,
  which then names it by hash as it does the framework's other scripts. A
  document whose layout wrote no `<head>` gets one of the framework's,
  right after `<html>` or, with no `<html>` either, ahead of the first
  element, where the parser still reads it as the document's: placed nowhere,
  the script would be dropped unseen. The
  browser entry takes the marked scripts and the marks out before hydrating
  (`removeMarkedHead`): React hydrates `<head>` by claiming the first
  `<script>` it meets for each of the layout's, so one left ahead of them
  would be claimed in its place. What a script appended to `<head>` as it
  ran — the theme-color `<meta>` — sits between the marks, since the parser
  has not read the closing one yet, and stays. The script changes `<html>`, so under
  `rewritesHtml` `renderMatch` and `renderNotFound` call the outermost
  route file (`withRewrittenHtml`, a client reference aside) and give the
  `<html>` it renders `suppressHydrationWarning`, looked for through
  fragments and the components it renders that `<html>` with: the RSC
  plugin wraps the export of a module that imports CSS in a component
  that returns a fragment of the stylesheets and the export, so a root
  layout that imports CSS returns no `<html>` itself. `vite dev` restarts
  when `src/color-scheme.ts` appears or goes. `plugin/document.test.ts`,
  `runtime/head-scripts.page.test.ts`, `runtime/document-head.browser.test.tsx`
  and `runtime/render.test.ts` hold the parts; `runtime/color-scheme.page.test.ts`
  hydrates, in every engine, a page pinned dark by its definition whose
  root layout imports CSS with nothing reported and its theme-color
  `<meta>` kept, from a build and under `vite dev`;
  `examples/static-basic` and `examples/server-basic` the placed script
  under each mode.
- **A static page's HTML says which client modules its payload named, and
  which stylesheets its Server Components link.** What the RSC render kept
  for the HTML render to link (above), the HTML answer says in
  `CLIENT_DEPS_HEADER`, and the framework's build lists it in
  `CLIENT_FILES_PATH` (above): one entry per module, its `deps` as the
  manifest has them. A Server Component's stylesheet is the RSC plugin's
  `<link rel="stylesheet" precedence="vite-rsc/importer-resources">`
  (`SERVER_STYLESHEETS`), an element of the payload with nothing on the
  RSC side to report it, so the HTML render's walk does (`whenClientReady`'s
  `element`, handed every element it walks; `renderHtml`'s `linked`, given
  under static mode only, where the walk waits for every row), and the
  answer says them in `SERVER_STYLESHEETS_HEADER`. The last render's only —
  a page that said `notFound()` is rendered again — and only on HTML: a
  payload and a server say nothing. Both are made once the body is read:
  the HTML carries the payload whole, so every reference has been named and
  every element walked by then. Each value is URI-encoded JSON: a header is
  bytes, and a chunk two client components share is named after a module
  whose name need not be ASCII.
  `runtime/ssr-deps.page.test.ts` holds that the header says, cold and loaded,
  one entry for each module the Flight rows written into the HTML name,
  with its files in the manifest — two default exports, a
  component passed as a value, ones in a prop's containers, and one in a
  row a not-found receives late, included — and that a server says
  nothing; `runtime/payload.test.ts` carries a name that is not ASCII
  through a header.
- **A document written into a file keeps the payload it was rendered
  from.** Under `'static'` `answerHtml` already reads the whole payload
  before the HTML render starts; it keeps those bytes by the `Response` it
  answers (a `WeakMap`), and `payloadOf(response)`, exported by `entry.rsc`,
  hands them to the build, which writes them as the page's `index.rsc`
  instead of asking the handler for the payload: one render per page, so a
  page's data is read once per build and its HTML and payload cannot be two
  renders that disagree. The key holds because nothing under `'static'` can
  add a header or a cookie for `answer()` to rebuild the `Response` around.
  `undefined` for a payload's own answer and under a running server.
  `runtime/file-payload.test.ts` holds who keeps one; that the bytes are
  what a request for the payload answers is `examples/static-basic`'s
  `build.test.ts` to hold, on a production build — a test build bundles
  React's development build, whose payload carries each render's times and
  stacks.
- **HTML rendered for another pathname is hydrated as rendered, then
  rendered where the browser is.** That is `404.html`, rendered once under
  the build's sentinel, and a fallback.tsx's shell, rendered for
  `/ja/posts/!fallback` and served at `/ja/posts/3`. A component that reads
  the URL as it renders (`@k8ordo/i18n`'s `text()`) cannot agree with such
  HTML at the visitor's URL, and a failed hydration regenerates the page,
  reported as an error, with the server's `<title>` left behind in
  `<head>`; rendering it afresh instead (`createRoot`) replaces every
  element, so a page under
  `require-trusted-types-for 'script'` is refused the inline scripts and
  `src`s React writes again. So `renderedHere` (`runtime/mount.tsx`)
  compares the payload's `pathname` with `location` (normalized as
  `usePathname` normalizes), and HTML rendered elsewhere is hydrated as if
  the browser were there: `usePathname` reads `HostProvider`'s `pathname` while
  hydrating, and a message, which is no hook, reads the pathname `hydrateAs`
  puts in `hydratingPathnameSlot` (`runtime/hydrating-pathname.ts`), which
  `browserPathname` reads; both are `@k8ordo/contracts`', which the engine
  and `@k8ordo/i18n` each bundle.
  Then the URL is handed back and the page rendered again in two
  transitions. React hydrates a Suspense boundary at its own pace, when the
  browser is idle, and says nowhere that it is done, so `AppRouter` first
  changes `Hydrating`, a context no component reads: a context changing
  above a boundary not yet hydrated makes React hydrate it before that
  transition commits, and the commit's layout effect hands the URL back —
  there and nowhere else. A navigation, a Server Action's answer and `vite
  dev`'s reload that arrive before that commit wait for it (`whenHydrated`)
  before applying their tree: applied earlier, the tree would render at the
  pathname the HTML was rendered for, and with the URL handed back earlier,
  a boundary whose hydration the applying update interrupted would be
  hydrated again at the URL, against HTML rendered for another.
  The second transition renders `reread`, the payload read again from a
  `tee()` of the HTML's stream: React does not render an element it was
  handed before again, so only a tree whose every element is new reaches
  every component below. It is applied only over the tree hydrated (or the
  not-found its shell swapped in): a navigation applied first keeps its
  page. `runtime/mount.browser.test.tsx` hydrates a 404 with nested
  boundaries and sees its nodes kept, no error, and the text and the router
  at the URL — and fails with the context change or that check taken out —
  and has a navigation and an action's answer arrive between two boundaries'
  hydration, which leaves the HTML hydrated as written and the new tree at
  the URL, and fails for the navigation without its wait (the answer's
  transition renders after the hydrating one in React 19.3's lane order
  either way); `examples/static-basic`'s `build.test.ts`
  opens a built `404.html`, a shell and pages behind a trailing slash and a
  redirect in every engine, with Trusted Types enforced.
- **A payload names the client it was rendered for.** `Payload.client` is
  the URL of the script the page's HTML loads (`getClientEntryUrl()`, which
  the RSC plugin exposes to the SSR environment only, so the RSC entry reads
  `clientEntry` from the SSR module for every payload, not only for HTML).
  The document runs the one its hydration payload names (`AppRouter`'s
  `arrived.client`), and `app-router.tsx` never renders a navigation
  payload or a Server Action's answer that names another: that comes from a
  deploy the tab predates, its tree may hold client references the running
  script has no entry for, and rendering them fails inside the page's
  `error.tsx`, where `Recover` never sees it. The document is loaded again
  instead. The URL rather than an id minted per build: its content hash
  leaves open tabs alone across a deploy that changed nothing in the browser,
  and the build output stays reproducible.
- **Hydration starts once the stream is on screen.** `entry.browser.tsx`
  waits for `whenRevealed()` (`runtime/revealed.ts`): no Suspense boundary
  still marked `$?` or `$~` in the document. A boundary hydration meets
  before React has moved it in is one React renders again on the client as
  soon as a context above it changes, and the server's copy of what it
  hoisted (a `<title>`) stays behind. The cost is the page responding later
  than its shell paints, and a background tab hydrating when it is shown.
  It then waits for the client components the page renders (see above).
- **A client component that would not load is answered with a document load.**
  HTML from before a deploy — a tab the browser restores, a page it goes back
  to — names scripts the host no longer has. `whenClientReady` resolves to
  whether every client component loaded, so `entry.browser.tsx` knows before
  it hydrates, while the page is still the server's HTML, and asks for the
  document again (`reloadOnce`, `runtime/reload-once.ts`). Left to the
  render, a page's component takes its surroundings with it, and the
  layout's, which are the frame chunk, the whole document: every boundary
  that would answer is in that chunk too. A module that throws as it is
  evaluated reads the same and is asked for again as well. Once per client
  script the HTML names, remembered in `sessionStorage`, so a file that stays
  gone ends in the render's error as before. A navigation's `fetchPage`
  rejects instead, which its `load` already answers with a document load.
- **A `params` export is found by parsing, read before render.**
  It is a `field.object({ … })` declaration, built with `@k8ordo/field`.
  `generate/write.ts` reads each page/layout and asks Vite's parser
  (`parseSync`, oxc) for the module's exports — an import would evaluate
  the page before anything is compiled, and a regex over the text mistook a
  code sample for the export and missed a destructured one; `emit.ts`
  imports a layout's beside the layout, checks each against
  `ParamsDeclarationFor<pattern>` (`Checked` in `ParamsChecks`, since a page's is
  a type off the module it reads), lists per page pattern the declarations
  along its stack in `paramDeclarations` — a function of the page's module, which
  reads the page's own off it — and types the page by them (`ParamDeclarations`).
  The handler's `find` walks `routes.matchAll`, every pattern that fits, and
  for each in turn reads the page (or `route.ts`) and reads the stack
  through `runtime/params.ts`'s `parseParams`: outer first, each
  declaration `readText` over the strings the pathname carried (never the
  previous one's value), what it read laid over them, so the later one's
  value stands for a param two declare. Any issue is a pattern that did not
  match, and the catch-all answers under 404; a rest param is read by a
  `field.list(…)`, and one refused segment refuses it. A route file exporting
  anything but a `~kind: 'object'` declaration throws `params: a route
  file exports <kind> as params, which takes field.object({ … }) from
  '@k8ordo/field'`, and one whose param is a `password` or a `file` (a list's
  item included) or carries `messages` throws `params: param "<name>"
  …` — the generated table's type check (`ParamsDeclarationFor`, which refuses
  the same) does not stop `vite dev`. There is nothing asynchronous to wait on and no transform: a
  declaration is data.
  A catch-all is never refused: the declarations of the layouts above its
  not-found (`catchAllDeclarations`, apart from `paramDeclarations` because the router
  types pages and links by those) are read through `parseCatchAllParams` for
  the locale they accept, and the not-found renders in their context when
  all accept, in none when one refuses. It and every layout receive strings.
  Each pattern's declarations are read in an async context of their own
  (`AsyncResource.runInAsyncScope`), and the guards, the Server Action a
  `POST` carries and the render all run inside the answering pattern's
  (`enter`, `AsyncLocalStorage.snapshot()`). `parseParams` hands what each
  declaration read to `acceptLocale` (`@k8ordo/contracts`), which makes a
  `locale` the registered set has the current locale there with
  `enterWith` — so an action posted from `/ja/…` reads `ja` in its
  `text()` calls — and neither a refused pattern's locale nor any other reaches the
  handler's caller, which under static mode is one context for every page.
- **Only a page that declared it reads the search.** A page exporting
  `search` (a `@k8ordo/state` page state, the definition itself) is found
  by parsing, like `params`; the generated table lists it per pattern in
  `searchDefinitions`, each checked against `SearchDefinition` (a page
  state with `url` fields, written out structurally so the table imports
  nothing of state), types the page's `search` by what its `parseUrl`
  returns (`SearchReads`), and the generated `Register` carries it for
  `PageProps`. The handler checks the export again before reading
  (`runtime/search.ts`, since a type error does not stop `vite dev`) and
  calls its `parseUrl`. The handler hands the leaf what it read from
  the request's own search (a payload is asked for with the page's search on
  its URL) and puts the search it was rendered with on the payload
  (`Payload.search`, absent for every other page); `app-router.tsx` keeps the
  one on screen and answers the router's `refresh` with whether a
  same-pathname navigation moved it, so such a page loads again in place and
  every other page keeps the router's no-load shortcut. Static mode
  refuses the export (a file is the same whatever the search holds).
- **`loading.tsx` is the router's `loading`.** The generator puts it on its
  branch (a page with one becomes a branch of its own, and a root one makes
  the root a branch); the router makes it a `<Suspense>` in the stack, after
  the layout and the `error` boundary. Nothing keys it: a page change under
  one already showing keeps the page, as every page change does, and the
  router's `usePendingPathname()` is what says one is under way.
- **`error.tsx` is the router's `error`; `redirect.ts` holds its place in
  the table.** The generator puts an error file on its branch (a page with an
  error becomes a branch of its own), and a redirect in the table the way it
  puts a `route.ts` — `answered` holds its place, so it matches in
  declaration order, literals before params — with its target in
  `redirects`, keyed by pattern, each `satisfies RedirectFrom<pattern,
  typeof file>`: the target is a path of the registered table or a URL on
  another origin (`RedirectTarget`, `PathFor` over the router's
  `RegisteredNavigablePattern`), and every `:name` it names is a param of
  the pattern it answers, spelled the same way, or the type is a string
  naming the one with no value. The handler, having matched a redirect's
  pattern, answers a `GET` or `HEAD` with it, before the guards, and anything
  else with a `405`; it reads the params again from the pathname
  (`resolveRedirects`), because the router hands them decoded and a target
  moves a segment as the URL spelled it. `redirect(url)` throws a
  `Redirect`, a URL sent as given: from a Server Action the handler answers
  303 (no JavaScript) or a payload with `redirect`, and from a guard or a
  `route.ts` 303, the one status a form posted without JavaScript needs
  (a guard runs before the action a `POST` carries). `redirect()` in the
  `render` phase throws by name: a page is a render, not an answer.
- **A guard answers or adds, never rewrites.** `guard.ts` is a slot of the
  grammar but not of the router's table: the generator lists, per pattern,
  the guards along its directories (`guards`, outer first; `/*` always
  carries the root's, for a URL nothing answers), and the handler runs them
  after the params declarations matched — inside the answering pattern's `enter`
  — and before the Server Action and the render (`runtime/guard.ts`). A
  `redirect.ts` is answered before them. A payload request is handed to
  the guards as the page's (`pageRequestOf`: a `GET` or `HEAD` made again at
  the page's URL, base and search kept), so a guard that builds a return
  path or decides by the pathname reads the same URL for a document and a
  client navigation. A guard ends the request with a
  `Response` it returns, or with what it throws (`endedBy`,
  `runtime/ended.ts`): `redirect()` as a `303`, `notFound()` as
  `SAID_NOT_FOUND`, which `respond` answers as it answers a URL nothing
  matched — the nearest not-found, under 404, with no page and no action
  run — and anything else thrown on. A `route.ts` ends the same ways. The request in progress lives in
  an `AsyncLocalStorage` (`runtime/request-scope.ts`). Its phase
  says what is running — `guard`, `action`, or the `render`. The request
  is read in every phase (`cookies()`, `requestHeaders()`); the response is
  written only by what answers it — `responseHeaders()` throws in the render,
  and so do `cookies()`'s `set` and `delete` there (`renderCookies`, the
  same jar with its writes refused by name), because a page is a render.
  Every one of them throws outside a request. What a
  guard or an action adds goes onto whatever the handler answers
  (`answer()`, a new `Response`, since a redirect's headers cannot be
  written); the cookie jar (`runtime/cookies.ts`) is one per request, so a
  guard's write is what an action after it reads, and what the render
  reads too: a page's `cookies()` is the jar as the guards and the action
  left it, its `requestHeaders()` the request's as they arrived — the
  answer to a form posted without JavaScript draws what the action wrote. Each write is one
  `Set-Cookie` line, the last one per name, path and domain. Static mode refuses
  `guard.ts` (by name at build, per module in `vite dev`), reading the slot
  through `slotOf`.
- **`waitUntil()` hands the host a promise that cannot reject, and the
  handler's second argument is the host.** The handler is
  `(request, host?: HandlerContext)`, and `withRequest` keeps `host` in the
  request's scope. `waitUntil(promise)` (`runtime/request-scope.ts`, on
  `./server`) runs nothing — the work has started — and attaches the one
  rejection handler, which logs `k8ordo: waitUntil() of %s %s failed` with
  the method and pathname as arguments, then calls `host.waitUntil` with the
  promise that handler returned: a host never sees a rejection, and with no
  host (the build, `vite dev`, `vite preview`, a runtime that passed none)
  nothing is left unhandled either. It is called as the host's own method,
  since a Worker's `ctx.waitUntil` breaks once taken off `ctx`. Unlike the
  response API it is allowed in every phase, the render included: it writes
  nothing to the response, which is all the phase rule protects. It refuses
  outside a request, as `nonce()` does. A stream's
  `pull` runs in the async context of whoever reads it — the host writing
  the answer, which is in no request — so `runRoute` wraps the body a
  `route.ts` answered with in `readInRequest`, which reads it inside the
  request's scope; without it a `waitUntil()` from a later `pull` finds no
  request. Only a `route.ts` body is wrapped: a page's stream is React's,
  whose work continues from promises made inside the request.
  `runtime/wait-until.test.ts` builds `fixtures/wait-until/` and calls the
  handler as a host would, with and without one.
- **What `cached()` keeps is loaded in no request.** The answer is handed to
  everyone, so `cached(load, { maxAge })` (`runtime/cached.ts`, on
  `./server`) runs `load` through `outsideRequest`, which leaves the
  request's async context and marks the one it enters: `cookies()`, `requestHeaders()`,
  `responseHeaders()`, `nonce()` and `waitUntil()` refuse it by name rather
  than read the request that happened to come first. The locale is not in the
  scope, so the RSC entry plugs `refuseSharedLocale` into
  `@k8ordo/contracts`, asked before the pathname is. An answer is kept by
  its arguments, each with its type, since `1` and `'1'` load different
  things; one that is an object is refused, having nothing to be compared by.
  The promise is what is kept, so calls made while it loads share it, and one
  that rejects is dropped unless `forget` or a later load already replaced it.
  A `forget` while a load is under way drops that load too: it may have read
  the value from before the write. The 1000 answers used last are kept for
  each function, since arguments come from URLs, which anyone can make up.
  `runtime/cached.test.ts` builds `fixtures/cached/` and calls the handler.
- **A `route.ts` holds its place in the table and answers outside it.**
  It is a slot of the grammar that answers its directory's URL, so it
  conflicts with a `page.tsx` or a `redirect.ts` there and counts as a
  declared URL. The generated table puts a component that renders nothing
  (`answered`) in its place — so it matches in declaration order, literals
  before params, with the pages — and lists what imports the module whole in
  `routeModules`. The handler, having matched, answers it from there
  (`runtime/route.ts`): a payload request gets a plain `404` (a route has no
  payload), a method it does not export a `405` with `Allow`, `HEAD` falls
  back to `GET` without the body, the guards run first, and the handler runs
  in the `route` phase, so it writes cookies. No same-origin check: what
  posts to a route.ts is not a form on this site. The generator reads its
  exports (`readExports`, oxc) and refuses one that exports no method.
  Static mode writes each as the file its `GET` answered and refuses
  any other method export, by name at build and per module in `vite dev`.
- **A page's `notFound()` is its answer, and a document waits for it.**
  `notFound()` lives in `@k8ordo/router` (re-exported by
  `@k8ordo/framework`) and is recognised by its `Symbol.for` brand. The handler
  renders a page through `watchPage` (`runtime/page-watch.ts`): the page's
  own function is called from inside the RSC render's call, so `use`,
  `cache` and suspensions behave as for the page itself, and what it
  returned settles `settled` (with the rejection's reason — the render's
  `onError` hears of an async rejection only later). A document and a
  `HEAD` wait for that, for a `notFound()` reaching `onError`, or for the
  stream to end (a layout that never renders its children) — under
  static mode for the whole stream — before sending anything; a
  `notFound()` then aborts that render and renders what the table answers
  for the pathname plus `NOT_FOUND_SEGMENT` (only a catch-all may answer,
  and `/:locale/*` does not match `/en` itself), under a 404. A payload
  does not wait: `onError` turns `notFound()` into the digest
  `NOT_FOUND_DIGEST`, and `PageBoundary` (`runtime/page-boundary.tsx`, a
  client boundary around every page, inside any `error.tsx`) answers it
  with a document load when the tree came from a navigation, and hands it
  on to `error.tsx` otherwise — loading the server's document again would
  only bring the same page back. Under static mode the 404 carries
  `NOT_FOUND_HEADER`, so the build tells a page's `notFound()` from a
  refused param. The root's `onCaughtError` (`reportCaught`) reports what
  React would, except a `notFound()` `PageBoundary` sends back, so an error
  monitor reading the console does not count every 404 a link reached.
- **The fonts are cut as their stylesheet is resolved.** `src/fonts.ts` is
  loaded in Node (`runnerImport`), and `fonts()` cuts its fonts when
  `virtual:k8ordo/fonts.css` is resolved, not in `buildStart`: every
  plugin's `buildStart` is over by then, so a file one of them writes is
  read for its characters. The stylesheet and the files are real files in
  `.k8ordo/fonts/`, replaced by a rename, because `vite dev` and a
  Storybook may cut the same fonts at once; a `.key` beside each says what
  it was cut from. `?no-inline` keeps a small file out of the CSS, where a
  preload of it would be a second copy. A cut goes through `subset-font`
  twice: narrowing a weight axis rewrites the average character width, by
  which Safari and Firefox size an input with no width, so it is put back
  between the two. A character is in the last cut that names it and in no
  other: a browser looks through overlapping `@font-face` rules from the
  last, so a copy in an earlier file is weight nothing reads. The RSC entry
  renders the stylesheet and the preloads
  beside every tree, not in the root layout, so an application's `<html>`
  is its own.
- **An image is asked for where it is imported.** `?img` gives the
  attributes of an `<img>`, not a component: an application's own component
  decides `sizes`, `loading` and what is around it. The files are made in
  Node as the module is loaded, never per request, so both modes and every
  host serve them as assets. The three environments load the same module,
  so one image is made once per plugin (`making`), and once per content
  under `.k8ordo/images/`. Its type is `images.gen.d.ts`, the one generated
  `.d.ts`: a wildcard module is declared only from a script.
- **The service worker is a build of its own, the same under `vite dev`.**
  The browser tells a new version by comparing the one file at an unchanging
  URL, so a chunk shared with the pages would hide a change, and a hashed
  name would register a second worker. A module graph served unbundled, as
  dev serves the pages, is compared by its entry alone. The build takes the
  application's aliases and defines but not its plugins, which hold
  `framework()` itself. It is written in a `post` `buildApp`, after the
  client build has emptied its directory and before the framework compresses
  the files or copies them for Vercel. The registration calls
  `createScriptURL` on its policy: taken off it, the method throws. Nothing
  lists the build's files for it, since no application asked for one.
- **The application is told of a failure once, beside the log.**
  `virtual:k8ordo/on-error` hands the browser `src/on-error.client.ts` and
  `src/document-error.tsx`, and the RSC environment
  `src/on-error.server.ts`: files found by name, not options, because the
  config is evaluated in neither place. React calls the root for every
  boundary that passes an error on, so `rootErrorOptions` remembers what it
  told. On the server one failure is met twice — by the RSC render, and by
  the HTML render as the copy that carries a `digest` — so the copy is
  marked as told (`failedInHtml`). `errorTeller` takes the request's scope as
  the work starts: a stream is read in its reader's context, which is in no
  request. What a handler throws is logged and never handed back to it.
  `document-error.tsx` is in the browser's entry, so it needs no chunk a
  deploy may have removed, and stands outside every provider placed.
- **A document's page is in place in its HTML.** `watchPage` renders
  `PageShown` behind what the page returned, in the page's own row of the
  payload (a navigation's payload too, so its tree has the document's
  shape), and under `'server'` `renderHtml` lets the HTML be read only once
  `PageShown` has rendered there. The handler waiting for `settled` is not
  enough: the page's row reaches the SSR render a tick later, and a
  `loading.tsx` boundary still pending when the shell is read is outlined —
  its fallback is all a visitor without JavaScript, or a crawler, sees.
  `progressiveChunkSize` is infinite in both modes, so a boundary complete by
  then is never outlined for its size. What the page put under a
  `<Suspense>` of its own still streams; a component inside the page that
  awaits data outside one keeps the `loading.tsx` boundary pending, and its
  fallback shows.
- **A reader giving up is not a failure.** A render whose stream is cancelled
  — a visitor who left, a navigation overtaken — reports everything still
  pending to its `onError`, with whatever reason the host gave (Node's
  `Premature close`, Bun's "aborted without a reason", Deno's "resource
  closed"). `noticeCancel` (`runtime/cancel.ts`) wraps the payload and the
  HTML so the cancel is told first: the RSC render's controller is aborted,
  which its `onError` already ignores, and the SSR render's `onError` stays
  quiet. A render that failed while its reader was still there is reported.
- **The RSC plugin's own warning is dropped.** It imports every
  `'use server'` module dynamically (`virtual:vite-rsc/server-references`),
  so a Server Component importing an action warns
  `INEFFECTIVE_DYNAMIC_IMPORT` on every build. The rsc environment's `onLog`
  drops that warning when the plugin's module is the only dynamic importer.
  The table's own `import()` of a route file that something else imports
  statically warns the same way, and that one is kept: the file is back in
  every page.
- **The framework signs its own inline scripts, and writes the policy that
  allows them.** Every request's scope holds a fresh nonce (`withRequest`,
  128 random bits); `renderHtml` hands it to React's SSR (`nonce`: the
  bootstrap module and React's inline scripts), to the SSR Flight client (its
  preloads), and to `rsc-html-stream` (the payload written into the HTML).
  `answerHtml` puts `Content-Security-Policy` on every document it answers
  per request — under a server, and under `vite dev` in either mode —
  `defaultPolicy` (`runtime/csp.ts`: `script-src` by that nonce and
  `'strict-dynamic'`, `'unsafe-eval'` under `vite dev`, `object-src` and
  `base-uri` `'none'`, styles left alone so a component's `style`
  attribute applies), with `framework({ csp })` laid over it (`withAdded`;
  `K8ORDO_CSP`), and the nonce — `'unsafe-inline'` under `vite dev`, whose
  stylesheets are unsigned `<style>` elements — added wherever that restricts
  style elements, for the engine's own `<style>` (`withFrameworkStyle`). A static
  build's file gets the same policy by hash from `@k8ordo/framework`
  instead. `responseHeaders()` refuses `Content-Security-Policy` by name
  (`ResponseHeaders`), so no guard writes a second one. `nonce()` reads
  the nonce in every phase, the render included — signing a script is not
  writing the response — so a layout signs a script of its own. Under
  static mode the HTML also says it in `NONCE_HEADER`, and the build
  takes it off the file and names what it signed by hash; static mode refuses
  `@k8ordo/framework/server` and with it `nonce()`, since what an application signed with it would land
  in the payload and make every build differ. The handler signs with the
  same `nonce()`, and nothing at run time asks the mode: under static mode
  the build names every module Vite compiles that imports the entry — the
  application's, and a dependency's the framework compiles with it — so the
  handler is the only caller, and a module Vite leaves external loads a copy
  of its own that no request reaches (`packages/framework/CLAUDE.md`).
- **No route file is handed the request.** A page, a layout and a
  not-found read it through `cookies()` and `requestHeaders()`, as a guard
  and a Server Action do, so `renderMatch` and `renderNotFound` pass
  `params`, `pathname` and a page's `search` and nothing else. A prop
  would cross into the payload when the route file is a client reference —
  React writes `Headers` there as its entries and the cookies as a `Map` —
  and a client component imports neither function, so what the request
  carried never reaches a `'use client'` route file.
  `runtime/render.test.ts` holds the props, and
  `runtime/client-routes.test.ts` builds `fixtures/client-routes/` in both
  modes — the server one in production, since React's development build
  writes a Server Component's props into the payload for DevTools — and
  serves it under `vite dev`.
- **A static page that fails to render stops the build.** Under
  `'static'` the handler also buffers the HTML and answers 500 with the
  thrown message when a page failed to render, so the build stops naming the
  page instead of writing it. A throw inside a Suspense boundary leaves the
  HTML render standing and is known only from the RSC render's `onError`; a
  throw with no boundary above it rejects the HTML render itself, with the
  SSR copy of the error — React's generic production message — so the
  handler catches that and answers with what `onError` recorded, falling back
  to the rejection's own error only when nothing was recorded (a client
  component threw). `renderHtml`
  also writes every Suspense boundary in place — it waits for `allReady` and
  outlines nothing — so a file never carries a hidden segment for a script to
  move in after hydration has started.
- **The handler owns the methods.** A page answers `GET`, `HEAD` and `POST`,
  and anything else with a `405` and `Allow` (a `route.ts` answers what it
  exports, a `redirect.ts` `GET` and `HEAD`) — here, not in `@k8ordo/framework`'s
  `serve`, because a host that calls the built handler directly has no
  `serve` in front of it. `HEAD` gets a `null` body: a not-found is answered
  before anything renders, and a page runs only as far as its own component,
  which may say `notFound()`; its render is aborted, not streamed. Static mode only ever
  sends `GET`.
- **A `fallback.tsx` is a shell, and only a build into files has one.**
  Under `'static'` the generated table lists `fallbacks`, per page pattern
  with one: what reads the component, the params a shell may leave to the browser
  (`open`, those no layout above it receives — `fallbackShapes`, the one
  walk the grammar, the emitter and `@k8ordo/framework`'s `src/paths.ts` all
  read),
  and the layouts' declarations. Under `'server'` it is `{}` and nothing of a
  fallback.tsx is imported. A request is a shell request when its pattern
  has an entry and only open params hold `FALLBACK_SEGMENT` (`!fallback`):
  the URL is the shell pathname itself, so the build, `vite dev` (after the
  framework's rewrite) and a host reach it the same way
  (`runtime/shell.ts`). The page's declaration is never read for it — there
  is no value — and the layouts' are, over the params it fills, a refusal walking
  on as for a page. Layouts receive those params and the shell pathname;
  the fallback.tsx receives nothing and renders inside `FallbackBoundary`,
  under the router's `BrowserPathname`, so a URL read below it waits for the
  browser and the layouts stay HTML. Under static mode the answer says
  `SHELL_HEADER` (the pattern that rendered it), which the build compares
  with the one it asked for; a `notFound()` while it renders is a page's
  404 (`NOT_FOUND_HEADER`), which the build refuses.
- **A `paths.ts` is a parameter's values, and only a build into files asks.**
  The grammar finds one as the `paths` slot and takes it only in a `[param]`
  directory — anywhere else is a problem, in both modes — and
  `pathsFiles(tree)` lists them, outermost first, each with its directory's
  pattern. Under `'static'` the generated table lists `paths`, keyed by the
  file, each a late `() => import()` (`load`) with the declarations of the
  layouts in the directories above the file's (`declarations` — the shells'
  rule: not a layout in its own directory, nor the page beside it, since
  either may read the parameter being asked for), and checks every default
  export against `Paths<pattern>` in a `PathsChecks` type; under `'server'`
  it is `{}` and no paths.ts is compiled in. Under either mode the table
  types what each receives by its directory's pattern in `PathsDeclarations`
  (those layouts' `*_params`, imported with the table in both modes), which
  the register writes into the framework's `Register` as `pathsParams` for
  `Paths` to read, so a paths.ts type-checks the same under both modes.
  Where sibling route groups put two paths.ts under one pattern, the entry
  is the union of one tuple per distinct stack (`[typeof a_params] | []`),
  and `ParsedParams` distributes over it, so `Paths` is the
  union of what each receives.
  `entry.rsc` exports `pathValues(file, above)`, which reads the spellings
  the build wrote with those declarations (`parseParams`),
  answers `null` without loading the file when one refuses, and otherwise
  calls its default export with what they read and hands back whatever
  it returned as `values`: the static build calls it from the built bundle,
  and `vite dev` from the same entry through the RSC environment's runner,
  so a paths.ts runs in the pages' module graph (the application's aliases,
  `server-only` modules, the instances the pages read through), and what
  counts as a value, and how a refusal is named, is the framework's to say
  (`suppliedFrom`).
- **A shell carries its not-found, and shows it in place.** The nearest
  not-found is rendered into `Payload.notFound`, in the shell's render and
  context — the nearest that takes none of the params the shell leaves
  open, since one that does would render `!fallback` as the value. A client `notFound()` under `FallbackBoundary` calls the
  `ShowNotFound` that `AppRouter` provides, which puts that tree on screen
  in the shell's place, URL and history untouched — not while a navigation
  is loading (a traversal commits the URL before the next tree, and the
  shell reads the URL it is being left for; `AppRouter` counts its loads, since
  `usePendingPathname` clears after the boundary's `componentDidCatch`), and
  never over a tree applied since. The boundary clears on a new
  `useNavigationGeneration()`, as the router's does, so the same shell for the
  next value renders again; the request it came on is kept while either of
  its trees is on screen; `reportCaught` stays quiet about a not-found it
  answered. `app-router.browser.test.tsx` holds each of these.
- **One pattern walk.** `declaredPatterns(tree)` is the order the matcher
  tries patterns — pages and redirects, literals before params, params
  before a rest param, the catch-all last in its branch — and everything that asks "which URLs does
  this site have" reads it: the shadow check here, `answeringPatterns` in
  `@k8ordo/framework`'s static mode, which tells the catch-alls apart by
  `kind`. `decodePathname` is likewise the one
  decoding both modes use before a pathname may name a file.
- **A route file's props are checked in the generated table.** `routes.gen.ts`
  emits `lazy(products_id_page) satisfies Page<'/products/:id'>` /
  `locale_layout satisfies Layout<'/:locale'>` per file, so a mistyped param
  name is a type error without any route file importing a helper — the
  layout's pattern is the prefix every route below it shares. What the table
  holds no value of (a page's `params`, a `route.ts`, a
  `fallback.tsx`, a `paths.ts`) is checked as a type, `Checked<T, U>`. `tsc` reports it in
  the generated file; `vite build` does not type-check, so the build itself
  still passes.
- **What the handler reads of the table is one type.** `routes.gen.ts` ends
  with a default export of every map the handler reads, `satisfies
  RoutesModule<never, never>`, and `virtual.d.ts` declares
  `virtual:k8ordo/routes`'s default export as `RoutesModule`, so a map the
  emitter renames or reshapes fails `tsc` in the generated file instead of
  reaching the handler. The generated side checks with `never` because each
  of its functions takes its own route file's module and each guard its own
  pattern's params, which the handler's `Leaf` and `GuardCall` are wider
  than. Only `routes` stays a named export, for `register.gen.ts` to read
  its type.
- **The table reads a page when a request reaches it, and imports the frame.**
  `page.tsx`, `not-found.tsx`, `route.ts`, `fallback.tsx` and `paths.ts`
  are `() => import()` in `routes.gen.ts` (`isLate` in `emit.ts`); a page
  and a not-found stand in the table as `lazy()` over it, `pageModules`,
  `routeModules` and `fallbacks` list it per pattern, and `paths` per
  file. Imported with the
  table, a route file is in the RSC entry's chunk, and the RSC plugin
  groups client components, and attaches a server component's CSS, by the
  RSC chunk a module is in — so every page loaded every page's. Read late,
  each page's are its own. A `layout.tsx`, `error.tsx` and `loading.tsx`
  (the frame of every page below them) and a `guard.ts` and `redirect.ts`
  (answered before anything renders) are imported. The handler renders the
  module it read — the page through `watchPage`, a not-found in its stack's
  leaf (`withNotFound`), a shell's fallback.tsx — and never leaves the
  `lazy()` to the render, so a module that throws as it is read fails the
  request: a `500` under a server, and under static mode, where the handler
  logs what throws whole (its stack names the file) and answers it with
  `renderFailed`, a build that stops naming the URL
  (`runtime/page-throws.test.ts`). Top-level `await import()` in the table
  would spare the handler all this and deadlock: a page's chunk imports the
  RSC entry's chunk, which would be waiting for the page. `chunks.page.test.ts`
  holds that each page's HTML and payload load only its own client
  components and CSS, and that the Server Components' stylesheets stay
  before the client components' across a navigation.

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
  plugin/cut-font.ts         one cut of a font, through subset-font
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
  Japanese except docs/ and this file.
