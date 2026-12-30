# The document: HTML, hydration and policy

## Under a server, a page's request seeds its states' first render.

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

## Hydration reads the payload the HTML was rendered from.

`runtime/entry.ssr.tsx` injects the RSC stream into the HTML and
`runtime/entry.browser.tsx` reads it back; nothing refetches on load, which
is what lets a prerendered `404.html` come alive.

## A file carries its payload in one script.

`rsc-html-stream` writes a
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

## Both entries render the same root.

`useId` derives an id from where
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

## The SSR graph holds no browser Flight client.

`@vitejs/plugin-rsc/browser`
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

## The HTML render reads the payload, and walks it before rendering.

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

## A script in `<head>` comes before the stylesheets.

React writes what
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

## The framework places a concern's script and provider.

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

## A static page's HTML says which client modules its payload named, and which stylesheets its Server Components link.

What the RSC render kept
for the HTML render to link (above), the HTML answer says in
`CLIENT_DEPS_HEADER`, and the framework's build lists it in
`CLIENT_FILES_PATH` ([`navigation.md`](navigation.md)): one entry per module, its `deps` as the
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

## HTML rendered for another pathname is hydrated as rendered, then rendered where the browser is.

That is `404.html`, rendered once under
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

## Hydration starts once the stream is on screen.

`entry.browser.tsx`
waits for `whenRevealed()` (`runtime/revealed.ts`): no Suspense boundary
still marked `$?` or `$~` in the document. A boundary hydration meets
before React has moved it in is one React renders again on the client as
soon as a context above it changes, and the server's copy of what it
hoisted (a `<title>`) stays behind. The cost is the page responding later
than its shell paints, and a background tab hydrating when it is shown.
It then waits for the client components the page renders (see [`navigation.md`](navigation.md)).

## A document's page is in place in its HTML.

`watchPage` renders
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

## The framework signs its own inline scripts, and writes the policy that allows them.

Every request's scope holds a fresh nonce (`withRequest`,
128 random bits); `renderHtml` hands it to React's SSR (`nonce`: the
bootstrap module and React's inline scripts), to the SSR Flight client (its
preloads), and to `rsc-html-stream` (the payload written into the HTML).
`answerHtml` puts `Content-Security-Policy` on every document it answers
per request — under a server, and under `vite dev` in either mode —
`defaultPolicy` (`runtime/csp.ts`: `script-src` by that nonce and
`'strict-dynamic'` — `'self'` where `vite dev` answers for static mode, as
the file will have, so a script its page may not load is refused before the
build — `'unsafe-eval'` under `vite dev`, `object-src` and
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
