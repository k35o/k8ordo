# Navigating in the browser

## The browser holds no route table.

`runtime/app-router.tsx` claims every
same-origin URL and learns from the answer; anything that is not a payload
(`runtime/is-payload.ts`) becomes a document load (`loadDocument()`, which
the router hands to the browser before the URL commits), which is also the
recovery path when a render fails. The client router's "unmatched pathnames
are not intercepted" does not apply here.

## A redirect answers a payload request as a payload.

`fetch` follows a
`3xx` to an answer that is not a payload, and the navigation would become a
document load after the URL had moved. So `redirect.ts` and a guard's
`redirect()` answer a payload request with `200` and a payload carrying
only `redirect` (the field a Server Action's answer already has), the
cookies and headers beside it kept, and `load` answers
`redirectTo(payload.redirect)`, which the router follows before the URL
commits. A static build writes that payload beside the redirect's page.

## A page has one URL.

The table matches `/about/` as `/about`, so the
handler redirects a read of the first to the second (`308`, the search
kept), as `href` spells it. It does so before the guards and whether or not
a route matched, since a static host redirects before it knows; a
`redirect.ts` still answers first, sparing a hop. A pathname with an empty
segment, a backslash or a control character is not redirected: a browser
reads `//evil.test` in a `Location` as another site.

## A server edit under `vite dev` reloads the payload, not the document.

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

## A page rendered per request is used once, briefly, and never across an action; a page written into a file is kept.

`app-router.tsx` listens on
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

## A static build's client files are linked as the payload is asked for.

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

## A tree carries the pathname it is the page of.

`Applied` holds it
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

## A Server Action's answer is not applied once a navigation has been.

The answer is the page the action was posted from, re-rendered, and it
waits for its client components and what the page awaits outside a
`<Suspense>`; applied after a navigation it would put the page left
behind under the URL gone to. `answerAction` compares how many trees
navigations (and `vite dev`'s reload) have applied with the count taken
as the action was sent, and only hands back the value when they differ.
Answers do not count, so actions called in a row apply in turn.
`runtime/streaming.page.test.ts` holds both.

## A tree once applied keeps its request.

A payload is applied before a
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

## A tree is rendered once the client components it names have loaded.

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

## A payload names the client it was rendered for.

`Payload.client` is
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

## A client component that would not load is answered with a document load.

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
