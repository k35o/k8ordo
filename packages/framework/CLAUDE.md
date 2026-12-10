# Agent guide — packages/framework

`@k8ordo/framework` is the framework an application installs, in one of two modes it chooses with `framework({ mode })`: `'static'` builds every route into files, `'server'` renders per request. What the modes share lives in `@k8ordo/framework-engine`, a private workspace package bundled here at pack time (`deps.alwaysBundle`, plus a copy of its `dist/runtime/` and `dist/contracts/`); what is here is what differs between the modes — prerendering into files and serving per request — and the entries an application imports. Its API and behaviour are documented in [`docs/`](docs/GUIDE.md), shipped in the package; this file holds what the code cannot say. The engine's own reasons are in [`../framework-engine/CLAUDE.md`](../framework-engine/CLAUDE.md), and the family's rules in the root [`CLAUDE.md`](../../CLAUDE.md).

It does not own the declarations of values (`@k8ordo/field`), matching and links (`@k8ordo/router`, re-exported by name), client state and the search (`@k8ordo/state`), the locale set (`@k8ordo/i18n`), the colour scheme (`@k8ordo/color-scheme`), components and toasts (`@k8ordo/ui`), MDX compilation, or per-path headers (the host).

## Commands

```bash
pnpm --filter @k8ordo/framework-engine build   # first: the build copies its dist/runtime
pnpm build         # vp pack
pnpm test          # unit (node), against the built dist/
pnpm typecheck
pnpm check         # check:write to auto-fix
pnpm check:package
```

## Why it is built this way

- **One package, two modes; the guarantee is the build's.** The modes were two packages once. With one, static mode refuses by name every file that needs a request — `@k8ordo/framework/server` importers, `'use server'`, `guard.ts`, `[...name]`, a page's `search`, a `route.ts` method other than `GET`, `export *` in a route file — every file of a kind at once, ending `this application wants mode: 'server'`, in the build and the moment `vite dev` compiles the module. Code that works in development and does nothing in production is the worst outcome. Route-file kinds are refused before compiling (`buildApp`, `pre`); the `/server` importers and Server Actions only after, since only compiling finds them.
- **Server Actions are found through the RSC plugin's registry, not the text.** Its transform prepends an import, so the directive is gone downstream; the dev hook is `post` for that reason.
- **The handler is the engine's and the same in both modes.** Prerendering calls the static-compiled `dist/rsc/index.js` once per page, writing its HTML and the payload it was rendered from (`payloadOf`); `serve` loads the server-compiled one. A page rendering differently between modes means something leaked.
- **Options are checked at run time too.** `vite.config.js` is never type-checked: a wrong mode builds nothing and a misspelt key does nothing. Unknown keys throw naming the accepted ones, so no removed option gets a migration message of its own. `site` is parsed as a URL; a value with `@` is refused without being quoted, since credentials come before one.
- **`site` exists so there is no sentinel origin.** A made-up origin would land in every file that writes an absolute URL: a `route.ts`'s output and the sitemap.
- **The root re-exports the router by name**, never `export *`, because the router also exports what only hand-written tables and hosts use. `index.test.ts` fails until a new router export is re-exported, withheld with a reason, or replaced (`href`, which fills `[locale]`). The only names of the root's own are `href`, `Paths` and `RedirectTarget`.
- **Generated files name `@k8ordo/framework`, never the router**, which the application installs only so both share one copy. `Register` is not on the root because nothing hand-written augments it.
- **`k8ordo generate` reads the mode from the config, never a flag**: one place for the mode. It builds nothing, so CI without a database writes `.k8ordo/` for `tsc`, and its success is not the build's.
- **Entries split by where code runs.** `./vite` loads Vite, absent in a deployment. `./server`, `./env` and `./testing` point into the copied runtime, so the application's import and the handler are one module: one request scope, one `Redirect` class, one env store. A dependency is one module with them only if Vite compiles it; one left external, as `vite dev` and a static build leave dependencies, is loaded by Node with a copy of its own that no request reaches. So the engine keeps in the `rsc` and `ssr` graphs every dependency whose `dependencies` or `peerDependencies` name this package, found as the RSC plugin finds React's (vitefu's `crawlFrameworkPkgs`), and the static build names its `/server` import with the application's. One imported only by a dependency that does not name this package still has its own copy. `./serve` is separate because `node:http` and CommonJS must not enter the handler, whose only Node API is `node:async_hooks`.
- **A server `dist/` runs on its own.** `resolve.noExternal: true`, and `server.js` bundled by a separate `build()` with none of the application's config, so the framework is a dev dependency. The launcher handles `SIGTERM` and `SIGINT` because Node as PID 1 ignores unhandled signals.
- **`dist/package.json` says `type: module`**, because the RSC plugin and the framework name `rsc/index.js` and `ssr/index.js`, which Vite would emit as `.mjs` in a non-module application. The build refuses to write it over the application's own `package.json`.
- **No route file is handed the request.** A prop would be serialized into the payload for a client route file, headers as entries and cookies as a Map. Pages read `cookies()` and `requestHeaders()`.
- **A page is a render, not an answer.** `redirect()`, `responseHeaders()` and cookie writes throw in the render. A guard answers or adds, never rewrites: a page streams and its headers leave before its body, so there is no `next()`.
- **The CSP is the framework's.** It writes the policy on every page and the application only adds (`csp`); `responseHeaders()` refuses the header so no answer carries two. A file never carries a nonce — worthless in a shared file, and random per build — so the build hashes what the nonce signed into a `<meta>` after `<meta charSet>`, within the first 1024 bytes. `'strict-dynamic'` and header-only directives are refused for the `<meta>`. The engine's empty ordering `<style>` is hashed only where the policy would refuse it, since a hash beside `'unsafe-inline'` would turn that off for every `style` attribute.
- **Cookie defaults are a session's** (HttpOnly, Secure, Lax, `/`), except Secure is off on plain http to loopback, where Safari drops Secure cookies.
- **The request URL is `Host` plus the target, written, never resolved.** Resolving `//evil.test/x` would make the Server Action same-origin check compare against evil.test. Targets that are not paths and bad hosts get `400`. Server Actions check `Origin` against that URL, so a proxy must pass the public host.
- **ETags are content hashes, never mtimes**, so separately built servers and no-op deploys revalidate to `304`. Files are compressed once at build time; a page is compressed per request and flushed per chunk, since React writes it as it renders.
- **`serve` and `vite preview` never call the handler for a static build.** It wrote every file there is, and a render would carry a nonce the files do not. `serve` tells the builds apart by the entry's `mode` export and applies `_redirects` only to a static one.
- **`headers` is one set, nothing finer.** A path grammar would have to mean the same on every host; per-path headers stay with the host.
- **A parameter's values come from its own directory.** A `paths.ts` runs in the pages' module graph (aliases, `server-only`), through the handler's `pathValues`, never in the config. It receives what the layouts above its directory read — not the page beside it nor a layout in its directory, which may read the parameter being asked for. An uncovered parameterised route fails the build: never warn, never skip.
- **A shell is written only when its own pattern answered** with `SHELL_HEADER`, and never listed in the sitemap. `_redirects` is how a static host reaches a shell: built URLs a shell rule would catch are listed as themselves, since Cloudflare applies rules before files.
- **`vite dev` answers an unwritten value as the build's host will**: a shell rewrite, or the not-found, logged once per pattern.
- **One pattern walk** (`declaredPatterns` from the engine) feeds the shadow check, the static plan and the prerenderer, so they never disagree.
- **A `route.ts` under static mode is a file.** Anything but `200` stops the build. A `route.ts` at `sitemap.xml` replaces the build's sitemap; every other file the build writes itself refuses one, since one would replace the other unseen.
- **A static build lists each page's client files** in `client-files.json`, less what every document links, sorted, so a build writes the same bytes whatever order its pages rendered in.
- **Vercel is the one adapter**, because the family's real consumer deploys there. It writes the Build Output API and nothing else: no tracing, since server mode already bundles. `waitUntil` goes through the application's own `@vercel/functions`, only when imported (`import *` and `export *` count); the framework never reads Vercel's private request context. `beforeFiles` and `beforeNotFound` are passed unchecked, since their patterns are PCRE and a JavaScript `RegExp` would misjudge them.
- **Browser targets default to Baseline newly available**, because Vite's fixed older target makes Lightning CSS rewrite `light-dark()` and `:dir()` wrongly for this family.

## Tests

- Tests use the built package: `fixtures/build.ts` imports `../dist/vite.mjs`, and `cli.test.ts` runs `dist/cli.mjs` in temporary applications with the package linked. Rebuild the engine and the framework after any source change.
- Each fixture under `fixtures/<name>/` is one application, built or served in the test process (`failedBuild`, `staticBuild`, `compiledBuild`, `devServer`), one root per refusal. Type tests go through `fixtures/diagnostics.ts`, which runs `tsc` on a temporary application.
- `vercel-wait-until.test.ts` builds three applications outside the repository.
- The framework's own tests run no browser. The engine has a browser project in three engines; the examples drive browsers and run Deno.
- Test names state a guarantee, in English. Comments and commits are Japanese, except `docs/` and this file.
