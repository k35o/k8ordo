# Answering a request

## Only a page that declared it reads the search.

A page exporting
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

## `loading.tsx` is the router's `loading`.

The generator puts it on its
branch (a page with one becomes a branch of its own, and a root one makes
the root a branch); the router makes it a `<Suspense>` in the stack, after
the layout and the `error` boundary. Nothing keys it: a page change under
one already showing keeps the page, as every page change does, and the
router's `usePendingPathname()` is what says one is under way.

## `error.tsx` is the router's `error`; `redirect.ts` holds its place in the table.

The generator puts an error file on its branch (a page with an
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

## A guard answers or adds, never rewrites.

`guard.ts` is a slot of the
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

## `waitUntil()` hands the host a promise that cannot reject, and the handler's second argument is the host.

The handler is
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

## What `cached()` keeps is loaded in no request.

The answer is handed to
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

## A `route.ts` holds its place in the table and answers outside it.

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

## A page's `notFound()` is its answer, and a document waits for it.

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

## The application is told of a failure once, beside the log.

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

## A reader giving up is not a failure.

A render whose stream is cancelled
— a visitor who left, a navigation overtaken — reports everything still
pending to its `onError`, with whatever reason the host gave (Node's
`Premature close`, Bun's "aborted without a reason", Deno's "resource
closed"). `noticeCancel` (`runtime/cancel.ts`) wraps the payload and the
HTML so the cancel is told first: the RSC render's controller is aborted,
which its `onError` already ignores, and the SSR render's `onError` stays
quiet. A render that failed while its reader was still there is reported.

## No route file is handed the request.

A page, a layout and a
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

## The handler owns the methods.

A page answers `GET`, `HEAD` and `POST`,
and anything else with a `405` and `Allow` (a `route.ts` answers what it
exports, a `redirect.ts` `GET` and `HEAD`) — here, not in `@k8ordo/framework`'s
`serve`, because a host that calls the built handler directly has no
`serve` in front of it. `HEAD` gets a `null` body: a not-found is answered
before anything renders, and a page runs only as far as its own component,
which may say `notFound()`; its render is aborted, not streamed. Static mode only ever
sends `GET`.

## One pattern walk.

`declaredPatterns(tree)` is the order the matcher
tries patterns — pages and redirects, literals before params, params
before a rest param, the catch-all last in its branch — and everything that asks "which URLs does
this site have" reads it: the shadow check here, `answeringPatterns` in
`@k8ordo/framework`'s static mode, which tells the catch-alls apart by
`kind`. `decodePathname` is likewise the one
decoding both modes use before a pathname may name a file.
