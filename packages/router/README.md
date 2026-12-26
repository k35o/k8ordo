# @k8ordo/router

The pathname of the URL, owned by one route table: the pattern types, the matching, the links and the page changes all come from `defineRoutes`.

Pages name a pattern as a string, and the table's `Register` augmentation checks it, so a link to a pattern the table lacks is a type error and no page imports the table. A plain `<a>` changes the page over the Navigation API, with the scroll position, focus and `finished` handled. It runs in any Vite application, and `@k8ordo/framework` is built on it.

Like every [k8ordo](https://ordo.k8o.me) package it assumes React 19 and Server Components, uses only what has reached Baseline newly available, and ships no polyfills.

- Documentation: https://ordo.k8o.me/router
- Reference: [docs/GUIDE.md](docs/GUIDE.md), shipped inside this package

## Installation

```bash
pnpm add @k8ordo/router @k8ordo/field
```

## Peer Dependencies

<!-- peers -->

| Package         | Version | Required | Needed for                                                                      |
| --------------- | ------- | -------- | ------------------------------------------------------------------------------- |
| `@k8ordo/field` | ^6.1.0  | yes      | the kind of a param, which `@k8ordo/framework` reads into `Register`'s `params` |
| `react`         | ≥19.3.0 | yes      | `<Router>` and the hooks                                                        |
| `react-dom`     | ≥19.3.0 | yes      | `BrowserPathname` (`browser()`)                                                 |
| `typescript`    | ≥7.0.0  | optional | the shipped type declarations                                                   |
| `@types/react`  | ≥19.3.0 | optional | the shipped type declarations                                                   |

<!-- /peers -->

## Quick Start

```ts
// src/routes.ts
import { defineRoutes } from '@k8ordo/router';

export const routes = defineRoutes({
  '/': Home,
  '/products/:id': ProductPage,
  '/*': NotFound,
});

declare module '@k8ordo/router' {
  interface Register {
    routes: typeof routes;
  }
}
```

```tsx
// src/main.tsx
import { Router } from '@k8ordo/router';
import { createRoot } from 'react-dom/client';

import { routes } from './routes';

createRoot(document.querySelector('#root')!).render(<Router routes={routes} />);
```

```tsx
// src/pages/product-page.tsx
import { href, useParams } from '@k8ordo/router';

export function ProductPage() {
  const { id } = useParams('/products/:id');
  return <a href={href('/')}>Back from product {id}</a>;
}
```

## AI Agent Documentation

The docs ship inside the package, so an agent reads the version you installed. Point your agent at them from your project's `CLAUDE.md` or `AGENTS.md`:

```markdown
Route with `@k8ordo/router`. Before changing the route table, links or
navigation, read `node_modules/@k8ordo/router/docs/GUIDE.md`.
```

| What                 | Where                                          |
| -------------------- | ---------------------------------------------- |
| Guide (entry point)  | `node_modules/@k8ordo/router/docs/GUIDE.md`    |
| Docs index for LLMs  | `docs/llms.txt` · https://ordo.k8o.me/llms.txt |
| Reference on the web | https://ordo.k8o.me/router/reference           |

## License

MIT License - see [LICENSE](https://github.com/k35o/k8ordo/blob/main/LICENSE) for details.
