# Agent guide — packages/router

`@k8ordo/router` owns the pathname of the URL: one route table, the pattern types derived from it, matching, links, Vite's base at the edges, and the page changes over the Navigation API, with their scroll, focus, transition types and page views. Its API and behaviour are documented in [`docs/`](docs/GUIDE.md), shipped in the package; this file holds what the code cannot say. The family's shared rules are in the root [`CLAUDE.md`](../../CLAUDE.md).

It does not own the search string, history-entry state or the fragment as data (`@k8ordo/state`), the kind of a param (`@k8ordo/field`, read by the framework), server rendering, route files, the 404 status and redirects (`@k8ordo/framework`), data loading, the locale (`@k8ordo/i18n`), or animations (React's `<ViewTransition>`). It is foundation: it runs in any Vite application and does not promise to run inside another framework.

## Commands

```bash
pnpm build        # first: match.test.ts reads dist/match.mjs
pnpm test         # unit (node) + browser (chromium, firefox, webkit)
pnpm typecheck
pnpm check        # check:write to auto-fix
pnpm check:package
```

## Why it is built this way

- **Pages never import the table.** `href`, `useParams` and `useMatch` take the pattern string, and `Register` brings the check. Only `<Router>` holds the table's value, so a routes → pages → routes import cycle cannot form.
- **Pathname only.** There is no search API: a search change must re-render `@k8ordo/state`'s subscribers and nothing here. A host whose pages read the search says so through `refresh(url)`, and the router still reads none of it.
- **No `<Link>` and no `navigateTo`.** The Navigation API already intercepts a plain `<a>`, and `navigation.navigate(href(…))` is the form for code. A wrapper would be a second spelling, and its params and options, both objects, would have to be told apart at run time.
- **`finished` resolves in a layout effect.** With a `<ViewTransition>` in the tree, React holds the new snapshot until the platform's navigation finishes and runs passive effects after the animation, so a passive resolver would wait on itself. A layout effect also places the viewport before the first paint.
- **The `navigate` listener is attached in a layout effect.** React yields to the browser between the commit and passive effects; a passive listener let a link followed in that gap load a document.
- **A page change never joins an async action.** `apply` is urgent and rendered through `useDeferredValue`, with `generation` deferred beside it. While an async action is pending React gives every transition the action's lane, so `startTransition(apply)` deadlocked an action awaiting `finished` and held a page change behind an unrelated action. Never move `apply` back into `startTransition`.
- **Transition types are said in a `startTransition` of their own**, in the urgent commit's layout effect. They cannot ride the update, which would make it a transition again. It works because React keeps types while a transition-class render, the deferred one, is pending. The ViewTransition test fails if a React upgrade changes that.
- **"Same page" means the tree on screen, not the address bar.** Interception commits the URL before the tree arrives; comparing with `location.pathname` made a state update during a load abort it and strand the old page under the new URL.
- **A same-pathname push or replace has no handler**, so `@k8ordo/state`'s `update().finished` settles at commit. A same-pathname traversal has one, settled in a deferred commit, and its pending entry is created in the `navigate` listener so the page's update and the router's render share one deferred lane whatever the engine's order. Firefox may call the handler twice; it returns the promise made there.
- **Resolvers are keyed by navigation id.** A single slot let a rapid second navigation's commit resolve the first. A load that ignores the signal and returns after an abort is not applied.
- **Back and forward positions are restored by the router, not the browser.** Chromium commits an intercepted traversal before its handler and writes every scroll change, including a layout clamping the old offset, into the destination's history item, so a page that measures itself came back at its bottom. Positions are recorded on `navigate`, keyed by entry key, capped at 100 and mirrored to `sessionStorage`. Never prune to `entries()` under the cap: it lists only the same-origin run around the current entry, so a document re-entered from another site would lose earlier positions.
- **Engine workarounds that must stay:** WebKit's keyless traversals use `after-transition`; Firefox restores at `popstate` regardless of `scroll: 'manual'`, so calling a change off re-applies the position in a `setTimeout` (`requestAnimationFrame` never runs in a hidden tab); WebKit's bfcache traversal to the current entry is intercepted and moves nothing; unannounced WebKit steps reload the document, a `popstate` does not use up the announced destination, and nothing is intercepted once a reload is asked for; an initial `currentEntry === null` with non-empty `entries()` reloads, while empty `entries()` is an opaque origin where a reload would loop. `usePathname` subscribes to `popstate` for WebKit.
- **A tree knows its pathname.** `<Router>` applies `{ match, pathname }` together, so the deferred value moves both in one commit, and provides it as `TreePathname`. `useMatch` reads it, so a page being left answers for itself rather than for the URL it is leaving for; `usePathname` stays the URL's. `@k8ordo/state` never imports the router; both bundle `@k8ordo/contracts`, which keeps the context on `globalThis`.
- **An `error` boundary is cleared by generation, never keyed.** The pathname commits before the tree arrives and would clear the failure onto the old, still-failing tree; a key would remount every layout below on every page change. It sits under `<Suspense>` because a server render has no error boundaries, only "leave a throwing Suspense subtree to the browser".
- **`loading` is a plain, unkeyed `<Suspense>`**, so a page change under one already showing keeps the current page.
- **`usePendingPathname` is a module-level store**: one intercepting host per document, and an indicator anywhere reads the same answer.
- **`matchPath` lives in a module with no directive** so a Server Component can call it. Never add `'use client'` to `match.ts`: every export of a client module is a reference in RSC, and calling one from the server throws.
- **`routerIntercepts` lives in `@k8ordo/contracts`** because `@k8ordo/state`'s `mountPageUrl` stands in for the router with the same rule.
- **The grammar is enforced, not described.** The types (`SegParam`, `SegListPath`) and the runtime (`readParams`, `buildHref`) assume it and would read anything else differently: `/:id?` would type as `{ 'id?': string }` and match as `{ id }`. A new form goes into the types, the runtime and the check together. Position is checked on the joined leaf pattern. Parentheses have one meaning, a group, since URLPattern would read `/(admin)/new` as a regex group.
- **The type mirrors the runtime walk** (`Below` and `walk`'s prefix reset). Change both or neither.
- **A rest param is `:name+` only, and its value is its segments.** `readParams` is the one place a capture becomes a param; `buildHref` is its inverse and refuses anything that would spell a pathname the pattern does not match.
- **The base lives at the edges.** `withBase` on what leaves (`href`), `withoutBase` on what comes back (`usePathname`, `<Router>`'s match and claim). Both are `@k8ordo/contracts`', which the framework and `browserPathname` (the locale read off the URL) read too; only `withBase` is exported, for a path outside the table. `href` returns `string` because it is a URL; typing it as a table path let it flow into APIs that add the base again.
- **An unregistered pattern is a literal string type, not `never`**, so the error names the cause. Under TS 7 `PatternOf<Alias>` stays deferred, so the conditional applies it to the `infer` variable directly, and the union is rebuilt through a mapped type so errors print the patterns, not the whole table.
- **`RouteComponent` is `ComponentType<never>`**: `<Router>` renders the table with no props and the framework with `params` and `children`, and each renderer casts at its own site.
- **Params declarations are typed here and read elsewhere.** Only `import type` from `@k8ordo/field`, a required peer that is never bundled, so the application's declaration types are the ones checked.
- **`notFound()` is branded via `Symbol.for`, not a class**, since a page and the framework may hold two copies of the router.
- **`.` and `./host`**: `.` is what an application writes, `./host` what a host builds from. A new export goes to one by who writes it, and is also a decision for `@k8ordo/framework`: `packages/framework/src/index.test.ts` fails until it is re-exported or withheld.

## Tests

- Projects: `unit` runs `src/**/*.test.ts` in Node, including `register.test.ts` (real `tsc` on temporary apps, 60 s timeouts) and `traversal.test.ts` (a Vite dev server on `fixtures/traversal/`, an outside server as another origin and another site, and each engine launched by Playwright at top level). `browser` runs `src/**/*.browser.test.tsx` in Vitest browser mode with `reducedMotion: 'reduce'`. `TEST_BROWSER=<engine>` narrows both.
- A browser test that navigates must be intercepted: outside a mounted `<Router>`'s table, `navigation.navigate()` in the test iframe is a document load that kills the runner. Tests intercept setup and teardown moves with a temporary `navigate` listener and return to the start URL in `afterEach`.
- Scroll restoration on back and forward is asserted only in `traversal.test.ts`. Inside Vitest's iframe, Firefox does not restore the position, runs a traversal's handler twice and sends two `popstate`, and can lose `currentEntry`; WebKit restores before an async handler completes and lands at 0.
- WebKit refuses more than 200 navigations in 10 s, so `traversal.test.ts` pauses 110 ms between moves there. WebKit's `back()` that interrupted a pending navigation rejects `finished` with `AbortError` although the traversal commits, so tests await `committed`. Playwright's WebKit has no bfcache, so that test replays the event; the real one was checked by hand in a `WKWebView`.
- Firefox restores scroll one frame after `finished` at top level, so assertions use `expect.poll`.
- Test names state a guarantee, in English. Comments and commits are Japanese, except `docs/` and this file.
