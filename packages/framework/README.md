# @k8ordo/framework

A React Server Components framework on Vite, where `src/routes/` is the URL space and the same route files run with or without a server.

`framework({ mode: 'static' })` builds every route into files any static host serves; `framework({ mode: 'server' })` renders per request with `node dist/server.js`. Static mode refuses by name whatever needs a request — a Server Action, a guard, the request API — in the build and in `vite dev`. Route params are `@k8ordo/field` declarations, links are typed `href()` calls, and every page carries a Content-Security-Policy the framework writes.

Like every [k8ordo](https://ordo.k8o.me) package it assumes React 19 and Server Components, uses only what has reached Baseline newly available, and ships no polyfills.

- Documentation: https://ordo.k8o.me/framework
- Reference: [docs/GUIDE.md](docs/GUIDE.md), shipped inside this package

## Installation

```bash
pnpm add react react-dom @k8ordo/field server-only
pnpm add -D @k8ordo/framework @k8ordo/router vite typescript @types/react @types/react-dom @types/node
```

## Peer Dependencies

<!-- peers -->

| Package                | Version           | Required | Needed for                                                            |
| ---------------------- | ----------------- | -------- | --------------------------------------------------------------------- |
| `@k8ordo/field`        | ^6.1.1            | yes      | the declarations of a route's params and `src/env.ts`                 |
| `@k8ordo/router`       | ^6.1.1            | yes      | routing, re-exported by the framework                                 |
| `react`                | ≥19.3.0           | yes      | rendering                                                             |
| `react-dom`            | ≥19.3.0           | yes      | rendering                                                             |
| `vite`                 | ≥8.1.0            | yes      | the build (`framework()` is a Vite plugin)                            |
| `@k8ordo/state`        | ^6.1.1            | optional | a page that exports its page state as `search`                        |
| `@k8ordo/i18n`         | ^6.1.1            | optional | `src/i18n.ts`, whose locale set the generated `Register` names        |
| `@k8ordo/color-scheme` | ^6.1.1            | optional | `src/color-scheme.ts`, whose script and provider the framework places |
| `@k8ordo/ui`           | ^6.1.1            | optional | the `ToastProvider` the framework places around every page            |
| `oxc-transform-react`  | ≥0.152.0 <0.157.0 | optional | `reactCompiler: true` (React Compiler)                                |
| `@vercel/functions`    | ^3.0.0            | optional | `waitUntil()` on Vercel, under `deploy: vercel()`                     |
| `sharp`                | ^0.35.0           | optional | images imported with `?img`, which it converts                        |
| `subset-font`          | ^2.6.0            | optional | `src/fonts.ts`, whose fonts it cuts                                   |

<!-- /peers -->

## Quick Start

```ts
// vite.config.ts
import { framework } from '@k8ordo/framework/vite';
import { defineConfig } from 'vite';

export default defineConfig({
  plugins: [framework({ mode: 'static', site: 'https://example.com' })],
});
```

```tsx
// src/routes/layout.tsx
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
  return <h1>Hello</h1>;
}
```

`vite build` writes `dist/client/index.html`. Include `.k8ordo/**/*.ts` in `tsconfig.json` for the generated types.

## AI Agent Documentation

The docs ship inside the package, so an agent reads the version you installed. Point your agent at them from your project's `CLAUDE.md` or `AGENTS.md`:

```markdown
This application runs on `@k8ordo/framework`. Before adding or changing a
route file, read `node_modules/@k8ordo/framework/docs/GUIDE.md`.
```

| What                 | Where                                          |
| -------------------- | ---------------------------------------------- |
| Guide (entry point)  | `node_modules/@k8ordo/framework/docs/GUIDE.md` |
| Docs index for LLMs  | `docs/llms.txt` · https://ordo.k8o.me/llms.txt |
| Reference on the web | https://ordo.k8o.me/framework/reference        |

## License

MIT License - see [LICENSE](https://github.com/k35o/k8ordo/blob/main/LICENSE) for details.
