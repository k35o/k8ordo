# Deploy

Where each mode's build runs.

## A static build

`vite build` writes `dist/client/`, which any static host serves.

- Each page is `index.html` beside its `index.rsc` payload, plus `404.html` from the `not-found.tsx`, and [`sitemap.xml`](#the-sitemap).
- `_redirects` is written when there are `fallback.tsx` shells. Netlify and Cloudflare read it. The application's own `public/_redirects` is kept inside it.
- `_headers` is written when `headers` is declared: a `/*` rule, then the application's own `public/_headers`.
- `client-files.json` lists each page's scripts and stylesheets, which a client navigation links ahead of the payload.
- The build warns where Cloudflare would read `_redirects` wrongly or past its rule limits.
- `vite preview` serves `dist/client/` as a static host would: a page's other spellings redirected to [its URL](#a-pages-url), the file, a directory's `index.html`, the first `200` rule of `_redirects`, then `404.html`.
- Serve it from a host that sends HTML with a charset, or keep `<meta charSet="utf-8" />` first in `<head>`.

### The sitemap

`sitemap.xml` lists every page the build rendered, at `site`'s origin and under the `base`. It says what each page's own HTML says:

- A page whose `<meta name="robots">` has `noindex` or `none` is left out.
- A page's `<meta property="article:modified_time">` is its `<lastmod>`. A value that is not a date like `2026-01-31` or `2026-01-31T09:00:00Z` stops the build: `framework: sitemap.xml takes a page's last modification from its article:modified_time, a date like 2026-01-31 or 2026-01-31T09:00:00Z, and these say another: /blog/first ("Jan 31, 2026")`.
- With `src/i18n.ts`, a page below a first `[locale]` directory names its URL in every locale that has it, by `hreflang`. The page needs no `<link rel="alternate">` for them.

`redirect.ts`, `route.ts`, shells and `404.html` are not pages, so they are not listed. A `src/routes/sitemap.xml/route.ts` replaces the file with a list of your own. A server build writes no sitemap.

## A server build

`vite build` writes `dist/`, which runs on its own: every dependency is bundled in, so the framework is a dev dependency.

```bash
node dist/server.js
```

- It reads `PORT` (default `3000`) and `HOST` (default `localhost`).
- On `SIGTERM` and `SIGINT` it stops listening, finishes the answers under way and every `waitUntil()` promise, and exits with `0`.
- Files of `dist/client/` are served with `Cache-Control: public, max-age=31536000, immutable` under `/assets/` and `no-cache` otherwise, an `ETag` from their contents, the `.br` or `.gz` copy the build wrote, and byte ranges.
- A page is compressed per request and flushed per chunk, so it streams.
- A handler that throws answers `500 internal error` and is logged.

## `serve`

```ts
import { serve } from '@k8ordo/framework/serve';

function serve(options?: ServeOptions): Promise<Server>;
```

The Node server `dist/server.js` runs, for a server of your own or a test.

| Option | Default       | Description                                     |
| ------ | ------------- | ----------------------------------------------- |
| `dist` | `'dist'`      | The build, resolved from the working directory. |
| `port` | `3000`        | `0` picks a free port.                          |
| `host` | `'localhost'` |                                                 |

It returns `{ port, url, close }`. `close()` resolves once the answers under way are written and every `waitUntil()` promise has settled. A static build is served as a static host, and never through the handler.

## The handler on another runtime

`dist/rsc/index.js` default-exports the handler, `(request: Request, host?: HandlerContext) => Promise<Response>`. Its only Node.js API is `AsyncLocalStorage` from `node:async_hooks`.

```ts
import handler from './dist/rsc/index.js';

Deno.serve((request) => handler(request));
```

- It serves no files. Put `dist/client/` in front of it.
- Pass `{ waitUntil }` as the second argument where the runtime has one. A Worker's `ctx` fits as it is.
- Deno is tested. Other runtimes are not.

## `vercel()`

```ts title="vite.config.ts"
import { vercel } from '@k8ordo/framework/vercel';
import { framework } from '@k8ordo/framework/vite';
import { defineConfig } from 'vite';

export default defineConfig({
  plugins: [
    framework({ mode: 'server', deploy: vercel({ regions: ['hnd1'] }) }),
  ],
});
```

```ts
function vercel(options?: VercelOptions): VercelDeploy;
```

Given to `framework()` as `deploy`, never as a plugin of its own. After `vite build`, the build is also written as `.vercel/output/` for `vercel deploy --prebuilt`.

| Option           | Modes  | Description                                                                                                        |
| ---------------- | ------ | ------------------------------------------------------------------------------------------------------------------ |
| `maxDuration`    | server | The function's limit, in whole seconds, or `'max'`.                                                                |
| `regions`        | server | Where the function runs.                                                                                           |
| `beforeFiles`    | static | Vercel routes tried before any file, and before a page's other spellings are redirected. Passed through unchecked. |
| `beforeNotFound` | static | Vercel routes tried after the files and shells, before `404.html`.                                                 |

- Under a server, the client is static files and one streaming Node.js function answers everything else. `headers` become one route ahead of the rest. `dist/server.js` is still written.
- Under static mode there is no function. Shells are rewrites, `404.html` answers under 404, and a `route.ts` file keeps the `Content-Type` its `GET` answered. `_redirects` is still written, for `vite preview` and `serve`, and the build says nothing of how Cloudflare would read it.
- When the application imports `waitUntil`, the function uses the application's `@vercel/functions`. Without it installed the build stops: `the build for Vercel cannot keep the function running after its answer — on Vercel waitUntil() goes through @vercel/functions, which is not installed here, and this imports waitUntil from @k8ordo/framework/server:` followed by the files.

### Errors

The type of `deploy` refuses an option the mode has nothing for. `framework()` refuses it again when the config loads, as a `TypeError` naming what was given:

- `framework() under mode: 'server' takes no vercel() beforeFiles — the handler answers every URL no file names`
- `framework() under mode: 'static' takes no vercel() maxDuration, regions — a static build deploys no function for them to configure`
- `framework() takes deploy as what vercel() from @k8ordo/framework/vercel returns, and got an object`

`vercel()` itself throws a `TypeError` for a `maxDuration` that is not a whole number of seconds: `vercel() takes maxDuration as a whole number of seconds or 'max', and got 1.5`.

## A page's URL

A page answers at one URL, the one `href` writes: `/about`, never `/about/`.

- `/about/` is redirected to `/about` with a `308`, the search kept. Under a static build `/about/index.html` is too, and `/404.html` answers under 404.
- Only a `GET` or a `HEAD` is redirected. A `redirect.ts` answers `/old/` with its own target.
- A directory of the application's own `public/` with an `index.html` is served at its trailing slash.
- It holds for `vite dev`, `vite preview`, `node dist/server.js`, `serve` and `vercel()`. Another static host decides by its own setting. Cloudflare's default redirects `/about` to `/about/`. Set `assets.html_handling` to `"drop-trailing-slash"` there, unless the application has a `fallback.tsx`: the rules for its shells work with the default only.

## Under a base

With Vite's `base` set to `/docs/`, routes are still written from the root, `href` adds the base, and `pathname` and `usePathname()` leave it out. A URL outside the base is a 404.

## A tab older than the deploy

A page open from before a deploy keeps working:

- A navigation whose payload names another client script becomes a document load.
- HTML from before the deploy, as a tab the browser restores has, may name a client component's script the host no longer serves. The document is loaded again before it hydrates, with the page still on screen, so no `error.tsx` or error boundary sees it. That happens once per deploy in a tab, and not while the browser is offline. If the script still does not load, the page hydrates and the component fails where it renders.
- A navigation to a page whose client component does not load becomes a document load.

## Types

| Type            | Description                            |
| --------------- | -------------------------------------- |
| `ServeOptions`  | `{ dist?, port?, host? }`.             |
| `Server`        | `{ port, url, close }`.                |
| `VercelOptions` | The options of `vercel()`.             |
| `VercelDeploy`  | What `vercel()` returns, for `deploy`. |
| `VercelRoute`   | A route in Vercel's Build Output API.  |
