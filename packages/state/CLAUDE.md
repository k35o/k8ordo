# Agent guide — packages/state

`@k8ordo/state` owns application state that lives in a place: the URL, a history entry, the fragment, Web Storage, a cookie or memory. Its API and behaviour are documented in [`docs/`](docs/GUIDE.md), shipped in the package; this file holds what the code cannot say. The family's shared rules are in the root [`CLAUDE.md`](../../CLAUDE.md).

It does not own field declarations (`@k8ordo/field`), the pathname, the base path or intercepting navigations (`@k8ordo/router`, `@k8ordo/framework`), showing a visitor a refusal (`@k8ordo/form`), or getting the request on the server (`StateSeed`, or the framework).

## Commands

```bash
pnpm test        # unit (node) + page (node; going back in a top-level page via Playwright) + browser (chromium, firefox, webkit, over HTTPS)
pnpm build
pnpm typecheck
pnpm check       # check:write to auto-fix
```

## Why it is built this way

- **Definitions are pure; stores live in the browser.** Nothing touches `navigation`, `location`, Web Storage, `document.cookie` or `cookieStore` at import time. The store is created by the first `useAppState`, in a registry keyed by place and key, because that is what survives an HMR re-evaluation. For the same reason a duplicate key is not refused: HMR registers the key again on every edit, and a warning would fire each time.
- **A definition brings its own store** (`store/kind.ts`). `useAppState` imports no store, so a module that defines only a local state does not carry the URL codec or the cookie store. `src/chunks.test.ts` bundles a module per place and reads what each loads.
- **The first render reads the request from a seed, never a prop.** One `RequestSeed` above the tree (contracts' `RequestSeedContext`) replaces an initial value handed to every call. `StateSeed` has no directive so it runs in a Server Component and keeps only the `k8ordo-state.` cookies, since the rest of the request would be written into the page.
- **`update()` shows at once and writes in a microtask.** The echo is read through the fields with the same salvage an arrival gets, so no render shows a value a field refuses. A value a URL cannot spell throws from `update()` before the batch is touched, because the usual caller ignores the handle and would never see a rejection.
- **URL writes keep 100 ms apart.** WebKit refuses a document's navigations past 200 in ten seconds (`QuotaExceededError`, measured: the 201st fails). The budget is the document's, so `lastUrlWrite` is module-level, and `dispose` resets it for tests. A push is never held back.
- **A pending batch is rebuilt from live values.** `sync` and `onStorage` lay the unwritten patch over fresh values, and `flush` builds its target from live values plus the patch, never the snapshot. Without both, a neighbouring store's synchronous `currententrychange` rolls the batch back. The "combo" browser test guards it.
- **Cookie writes run one at a time and hold off re-reading.** A second batch that read the cookie before the first write landed would overwrite the first batch's fields; a `change` event arriving mid-write shows a value older than the echo.
- **Nothing is written to the URL while a page change loads.** The router leaves a push or replace's URL on the page on screen until the next page has loaded and says so through contracts' `startPageChange`. A write then would be a navigation calling the change off, so `update()` settles without writing, a batch still waiting is dropped with an `AbortError`, and the store reads the URL again when the change ends.
- **A page state reads the URL of the tree it renders in.** An intercepting router commits the URL before the next tree is on screen, and a traversal before it has loaded, so the store freezes the values of the pathname being left for anything still subscribed there (`TreePathname`). An `update()` from a tree being left writes nothing: the write would load the next page again with values that never showed.
- **A page store also listens to `popstate`.** WebKit, in a document it read again after coming back from another origin, sends no `currententrychange` for a traversal to an earlier entry.
- **Dropping the fragment is not a fragment navigation.** WebKit reports it with `hashChange` true and `destination.sameDocument` false and loads a document unless it is intercepted, which is why contracts' `routerIntercepts` reads both.
- **Refused Web Storage is not an error on screen.** A blocked area and a throwing `getItem` take one road (`areaOf`). A row the store could not read is never overwritten with defaults, and a row `migrate` cannot read is left for a fixed `migrate` to retry.
- **A versioned row is `[version, values]`.** The array can never be mistaken for an unversioned row, which is always an object. Write-back of a migrated row never happens during a render, where stores are created. Session state takes no version by design.
- **A cookie state is written `SameSite=Lax`.** The Cookie Store API's default `Strict` drops the cookie from the first request arriving from another site, which is exactly where the server render would show the defaults. Reads use `document.cookie` because `useSyncExternalStore` needs a synchronous snapshot.
- **`cookie()` lays the patch over the request's cookie.** Filling the fields the patch leaves out with defaults would reset every other value the visitor saved.
- **`href()` adds no base.** The router's `href()` put the base on the URL; adding it here carried it twice. Keep it the one way to put state on a URL.
- **`@k8ordo/router` is an optional peer with no import.** The two meet only through contracts (`TreePathname`, `routerIntercepts`); the peer range makes a package manager warn about a mismatched pair.

## Tests

- Browser tests play the router with `mountPageUrl()` (the `./testing` entry). Without it, `navigation.navigate()` in Vitest's iframe is a cross-document load that kills the runner.
- Going back is tested in `traversal.page.test.ts`, never in the browser tests: inside Vitest's iframe, Firefox runs a traversal's handler twice and then loses `currentEntry`.
- The browser tests run over HTTPS (`@vitejs/plugin-basic-ssl`): the Cookie Store API always sets `Secure`, and WebKit drops a `Secure` cookie from `http://localhost`. HTTPS puts Vite on HTTP/2, which resets an unread request stream; the config drains every GET (`drainRequests`) so Firefox does not fail a module load.
- The `storage` event fires only in other tabs, so a test simulates a foreign write with `setItem` and a dispatched `StorageEvent`. The cookie `change` event fires in this tab too, so a test's own `cookieStore.set()` is the foreign write.
- Test names state a guarantee, in English. Comments and commits are Japanese, except `docs/` and this file.
