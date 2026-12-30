# Building into files

## A document written into a file keeps the payload it was rendered from.

Under `'static'` `answerHtml` already reads the whole payload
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

## A static page that fails to render stops the build.

Under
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

## A `fallback.tsx` is a shell, and only a build into files has one.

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

## A shell carries its not-found, and shows it in place.

The nearest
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
