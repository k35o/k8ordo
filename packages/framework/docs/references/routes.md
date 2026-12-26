# Routes

`src/routes/` is the URL space: its directories are the pathnames, and its files are what answers them.

## The grammar

- A directory is a URL segment of letters, digits and `. _ ~ -`. A `_`-prefixed name is a segment too, not a private folder.
- `[name]` is a param, `/:name`.
- `[...name]` is a rest param, `/:name+`: one segment or more, never the parent's own URL. It is the last directory of its path. Server mode only.
- `(name)` is a group. It adds no segment, and gives the pages inside a layout of their own.
- Files and directories whose name starts with `.` are skipped.
- Every other file in `src/routes/` is a problem. There is no optional param.

Patterns are matched in a fixed order: literals before params, a param before a rest param, and `not-found.tsx` last in its branch.

### Errors

Every problem is reported at once, under `framework: routes/ is not a valid pathname space:`, one line per file, and nothing is generated while any stands:

- `routes/ holds only page.tsx, layout.tsx, not-found.tsx, error.tsx, redirect.ts, guard.ts, route.ts, loading.tsx, fallback.tsx, paths.ts — move "button.tsx" out of routes/`
- `"[1id]" is not a valid param directory — use [name] with a letter or underscore first`
- `"products" cannot both render page.tsx and redirect — keep one` (likewise for `route.ts`)
- `":id" is already taken by an ancestor — params must be unique within a path`
- `declares no route — every directory needs a page.tsx (or a redirect.ts or route.ts) somewhere below it`
- `"/about" is already declared by (marketing)/about/page.tsx — route groups do not separate URLs`
- `"<pattern>" can never match — "<pattern>" (<file>) is declared first and answers it`
- `framework: the route files live in src/routes/, and <dir> does not exist`

## `page.tsx`

The default export is the page, a component taking `PageProps<'<pattern>'>`.

```tsx title="src/routes/products/[id]/page.tsx"
import type { PageProps } from '@k8ordo/framework';

export default function ProductPage({
  params,
  pathname,
}: PageProps<'/products/:id'>) {
  return <h1>Product {params.id}</h1>;
}
```

- `params` is typed by the [params declarations](params.md) along its directories. `pathname` is the page's path, without Vite's `base`.
- `export const params = field.object({ … })` declares how the page reads its params.
- `export { listState as search } from '../../state'` hands the page the search, read by that page state's `parseUrl`. `search` is the definition itself, a `definePageState` from `@k8ordo/state` that declares `url` fields. Server mode only. The page renders again on a navigation that changes only the search.
- A page answers `GET`, `HEAD` and `POST`, the last for Server Actions. Any other method gets `405`.
- Each page is loaded when a request reaches it, so the client components and CSS it imports load only with it.
- CSS once loaded is never taken out. What an earlier page loaded, and the client components' CSS that [fetching a link ahead](links.md#fetching-the-next-page-ahead) loaded, apply to every page the tab moves to, until a document loads.
- In `<head>`, every Server Component's stylesheet comes before every client component's, the root layout's first, in either mode and however the page was reached. Where order alone decides between two rules, the client component's applies.
- The order among the client components' stylesheets is not guaranteed. A static file lists them in the order the render named them, and a client navigation appends each as it loads, so no override between two of them may depend on it.
- Under a server, a client component a prop only holds in a `Map`, a `Set`, a promise, an iterator, an async iterable or a `ReadableStream`, and nothing renders, has its CSS and JS linked in no HTML but that of the request that first loads its module in the process. The browser loads them once it reads the payload.
- No route file receives the request as a prop. Read it with `cookies()` and `requestHeaders()` (server mode).

### Errors

- `search: a page exports <kind> as search, which takes the page state itself, as definePageState from @k8ordo/state returns it`, for anything else, the `url` fields alone included.
- `search: a page exports a page state with no url fields as search, which has nothing of the search to read`

The generated table refuses both as a type error.

## `layout.tsx`

Wraps every page below its directory. It takes `LayoutProps<'<prefix>'>`: `params` as strings, whatever it declares, `pathname` and `children`.

- The root layout renders the document: `<html>`, `<head>` and `<body>`. There is no template.
- Write `<meta charSet="utf-8" />` first in `<head>`. A static host may send HTML without a charset, and a page read in another encoding fails its CSP hashes and never hydrates.
- A layout's `params` export applies to every page below it, and must be in a Server Component file.
- What a layout imports, every page below it loads. Import CSS every page needs in the root layout.

## `loading.tsx`

Shown while a page below suspends on a client navigation, inside the layout. A document, and a static file, is written with the page in place once it is ready, never with the fallback.

## `error.tsx`

Shown in place of what is below when it throws as it renders, inside the layout. A `'use client'` component taking `ErrorProps`, `{ error, reset }`.

- A server render has no error boundaries. A throw inside a `<Suspense>` leaves the rest standing, and the browser renders `error.tsx` after hydration.
- Without one, a failed client navigation falls back to a document load.

## `src/document-error.tsx`

Shown in place of the whole document when what no `error.tsx` stands above throws in the browser: the root layout, or a provider the framework places. A component taking `ErrorProps` that renders `<html>` itself.

```tsx title="src/document-error.tsx"
import type { ErrorProps } from '@k8ordo/framework';

export default function DocumentError({ reset }: ErrorProps) {
  return (
    <html lang="en">
      <body>
        <h1>Something went wrong.</h1>
        <button onClick={reset} type="button">
          Load the page again
        </button>
      </body>
    </html>
  );
}
```

- `reset` loads the document again.
- Without the file, React removes everything on screen.
- It renders in the browser alone. Under a server, a root layout that throws as it is rendered there answers `500`.
- Every page loads it with the entry, so keep it small. It stands outside the providers the framework places.

## `src/on-error.client.ts` and `src/on-error.server.ts`

Where the application is told of what failed, to send it wherever it keeps its errors. The framework finds each file and calls its default export. It still logs what it logged without them.

```ts title="src/on-error.client.ts"
import type { ClientErrorHandler } from '@k8ordo/framework';

const onError: ClientErrorHandler = (error, { recovered }) => {
  if (recovered) return;
  navigator.sendBeacon('/errors', String(error));
};

export default onError;
```

```ts title="src/on-error.server.ts"
import type { ServerErrorHandler } from '@k8ordo/framework';

import { report } from './lib/report.server';

const onError: ServerErrorHandler = (error, { request }) =>
  report(error, new URL(request.url).pathname);

export default onError;
```

- The client's is called once for each error a component throws as it renders in the browser, whether an `error.tsx` caught it or nothing did. `recovered` is `true` when React rendered again and the visitor saw no failure, as after a hydration mismatch.
- The server's is called once for each error a guard, a `route.ts`, a Server Action or a render throws, and for each `waitUntil()` that rejects. The host is kept running until the promise it returns settles.
- `redirect()` and `notFound()` are answers, and neither is told of them.
- An error thrown while the server rendered reaches the browser too, with a `digest` and, in production, without its message. Leave out what has one to count it once.
- What an event handler or a timer throws is the window's `error` event, not a render's.
- Both are called under `vite dev`. Leave out what `import.meta.env.DEV` says.
- What a handler throws is logged, and changes no answer and no page.
- Static mode refuses `src/on-error.server.ts`: `framework: src/on-error.server.ts is told of what fails as a request is answered, and a static build answers none, so nothing would ever call it — this application wants mode: 'server'`.

## `not-found.tsx`

Answers every pathname nothing below its directory answered, under 404, and is what `notFound()` renders from a page, a guard or a `route.ts`.

- It receives its layouts' params as strings.
- Under static mode only one may exist, written as `404.html`: `a static host answers every unknown URL from one file, so only one not-found.tsx can be represented — this table declares /*, /blog/*`.
- `404.html` is written in the default locale, even from a `not-found.tsx` under `[locale]`. JavaScript then renders its client components in the locale the URL names, so a visitor without it reads the default locale's text whatever the URL.

## `redirect.ts`

Answers its URL with a redirect, before any guard.

```ts title="src/routes/old/redirect.ts"
import type { RedirectTarget } from '@k8ordo/framework';

export default '/products' satisfies RedirectTarget;
```

- The default export is a path of the table, or a URL on another origin, or `{ to, permanent }`. Write `satisfies RedirectTarget`; without it an object's `to` widens to `string` and the generated check fails.
- A target may name the answering pattern's params: `/:locale/posts/:id`. They are filled as the URL spelled them. A table path gets the base in front.
- Under a server, `GET` and `HEAD` get `307`, or `308` with `permanent`. Other methods get `405`.
- Under static mode the build writes a page that refreshes to the target, and a payload naming it beside the page. `vite dev` answers `307` or `308` in either mode.
- A client navigation follows it before the URL commits, in the navigation's one history entry: a payload request is answered with a payload naming the target, under `200`. A target on another origin is loaded as a document.
- A param the target names that the pattern does not have is a type error in the generated table: `redirect.ts: :locale has no value under /old`.

## `route.ts`

Answers its URL with a `Response`, for the methods it exports.

```ts title="src/routes/feed.xml/route.ts"
import type { RouteContext } from '@k8ordo/framework';

export function GET({ request }: RouteContext<'/feed.xml'>) {
  return new Response(feedOf(new URL(request.url).origin), {
    headers: { 'Content-Type': 'application/rss+xml' },
  });
}
```

- It exports any of `GET`, `HEAD`, `POST`, `PUT`, `PATCH`, `DELETE` and `OPTIONS`, each taking `RouteContext<'<pattern>'>`, `{ request, params }`.
- Under a server, `HEAD` falls back to `GET` without the body, and a method it does not export gets `405`. Guards run first. It may write cookies and headers, and `redirect()` answers `303`. There is no same-origin check.
- Under static mode only `GET` is allowed. The build calls it once per pathname and writes the body as a file at the pathname, `dist/client/feed.xml`. It must answer `200`. It is not a page and is not in the sitemap. A `route.ts` at `sitemap.xml` replaces the build's sitemap.
- Under static mode a `route.ts` cannot sit at `/`, above written pathnames, or at a file the build writes itself.
- `route.ts: GET answers with a Response, and this one returned something else` (`TypeError`).

## `guard.ts` and `paths.ts`, `fallback.tsx`

`guard.ts` runs before whatever answers below it, in server mode: see [Request](request.md). `paths.ts` and `fallback.tsx` give a parameter's values under static mode: see [Params](params.md).

## Titles and metadata

There is no metadata API: React 19 hoists a `<title>`, `<meta>` or `<link>` rendered anywhere into `<head>`. Each page renders its own `<title>`, and the root layout renders none. Two titles on screen are two, not a fallback.

## What the framework places

The root layout writes none of these:

- **`src/i18n.ts`**, when the application depends on `@k8ordo/i18n` and the file exports `locales`: every environment loads it before the application, `[locale]` is read with `locales.params`, `href` fills `[locale]`, and the generated `Register` types every message.
- **`src/color-scheme.ts`**, when the application depends on `@k8ordo/color-scheme` and the file exports `colorScheme`: its script first in `<head>`, signed for the page's CSP, its provider around the page, and `suppressHydrationWarning` on `<html>`.
- **`@k8ordo/ui`**, when the application depends on it: its `ToastProvider` around every page.
- **`@k8ordo/state`**, under a server: the request's search and its `k8ordo-state.*` cookies, so a page or cookie state renders the visitor's value from the first render.

A file that exists without the export is warned about once.

## MDX

The framework compiles no MDX. Add a compiler ahead of `framework()`:

```ts title="vite.config.ts"
import { framework } from '@k8ordo/framework/vite';
import mdx from '@mdx-js/rollup';
import { defineConfig } from 'vite';

export default defineConfig({
  plugins: [
    { enforce: 'pre', ...mdx() },
    framework({ mode: 'static', site: 'https://example.com' }),
  ],
});
```

An `.mdx` module's default export is a Server Component. CSS it imports reaches the pages that render that component, as a `.tsx` module's does. A module that only exports a table of components carries no CSS to a page.

## `.k8ordo/`

The generated route table and type wiring, git-ignored. `vite dev`, `vite build` and `k8ordo generate` write it when it changes.

- `routes.gen.ts` holds the table, and checks every route file against the types `@k8ordo/framework` exports for it, so a mistyped param is a type error there.
- `images.gen.d.ts` types an import with [`?img`](images.md).
- `register.gen.ts` augments the router's `Register` with the table and the params a link takes, the framework's own with the search a page reads, and `@k8ordo/i18n`'s and `@k8ordo/framework/env`'s when they apply.
- `vite build` does not type-check. Run `tsc` to see a prop mismatch.
- Without it, or with `tsconfig.json` not including it, every pattern is a type error that says `no route table is registered`.
