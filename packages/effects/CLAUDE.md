# Agent guide — packages/effects

`@k8ordo/effects` owns an application's synchronization with the systems outside React, so that components never write `useEffect`: the network, fullscreen, the page's scroll, `window` and `document` events, other tabs, the clock, polling, and values that load in the browser. Its API and behaviour are documented in [`docs/`](docs/GUIDE.md), shipped in the package; this file holds what the code cannot say. The family's shared rules are in the root [`CLAUDE.md`](../../CLAUDE.md).

It does not own what is kept across loads (`@k8ordo/state`), the colour scheme (`@k8ordo/color-scheme`), the pathname, navigation and page views (`@k8ordo/router`, `@k8ordo/framework`), or the clipboard, toasts and overlays (`@k8ordo/ui`). It imports no other `@k8ordo/*` package.

## Commands

```bash
pnpm test        # browser tests only (chromium, firefox, webkit)
pnpm build
pnpm typecheck
pnpm check       # check:write to auto-fix
```

## Why it is built this way

- **Every hook names its system.** There is no `useMount`, `useEffectOnce` or `useHydrated`: they are `useEffect` renamed, against React's no-lifecycle-hooks style, and rendering twice around hydration shifts the layout. What React or the platform already does is not wrapped (ref-callback cleanup, CSS queries, `popover` and `<dialog>`, `use(browser())`); the GUIDE's "What needs no hook" table is that list.
- **A value hook is `useSyncExternalStore` with a server snapshot.** The server snapshot is what both the server and the hydration render read, so hydration never mismatches. `subscribe` is module-level, or memoized on its one option, so React does not subscribe again each render. No value hook reads the browser in an effect and sets state.
- **Callbacks go through `useEffectEvent`.** Only what changes the subscription (`type`, `name`, `ms`, `running`, `key`, and `round` for `useTimeout`) is a dependency, so no hook restarts because a callback changed.
- **The thing attached to comes first, the callback last, and `null` (or `false`) in the first slot stops it.** The order was unified in a major release; that is why `useAnimationFrame`'s `running` is required.
- **Scroll direction keeps one tracker per threshold, reference-counted.** Two components with the same threshold can never disagree. The cost is that the record is forgotten when the last reader leaves, being hidden by `<Activity>` included.
- **`useBroadcastChannel` requires `parse`.** Another tab can run an older deployment or reuse the name. `post` reads the channel through a ref because the effect opens and closes it while `post` is called from handlers.
- **`usePolling`'s interval is `poll`'s return value**, and the next call is scheduled after the previous one resolves, so calls never overlap. `PollingKey` is a primitive so an object built in render cannot restart polling. A failure is stored in state and thrown during render, because an effect cannot throw to an error boundary.
- **A suspending read comes from a cache, never from a store.** `refresh` re-renders readers with a state update, which joins the caller's transition; delivering the new promise through `useSyncExternalStore` would show the fallback even inside a transition. Readers subscribe in a layout effect, in the commit's task: a passive effect runs a task later, and a refresh in that gap would be caught up outside the transition.
- **A resource never loads on the server.** `useResource` calls `use(browser())` first, because a module-level cache on the server would be shared by every request.
- **Only hook modules are `'use client'`.** `defineResource` lives in a module without the directive, so a Server Component's module can define or import a resource, for example to `preload`.
- **`load` runs through `Promise.try`**, so a synchronous throw is cached as a rejection for the key instead of escaping during render.
- **`useFullscreen` puts `<html>` fullscreen and reads "any element".** One element's fullscreen is `element.requestFullscreen()` in a handler. The setter checks `fullscreenElement` first, because `exitFullscreen()` rejects when nothing is fullscreen.
- **The framework keeps this package out of its browser prebundle** (`CLIENT_UNBUNDLED`). Two copies on a page would split the module-level resource caches and scroll trackers.

## Tests

- Browser tests only; there is no node project. `TEST_BROWSER=<engine>` narrows a run to one engine.
- Hydration is tested with `renderToString` and `hydrateRoot` (`serverThenHydrate` in `src/test-support.tsx`), asserting that the recoverable errors are `[]`.
- "Never shows the fallback" is checked against a `MutationObserver` record of every text the container showed, since one look could come before React renders.
- A fullscreen refusal is mocked, because a click's user activation from the previous test lingers for seconds.
- A second `BroadcastChannel` with the same name in the same page stands in for another tab; each test uses a fresh name.
- Behaviour under `<Activity>` and `<StrictMode>` has no test yet; the docs describe what a probe showed.
- Test names state a guarantee, in English. Comments and commits are Japanese, except `docs/` and this file.
