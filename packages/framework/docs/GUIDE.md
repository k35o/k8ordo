# @k8ordo/framework

Turns `src/routes/` into an application of React Server Components, built
with Vite, that runs with or without a server: `mode: 'static'` renders every
page at build time and needs no server, and `mode: 'server'` renders per
request on one. The routes, the boundaries and the request handler are the
same in both.

Like every k8ordo package it assumes React 19 and Server Components, uses only
what has reached Baseline newly available, and ships no polyfills or legacy
fallbacks.

The framework is deliberately strict. Its constraints are not there to make
things quick; they are there so the structure of an application — where its
URLs live, where its execution boundaries are — stays in a form that can be
checked rather than remembered.

## Choosing a mode

The question is whether the application needs the request. If it does, it
wants `mode: 'server'`; if it does not, `mode: 'static'`. The route grammar,
the boundaries and the request handler are the same in both: the handler is
called for each route at build time instead of once per request.

Switching takes more than changing `mode`. Towards `mode: 'server'`:

- drop `site`, which it refuses, and no `sitemap.xml` is written — the
  policy becomes a header, signed with the answer's nonce, and an inline
  script of the application's is signed with `nonce()` rather than named by
  hash in `csp`,
- run the build with `node dist/server.js`, or hand its request handler to
  a host of your own ([Running and deploying](references/deploy.md)).

A `fallback.tsx` and a `paths.ts` may stay: server mode renders every value
with its page and reads neither. Their placement is still checked, so a
misplaced one fails either build.

Towards `mode: 'static'`:

- add `site`, the origin the site is served from,
- give every parameter's directory a `paths.ts` that returns its values —
  and, for values the build cannot know, put a `fallback.tsx` beside the
  page
  ([Values the build did not write](references/params.md#values-the-build-did-not-write)),
- remove what static mode refuses (below).

|                                 | `mode: 'static'`                             | `mode: 'server'`                               |
| ------------------------------- | -------------------------------------------- | ---------------------------------------------- |
| What ships                      | `dist/client/`, files any static host serves | `dist/`, run with `node dist/server.js`        |
| A route with parameters         | its values returned by a `paths.ts`          | any value, arriving with the request           |
| A value no `paths.ts` returns   | `404.html`, or a `fallback.tsx`'s shell      | rendered by its page                           |
| A URL nothing answers           | the host serves `404.html`                   | the application answers with a real 404        |
| `redirect.ts`                   | written as a page that sends the visitor on  | answered with `307` / `308`                    |
| `route.ts`                      | written as the file its `GET` answers        | answers every method it exports                |
| Server Actions (`'use server'`) | refused                                      | a form posts to one                            |
| `guard.ts`                      | refused                                      | runs before a request is answered              |
| Reading the request             | refused, with `@k8ordo/framework/server`     | `cookies()` and `requestHeaders()`             |
| A page exporting `search`       | refused                                      | receives the search, parsed                    |
| `@k8ordo/framework/server`      | refused                                      | `cookies()`, `redirect()`, `nonce()`, …        |
| Content Security Policy         | a `<meta>`, inline scripts allowed by hash   | a header, inline scripts signed with `nonce()` |

### What static mode refuses

Under `mode: 'static'` there is no request, so nothing that answers one can
be built. The build does not leave such code to fail quietly in production:
it refuses it by name, every offending file of a kind at once. What the route
files declare — a `[...name]` directory, a `guard.ts`, a page's `search`, a
`route.ts`'s methods — is refused before anything is compiled; the `@k8ordo/framework/server` imports
and `'use server'` modules only after compiling, which is what finds them.
So a build stopped by the first can stop again on the second.

```
static build cannot ship Server Actions — a file cannot receive one, and these declare 'use server':
  src/lib/guestbook.ts
this application wants mode: 'server'
```

The same refusal, with the same last line, is said for:

- a module importing `@k8ordo/framework/server` (`import type { … }` is
  erased before the build sees it, and passes; `import { type … }` stays
  behind as an import of the module under `verbatimModuleSyntax`, and is
  refused),
- a `'use server'` module,
- a `guard.ts`,
- a `[...name]` directory, whose pathnames only a request names
  ([Rest parameters](references/routing.md#rest-parameters)),
- a page that exports `search`,
- a `route.ts` that exports any method but `GET`.

```
static build cannot answer a request — a file is written once for every visitor, and these import @k8ordo/framework/server:
  src/lib/session.ts
this application wants mode: 'server'
```

The build names the application's own modules. A dependency it leaves
external — one installed in `node_modules` — is not compiled, so its import
of `@k8ordo/framework/server` is not seen; what is refused there is the call
— `cookies()`, `requestHeaders()`, `responseHeaders()`, `nonce()`,
`waitUntil()` — and the
page or `route.ts` that made it fails to build.

A `route.ts` or a page that re-exports with `export * from` is refused as
well: the build reads a route's methods and a page's `search` by name, and
`export *` names none.

`vite dev` is a running server that would accept the POST and run the
guard, so it says the same thing, naming the module the moment it is
compiled. Code that works in development and does nothing in production
would be the worst of the two.

## Getting started

```bash
pnpm add react react-dom server-only
pnpm add -D @k8ordo/framework @k8ordo/router vite typescript @types/node @types/react @types/react-dom
```

`@k8ordo/router` is a required peer: the framework is built on it, and the
application and the framework have to share one copy. Install it, but import
from `@k8ordo/framework`, which re-exports what an application needs.
`server-only` is what marks a module the client may never reach
([Execution boundaries](references/boundaries.md#server-only-modules)).

The framework and the router are dev dependencies in either mode: the build
bundles what the application runs, so nothing reads them once it is built.
A server of your own that imports `@k8ordo/framework/serve` is the one
exception, and puts the framework in `dependencies`
([Running and deploying](references/deploy.md#running-the-build)).

```ts
// vite.config.ts
import { framework } from '@k8ordo/framework/vite';
import { defineConfig } from 'vite';

export default defineConfig({
  plugins: [framework({ mode: 'static', site: 'https://example.com' })],
});
// or framework({ mode: 'server' })
```

The framework writes the route table and its types into `.k8ordo/`,
including the `Register` augmentations an application would otherwise write
by hand — the table's, and `@k8ordo/i18n`'s when `src/i18n.ts` exports the
locale set by the name `locales`. Add it to `include` in `tsconfig.json` as
a glob, `.k8ordo/**/*.ts` (an entry naming only the dot-directory leaves its
files out), and `href()`'s paths and a page's `params` are typed, and with
that export every message's locales. The generated files import without file
extensions, so they resolve under `moduleResolution: "bundler"`, as Vite
does. A fresh clone has no `.k8ordo/` until `vite dev` or `vite build`
writes it, or `k8ordo generate`, which writes it and builds nothing — what
CI runs before `tsc`
([The generated files](references/routing.md#the-generated-files)).
Without it, or with `include` missing the glob, nothing passes unchecked:
every pattern is a type error saying `no route table is registered`, every
message `no locale set is registered`, and every name read from `env`
`no server declaration is registered`.

```tsx
// src/routes/layout.tsx — no directive, so this is a Server Component
import type { LayoutProps } from '@k8ordo/framework';

export default function RootLayout({ children }: LayoutProps<'/'>) {
  return (
    <html lang="en">
      <head>
        <meta charSet="utf-8" />
      </head>
      <body>{children}</body>
    </html>
  );
}
```

```tsx
// src/routes/page.tsx
export default function HomePage() {
  return <h1>hello</h1>;
}
```

`src/routes/` holds route files and nothing else. Components go in
`src/components/`, and every other module — Server Actions, form and state
definitions, data, helpers — in `src/lib/`
([Routing](references/routing.md#routes)).

```bash
vite dev     # renders per request, with Fast Refresh (the framework brings
             # React's plugin)
vite build   # static: dist/client/ is the site
             # server: dist/, run with node dist/server.js
```

How a build is served — `node dist/server.js`, the hosts other than
Node.js, a static host — is in [Running and deploying](references/deploy.md).

The root layout renders `<html>` and `<body>`: the framework has no document
template of its own, because a template you cannot see is a template you
cannot change.

**The root layout names the encoding too.** A static host may send `text/html`
with no charset, and a browser reading the page as anything but UTF-8 garbles
the text outside ASCII. Under the
[policy](references/csp.md#static-mode-hashes-in-a-meta) the payload script
then no longer matches its hash and is refused, so the page never hydrates. `<meta charSet="utf-8" />` holds whatever the host
sends.

**The root layout is the document, and hydration checks all of it.** Anything
that rewrites the HTML on the way to the browser — a CDN that inlines web
fonts, obfuscates email addresses, or defers scripts — changes a tree React
is about to reconcile, and hydration fails on the difference. The way to be
unaffected is to give such a service nothing to rewrite: serve the assets from
the same origin rather than linking them from another one.

### `vite dev` under static mode

`vite dev` runs the handler per request in either mode, and writes no files.
Under `mode: 'static'` that makes it not quite the build: a `redirect.ts`
answers with a `307` (`308` when `permanent`) rather than a page that sends
the visitor on, an unknown URL gets the handler's 404 rather than the host's
`404.html`, and a page whose Server Component throws answers a `500`
carrying the thrown message, where the build would stop.

A parameter's value is answered as the build's host will answer it. One a
`paths.ts` returns renders with its page. One none returns gets the shell
where a `fallback.tsx` stands beside the page, and the not-found otherwise,
and `vite dev` says so once per pattern. It asks the `paths.ts` files again
when a request names a value it does not hold, so a value the data has
gained since renders without a restart
([Parameters](references/params.md#under-vite-dev-and-under-server-mode)).

`vite preview` after a static build serves it as a static host does: the
files in `dist/client/`, the rewrites in its `_redirects`, and `404.html`
under a `404`. It never calls the handler, so a page is the file the build
wrote, with its Content-Security-Policy `<meta>`
([Serving a static build](references/deploy.md#serving-a-static-build)).

## Browser targets

A build is aimed at the browsers that ship every feature Baseline has newly
available. The framework gives their versions to the client environment's
`build.target` and to the CSS's `build.cssTarget` and
`css.lightningcss.targets`. It reads them from `baseline-browser-mapping` as
browserslist's `baseline newly available` does, so they move with the data
each release of the framework carries.

Vite's own default is an older, fixed set (Chrome 111, Safari 16.4), for
which Lightning CSS rewrites what those browsers lack: `light-dark()` into
variables resolved where each custom property is declared, so a `.dark`
below `<html>` no longer darkens what it holds, and `:dir(rtl)` into
`:lang()` selectors, which do not follow `dir`.

An application that sets `build.target`, `build.cssTarget` or
`css.lightningcss.targets` keeps what it set: the framework fills in only
what is unset, and `build.target` stands for the CSS too, as it does in
Vite. The code the `rsc` and `ssr` environments build keeps Vite's own
target, since a server reads it.

## The entries

The package is split by where the code runs.

- `@k8ordo/framework` — what the application's own code imports:
  `bindParams`, `notFound`, `isNotFound`, `usePathname`,
  `usePendingPathname`, `useMatch`, `matchPath`, `usePageView`,
  `normalizePathname`, `withBase`, and the types `PageProps`,
  `LayoutProps`, `RouteContext`, `ErrorProps`, `BoundParams`,
  `BoundHref`, `MatchablePattern`, `MatchOptions`, `PageView` and the
  `Registered*` types, re-exported from `@k8ordo/router`; `href`, the
  router's with `[locale]` filled in by the current locale
  ([Parameters](references/params.md)); and the two types of its own a route
  file of either mode is written against: `Paths` (a `paths.ts`) and
  `RedirectTarget` (a `redirect.ts`). `useParams` is not among them: it
  reads a `<Router>` the framework never renders, and a page receives
  `params` as a prop instead. What an application declares to the framework
  — a route file's `params`
  ([Parameters](references/params.md#parameters-with-a-declaration)) and the
  `server` and `client` that `src/env.ts` exports — is built with `field`
  from `@k8ordo/field`, a required peer; this package exports no `field`.
- `@k8ordo/framework/vite` — `framework()`, and `scriptHash()`, the hash
  of an inline script of the application's for the `csp` option
  ([Content Security Policy](references/csp.md#static-mode-hashes-in-a-meta)),
  with the types of the options: `FrameworkOptions`, `StaticOptions`,
  `ServerOptions` and `ContentSecurityPolicy`. For `vite.config.ts` only:
  it loads Vite.
- `@k8ordo/framework/server` — server mode only. What code inside the
  request handler imports: `cookies()` and `requestHeaders()`, which every
  route file and Server Action reads the request through, `responseHeaders()`,
  `redirect()`, `nonce()`, `waitUntil()`, and the types `Guard`,
  `GuardContext`, `Cookies`, `CookieOptions`, `CookieScope` and
  `HandlerContext`.
- `@k8ordo/framework/env` — `env`, the server's environment as the
  `server` declaration in `src/env.ts` read it, in either mode, its type
  `Env`, and `Register`, which the generated `.k8ordo/` augments. Code the
  request handler runs reads it; a module the browser loads importing it is
  refused ([Environment variables](references/env.md)).
- `@k8ordo/framework/serve` — `serve`, the Node.js server for a build: what
  `dist/server.js` runs, for a server of your own to import, and the types
  `ServeOptions` and `Server`. A static build
  it serves as a static host does, its `_redirects` applied.
- `@k8ordo/framework/vercel` — `vercel()`, the plugin that writes a build
  of either mode for Vercel, and the types `VercelOptions` and
  `VercelRoute`. Under static mode it also takes routes of your own,
  `beforeFiles` and `beforeNotFound`.
- `@k8ordo/framework/generated` — what the generated `.k8ordo/` files
  import. Not for code written by hand.
- `@k8ordo/framework/testing` — `resetFramework()`, which forgets what the
  framework keeps on `globalThis` between tests ([Testing](#testing)).
- `k8ordo generate` — the package's command, run in the application's
  directory: writes `.k8ordo/` from its Vite config and builds nothing, for
  `tsc` where a build cannot run
  ([The generated files](references/routing.md#the-generated-files)).

`/server` needs nothing from Node but `AsyncLocalStorage`, so it goes
wherever the handler goes, and `/serve` is apart from it for that reason.
Neither loads Vite, so a server of your own runs from an install without
dev dependencies.

## The options

`framework()` takes `mode`, which is required, and `reactCompiler`,
`headers` and `csp`, in either mode. The route files always live in `src/routes/`.
Any other key
stops the config as it loads, naming the keys the mode takes — a
`vite.config.js` is never type-checked, and a key spelt wrong would
otherwise do nothing:

```
framework() takes no reactcompiler — under mode: 'static' it takes mode, reactCompiler, headers, csp, site
```

`reactCompiler: true` compiles the client components with React Compiler —
the Rust one, `oxc-transform-react`, through `@vitejs/plugin-react`'s
`compiler` — in `vite dev` and in the build. Install it beside the framework
as a dev dependency, in the range the package's README gives under Peer
Dependencies. Without it, `vite dev` and `vite build` stop as soon as they
read the config, with React's plugin's own error
(`React Compiler requires the optional …`), which names
`react({ compiler: true })`: the option the framework sets for you. Only
what runs in the browser is compiled; Server Components, and the HTML a
client component renders on the server, are left as written.

`headers` is one set of response headers every answer carries, whatever
answered it — a page, a file of the build, a `404`, a redirect: sent by
`vite dev`, `vite preview` and `serve`, added by the handler to its own
answers under `mode: 'server'`, and written into `_headers` (and `vercel()`'s
routes) for a static host. A header a `guard.ts` or a `route.ts` set under
the same name wins
([Headers on every response](references/deploy.md#headers-on-every-response)).

`csp` is what the application adds to the Content-Security-Policy the
framework writes on every page: directives and their sources, each laid over
the framework's own, which allows its scripts — by the answer's nonce
under a server, by hash in a file — and no plugin or `<base>`, leaving
styles alone ([Content Security Policy](references/csp.md)).

One more describes files, so only `mode: 'static'` takes it — passing it
with `mode: 'server'` is a type error:

- `site`, required — the origin the site is served from,
  `https://example.com`, with no path (Vite's `base` says where under it).
  The build asks for every page and `route.ts` under it, so it is the
  origin of the `request.url` a `route.ts` reads, and writes
  `sitemap.xml`, listing every page it rendered at that origin. A
  `route.ts` that writes `sitemap.xml` is the application's own list, and
  the build leaves the file to it
  ([Routing](references/routing.md#under-static-mode)). A value that is not
  an origin stops the config as it loads.

## Preferences

Where a visitor's preference is kept follows from who acts on it. There are
three cases, and each has one place:

- **It only changes how the page looks** — a colour scheme, a writing mode.
  The browser applies it, and the server never needs it: keep it with
  `@k8ordo/state`'s `defineLocalState`, and put it on `<html>` before the
  first paint with an inline script that reads it through `inlineRead()`
  ([A script of the application's that runs before the first paint](references/csp.md#a-script-of-the-applications-that-runs-before-the-first-paint)).
  The same code runs under both modes. `@k8ordo/color-scheme` is this
  case, and the framework places its script and provider from
  `src/color-scheme.ts`
  ([What the framework places](references/routing.md#what-the-framework-places)).
- **The server answers by it** — a guard that sends the visitor elsewhere, a
  form that sets it without JavaScript, HTML that differs with it. The
  density in `@k8ordo/state`'s cookie examples is here for the second
  reason: it only changes the look, but a form without JavaScript sets it,
  and the Server Action receiving that form can write a cookie, not
  localStorage. Keep it in a cookie with `defineCookieState`, under
  `mode: 'server'`. The framework seeds every page's states with the
  request's cookies that a cookie state wrote, so `useAppState` renders the
  visitor's value from the first render and the default never flashes; a guard,
  a `route.ts` or a Server Action reads `def.parseCookies(cookies())` and
  writes `cookies().set(...def.cookie(patch, cookies()))`; the browser
  writes through `useAppState`'s `update()`
  ([Guards, cookies and the request](references/guards.md)). Under
  `mode: 'static'` there is no request, and the cookie renders its default
  until the page hydrates.
- **The language.** A page's language is its URL's; what is kept is the
  choice for `/`, the one URL without a locale. It is a plain cookie of the
  application's own, which the language switcher writes with
  `cookieStore.set` and `/` hands to `@k8ordo/i18n` as `chosen` — a
  `guard.ts` under server mode, an effect in front of
  `navigator.languages` under static mode (`@k8ordo/i18n`'s guide, "The `/`
  page"):

  ```ts
  // src/routes/(home)/guard.ts — server mode
  const guard: Guard<'/'> = ({ request }) => {
    redirect(
      href('/:locale', {
        locale: locales.negotiateRequest(request, {
          chosen: cookies().get('locale'),
        }),
      }),
    );
  };
  ```

  It is not a cookie state: nothing renders it, and the tag needs no
  declaration — negotiation checks it against the set and falls through when
  it is not one.

## Testing

What needs no request — a module under `src/lib/`, a client component —
is an ordinary module, tested as one. What answers a
request is tested through the handler the build wrote, the same function a
host calls:

```ts
// after `vite build` under mode: 'server'
import handler from '../dist/rsc/index.js';

const response = await handler(new Request('https://example.test/account'));
expect(response.status).toBe(303); // the guard sent the visitor to sign in
expect(response.headers.get('location')).toBe('/login');
```

A module reading `env` from `@k8ordo/framework/env` is tested the same
way: the handler is what reads the environment against `src/env.ts`, and
outside it `env` throws.
A guard, a `route.ts` and a Server Action are tested this way rather than
called by hand: `cookies()`, `responseHeaders()`, `requestHeaders()`,
`nonce()` and `waitUntil()` belong to a request in progress, and outside
one they throw `… needs a request`. For a real HTTP round trip — the
`Set-Cookie` a browser would store, a compressed answer — `serve()` from
`@k8ordo/framework/serve` runs the build on `port: 0`, a free port, and
`close()` stops it ([Running the build](references/deploy.md#running-the-build)).
A static build is tested by the files it wrote under `dist/client/`, or
served the same way, as a static host serves them.

A test that runs the framework in its own process — a dev server it starts
with Vite's `createServer`, a static build, a document it hydrates — leaves
two values on `globalThis` behind: the environment handed to the handler,
and the pathname a document rendered for another URL is hydrated as, which
`@k8ordo/i18n`'s `text()` reads in place of the URL. `resetFramework()`
from `@k8ordo/framework/testing` forgets both; call it once what the test
started has stopped:

```ts
import { resetFramework } from '@k8ordo/framework/testing';

afterEach(async () => {
  await server.close();
  resetFramework();
});
```

## References

Each topic has a reference of its own. Read the one the task needs:

- [Routing](references/routing.md): the `routes/` grammar and what the build
  refuses, how a page answers and streams, where a script that has to run
  before the first paint goes, `loading.tsx`, `route.ts`, the generated
  `.k8ordo/` files, titles, and fetching the next page ahead.
- [Parameters](references/params.md): typing parameters with a
  `params` declaration, what a refused value becomes, and, under
  static mode, returning a parameter's values from the `paths.ts` in its directory and answering the
  values it does not return with a `fallback.tsx`.
- [Errors and redirects](references/errors.md): `error.tsx`, what fails a
  static build, `notFound()` and `not-found.tsx`, and `redirect.ts`.
- [Execution boundaries](references/boundaries.md): `'use client'`,
  components that need a browser, `server-only` modules, and the search —
  `@k8ordo/state`'s, or handed to a page that exports `search`.
- [Server Actions](references/actions.md): server mode only. `'use server'`,
  what an action may read and write, the page context it runs in, forms
  before JavaScript, and ending with `redirect()`.
- [Guards, cookies and the request](references/guards.md): server mode
  only. `guard.ts`, `responseHeaders()`, `cookies()`, `waitUntil()` for
  work after the answer, and reading the request from a page.
- [Content Security Policy](references/csp.md): the policy the framework
  writes, what `csp` adds to it, the nonce under server mode and hashes
  under static mode, and an application's own script that runs before the
  first paint, under both.
- [Environment variables](references/env.md): `src/env.ts`, its `server`
  and `client` declarations, `env` and the public variables in
  `import.meta.env`, the types generated for both, and when each mode
  reads them.
- [Running and deploying](references/deploy.md): what a static build
  writes, the rewrites that reach its shells on each host, `serve` and
  `vite preview`, the request handler on other runtimes, `vercel()`, a tab
  opened before a deploy, and serving under Vite's `base`.
