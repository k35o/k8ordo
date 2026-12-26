# @k8ordo/framework

A React Server Components framework on Vite, where `src/routes/` is the URL space. The same route files build into static files (`mode: 'static'`) or run on a server per request (`mode: 'server'`), and static mode refuses by name whatever needs a request, so what works in `vite dev` works in production.

## Install

```bash
pnpm add react react-dom @k8ordo/field server-only
pnpm add -D @k8ordo/framework @k8ordo/router vite typescript @types/react @types/react-dom @types/node
```

It needs React 19.3 or later, Vite 8.1 or later and Node.js 26.13.1 or later. Install `@k8ordo/router` so the application and the framework share one copy, and import its names from `@k8ordo/framework`. Both are dev dependencies in either mode: a static build is files, and a server build bundles every dependency into `dist/`.

`tsconfig.json` includes the generated `.k8ordo/` and resolves imports as a bundler:

```json
{
  "compilerOptions": { "moduleResolution": "bundler", "jsx": "react-jsx" },
  "include": ["src/**/*.ts", "src/**/*.tsx", ".k8ordo/**/*.ts", "*.ts"]
}
```

## Quick start

```ts title="vite.config.ts"
import { framework } from '@k8ordo/framework/vite';
import { defineConfig } from 'vite';

export default defineConfig({
  plugins: [framework({ mode: 'static', site: 'https://example.com' })],
});
```

```tsx title="src/routes/layout.tsx"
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

```tsx title="src/routes/products/[id]/page.tsx"
import { field } from '@k8ordo/field';
import type { PageProps } from '@k8ordo/framework';

export const params = field.object({ id: field.integer({ min: 1 }) });

export default function ProductPage({
  params: { id },
}: PageProps<'/products/:id'>) {
  return <h1>Product {id}</h1>;
}
```

```ts title="src/routes/products/[id]/paths.ts"
import type { Paths } from '@k8ordo/framework';

const paths: Paths<'/products/:id'> = () => [1, 2, 3];
export default paths;
```

`vite build` writes `dist/client/products/1/index.html` through `3/`, each beside its `index.rsc` payload, and a `sitemap.xml` at `site`'s origin. `id` is the number `1`, not a string. Any other URL is the host's 404.

With `mode: 'server'` and no `site`, `node dist/server.js` renders any id per request, and `/products/abc`, which the declaration refuses, gets the not-found under 404. `paths.ts` is not read.

## Route files

| File            | Answers                                                       | Modes                       |
| --------------- | ------------------------------------------------------------- | --------------------------- |
| `page.tsx`      | its directory's URL                                           | both                        |
| `layout.tsx`    | nothing alone: wraps every page below                         | both                        |
| `loading.tsx`   | shown while a page below loads on a client navigation         | both                        |
| `error.tsx`     | shown inside the layout when a page below throws              | both                        |
| `not-found.tsx` | every URL nothing below answered, and `notFound()`, under 404 | both                        |
| `redirect.ts`   | its URL, with a redirect                                      | both                        |
| `route.ts`      | its URL, with the `Response` its method returns               | both (`GET` only in static) |
| `paths.ts`      | the values of its `[param]` directory                         | static                      |
| `fallback.tsx`  | values of a parameter the build did not write                 | static                      |
| `guard.ts`      | runs before whatever answers below it                         | server                      |

Outside `src/routes/`, the framework also finds these by name:

| File                     | Does                                                              | Modes  |
| ------------------------ | ----------------------------------------------------------------- | ------ |
| `src/document-error.tsx` | shown in place of the document when the root layout itself throws | both   |
| `src/on-error.client.ts` | called with what a component throws as it renders in the browser  | both   |
| `src/on-error.server.ts` | called with what throws as a request is answered                  | server |
| `src/fonts.ts`           | the fonts the site serves, cut to the characters it shows         | both   |
| `src/service-worker.ts`  | the service worker, bundled, served and registered                | both   |

A directory is a URL segment: `[name]` is a param, `[...name]` a rest param (server mode only), and `(name)` a group that adds no segment.

## Rules

- `src/routes/` holds route files only. Components go in `src/components/`, every other module in `src/lib/`.
- Import from `@k8ordo/framework`, never from `@k8ordo/router`. Build every link with `href()`.
- Never edit `.k8ordo/`. The build writes it, and `k8ordo generate` writes it alone.
- A developer's mistake is refused by name, at build time or when the config loads. A visitor's URL that matches nothing, or that a declaration refuses, is a 404.
- Static mode refuses Server Actions, `guard.ts`, `[...name]`, a page's `search` and `@k8ordo/framework/server`, each file named and the refusal ending `this application wants mode: 'server'`.
- A page is a render, not an answer. It reads the request; a guard, a `route.ts` or a Server Action writes the response.
- Read the server's environment from `env`, declared in `src/env.ts`. Never read `process.env`.
- Import an image with `?img` and spread it on an `<img>` with `sizes`. Never write a `srcSet` by hand.
- The Content-Security-Policy is the framework's. Add sources with `framework({ csp })`.

## What it does not own

- The kind, constraints and default of a value: `@k8ordo/field`.
- Matching, links and the pathname hooks: `@k8ordo/router`, re-exported from the root.
- The search string and client state: `@k8ordo/state`. A page exports its page state as `search`, and the framework reads the search with it.
- The locale set and its text: `@k8ordo/i18n`. The framework finds `src/i18n.ts`.
- The colour scheme: `@k8ordo/color-scheme`. The framework places its script and provider from `src/color-scheme.ts`.
- Components and toasts: `@k8ordo/ui`. The framework places its `ToastProvider`.
- MDX: a compiler the application adds as a Vite plugin.
- Per-path headers and CDN rules: the host.

## Reference

- [framework()](references/framework.md): the Vite plugin, its options, the two modes and what static mode refuses
- [Routes](references/routes.md): the `src/routes/` grammar, each route file, titles, what the framework places, `.k8ordo/`
- [Links](references/links.md): `href`, the pathname hooks, `notFound`, prefetching
- [Params](references/params.md): `params` declarations, `paths.ts`, `fallback.tsx` shells, `[locale]`
- [Request](references/request.md): server mode's `guard.ts`, `cookies`, `requestHeaders`, `responseHeaders`, `redirect`, `waitUntil`, `cached`, Server Actions
- [CSP](references/csp.md): the framework's policy, `csp`, `nonce`, `scriptHash`
- [Environment](references/env.md): `src/env.ts`, `env`, `import.meta.env`
- [Fonts](references/fonts.md): `src/fonts.ts`, `defineFonts`, the fonts in a Storybook
- [Images](references/images.md): `?img`, `sizes`, the images in a Storybook
- [Service worker](references/service-worker.md): `src/service-worker.ts`, its types, Trusted Types, taking it away
- [Deploy](references/deploy.md): static hosts, `serve`, `dist/server.js`, other runtimes, `vercel()`
- [Testing](references/testing.md): testing a built handler, `serve`, `resetFramework`
