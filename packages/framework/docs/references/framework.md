# framework()

The Vite plugin that makes an application, and the two modes it runs in.

## `framework`

```ts
import { framework } from '@k8ordo/framework/vite';

function framework(options: FrameworkOptions): PluginOption[];
```

Returns the framework's plugins, React's Vite plugin and the RSC plugin among them. An application adds neither of those itself.

### Parameters

| Name              | Type                     | Description                                                                                                                                       |
| ----------------- | ------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------- |
| `mode`            | `'static' \| 'server'`   | Required. `'static'` builds every route into files; `'server'` renders per request.                                                               |
| `site`            | `string`                 | Static mode only, and required there. The origin the site is served from, like `https://example.com`, with no path.                               |
| `reactCompiler`   | `boolean`                | Compiles the client environments with React Compiler. Needs `oxc-transform-react` installed. Defaults to `false`.                                 |
| `headers`         | `Record<string, string>` | One set of headers on every response, whatever answers it. Defaults to `{}`.                                                                      |
| `csp`             | `ContentSecurityPolicy`  | Sources added to the framework's Content-Security-Policy. See [CSP](csp.md).                                                                      |
| `actionBodyLimit` | `number`                 | Server mode only. The bytes a Server Action's body may take, files included. Defaults to `1024 * 1024`. See [Request](request.md#server-actions). |
| `deploy`          | `VercelDeploy`           | Where the build is also written for: `vercel()`. Its options must fit the mode. See [Deploy](deploy.md#vercel).                                   |

### Behavior

- The options are checked when the config loads, because a `vite.config.js` is never type-checked. A key the mode does not take throws, naming the keys it does.
- `site` is read as a URL: `https://Example.com:443` is accepted, and its origin is used. It is the origin of every request the build makes, so of `request.url` in a `route.ts`, and of `sitemap.xml`'s URLs.
- Where under the origin the site sits is Vite's `base`, which must be a path from the root, like `/docs/`.
- The client build targets the browsers that ship Baseline newly available, unless the application sets `build.target`, `build.cssTarget` or `css.lightningcss.targets` itself. Vite's older default would rewrite `light-dark()` and `:dir()`.
- `reactCompiler` compiles only what runs in the browser. Server Components stay as written.
- The client build puts what every page loads in at most two files: the entry's and the frame's (the client components of every `layout.tsx`, `error.tsx` and `loading.tsx`). An application's own `manualChunks` is ignored in the client environment, and a `codeSplitting` group of its own takes a module from those two only with a `priority` above `2`.

### Errors

All are `TypeError`s thrown when the config loads:

- `framework() needs mode: 'static' or 'server', and got 'spa'`
- `framework() takes no reactcompiler — under mode: 'static' it takes mode, reactCompiler, headers, csp, deploy, site`
- `framework() under mode: 'static' needs site, the origin the site is served from, like 'https://example.com' — and got none`. The last part names what is wrong: `'<v>' is not a URL`, `'<v>' has a path, /blog — where under the origin the site sits is Vite's base`, a query, a fragment, a protocol other than `http:` or `https:`, or an `@`, which no origin has (the value is then not quoted).
- `framework() under mode: 'server' takes no site — only mode: 'static' writes files for it to describe`
- `framework() takes actionBodyLimit as a whole number of bytes, like 4 * 1024 * 1024, and got '4mb'`
- `framework() takes headers as an object of names and values, sent with every response`, and refusals of a header name, an empty value, a control character, or a name given twice in two spellings.
- `framework() cannot add the "csp" it was given to the page's Content-Security-Policy:`, followed by one line per problem.
- `framework() under mode: 'static' takes no vercel() maxDuration — a static build deploys no function for it to configure`, the same for `regions`, and `framework() under mode: 'server' takes no vercel() beforeFiles — the handler answers every URL no file names`, the same for `beforeNotFound`. The type of `deploy` refuses these too.
- `framework() takes deploy as what vercel() from @k8ordo/framework/vercel returns, and got an object`
- `framework: the pages are served under Vite's base, so base has to be a path from the root, like '/docs/' — got './'`
- `reactCompiler: true` without `oxc-transform-react` fails with `@vitejs/plugin-react`'s own error.

## The two modes

|                                                                                        | `mode: 'static'`                             | `mode: 'server'`                        |
| -------------------------------------------------------------------------------------- | -------------------------------------------- | --------------------------------------- |
| What ships                                                                             | `dist/client/`, files any static host serves | `dist/`, run with `node dist/server.js` |
| A param's values                                                                       | what `paths.ts` returns                      | any value a request names               |
| A value not written                                                                    | `404.html`, or a `fallback.tsx` shell        | rendered by its page                    |
| A URL with a trailing slash                                                            | the host's setting; `vercel()` redirects it  | redirected to the URL without it        |
| An unknown URL                                                                         | the host serves `404.html`                   | the not-found, under 404                |
| `redirect.ts`                                                                          | a page that refreshes to the target          | `307`, or `308` when `permanent`        |
| `route.ts`                                                                             | the file its `GET` answers                   | every method it exports                 |
| Server Actions, `guard.ts`, `[...name]`, a page's `search`, `@k8ordo/framework/server` | refused                                      | work                                    |
| Content-Security-Policy                                                                | a `<meta>` per page, with hashes             | a header, with a nonce per answer       |
| What the build renders                                                                 | every page, once                             | no page                                 |

The request handler, `dist/rsc/index.js`, is the same function in both modes. A static build calls it once per page and writes what it answers.

### What static mode refuses

Each refusal starts with `framework:`, and all but the last end with `this application wants mode: 'server'`. `vite build` names every file of its kind at once, and `vite dev` one at a time, the moment it compiles the module:

- `framework: static build cannot answer a request — a file is written once for every visitor, and these import @k8ordo/framework/server:`
- `framework: static build cannot ship Server Actions — a file cannot receive one, and these declare 'use server':`
- `framework: static build cannot run guard.ts — a file has no request to guard, and these are guards:`
- `framework: static build cannot write a [...name] directory — it answers a pathname of any depth, which only a request names, and these are:`
- `framework: static build cannot hand a page the search — a file is the same for every search, and these pages export search:`
- `framework: static build writes a route.ts as the file its GET answers, and a file cannot answer another method — these export one:`
- `framework: src/on-error.server.ts is told of what fails as a request is answered, and a static build answers none, so nothing would ever call it`
- `framework: static build reads a route.ts's methods and a page's search by name, and export * names none of them — these re-export another module whole:`, which ends with `name what they export, as export { GET } from '../../lib/feed' does`

`import type` from `@k8ordo/framework/server` is erased and passes. A dependency whose `dependencies` or `peerDependencies` list `@k8ordo/framework` is compiled with the application, so its import is named the same way, under `node_modules/`. A dependency imported only by one that does not list it is loaded by Node with a copy of `@k8ordo/framework/server` of its own: the build does not name it, and its `cookies()`, `requestHeaders()`, `responseHeaders()` and `nonce()` fail as if called outside a request. A page or a `404.html` that throws as it renders stops the build: `framework: static build could not render /products/2 — see the error above`.

## `scriptHash`

```ts
import { scriptHash } from '@k8ordo/framework/vite';

function scriptHash(text: string): Promise<string>;
```

The `'sha256-…'` source of an inline script's text, quotes included, with line breaks hashed as a browser parses them. See [CSP](csp.md).

## `k8ordo generate`

```bash
pnpm exec k8ordo generate
```

Writes `.k8ordo/` from the Vite config in the working directory, as `vite build` does when it begins, and builds nothing. No `paths.ts` runs and no page's data is read, so a CI job with no database can write the types for `tsc`. Its success is not the build's: what static mode refuses is not checked.

- Without `framework()` in the config: `k8ordo generate: the Vite config in <root> does not use framework() from @k8ordo/framework/vite, so there is nothing to generate`, exit code `1`.
- With problems in `src/routes/`: the build's message, nothing written, exit code `1`.

## Types

| Type                    | Description                                             |
| ----------------------- | ------------------------------------------------------- |
| `FrameworkOptions`      | `StaticOptions \| ServerOptions`, told apart by `mode`. |
| `StaticOptions`         | `mode: 'static'`, `site`, and the shared options.       |
| `ServerOptions`         | `mode: 'server'` and the shared options.                |
| `ContentSecurityPolicy` | `Readonly<Record<string, readonly string[]>>`.          |
