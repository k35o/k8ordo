# @k8ordo/router

The pathname of the URL, owned by one route table. From `defineRoutes` come the pattern types, the matching, the links and the page changes, over the Navigation API and URLPattern, so a plain `<a>` changes the page without a document load and a link to a pattern the table lacks is a type error.

## Install

```bash
pnpm add @k8ordo/router @k8ordo/field
```

It needs React 19.3 or later and Vite, whose `import.meta.env.BASE_URL` the links and the matching read. A client-rendered application also needs a server that answers every pathname of the table with its `index.html`, which Vite's dev server and `vite preview` do. Under `@k8ordo/framework`, import these names from `@k8ordo/framework` instead: the framework renders the table from your route files.

## Quick start

```ts title="src/routes.ts"
import { defineRoutes } from '@k8ordo/router';

import { Home } from './pages/home';
import { NotFound } from './pages/not-found';
import { ProductPage } from './pages/product-page';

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

```tsx title="src/main.tsx"
import { Router } from '@k8ordo/router';
import { createRoot } from 'react-dom/client';

import { routes } from './routes';

const root = document.querySelector('#root');
if (root === null) throw new Error('#root is missing');
createRoot(root).render(<Router routes={routes} />);
```

```tsx title="src/pages/product-page.tsx"
import { href, useParams } from '@k8ordo/router';

export function ProductPage() {
  const { id } = useParams('/products/:id');
  return (
    <>
      <h1>Product {id}</h1>
      <a href={href('/')}>Home</a>
    </>
  );
}
```

On `/products/42`, `id` is `'42'`. Clicking the link changes the page without loading a document, and `/nowhere` renders `NotFound`. `href('/prodcts/:id', …)` is a type error, because the table has no such pattern.

## Parts

| Question                       | API                                 |
| ------------------------------ | ----------------------------------- |
| Which pathnames exist          | `defineRoutes`                      |
| What is on screen              | `<Router>`, `<Outlet>`, `useParams` |
| The URL of a pattern           | `href`, `bindParams`                |
| Where the browser is           | `usePathname`, `matchPath`          |
| Whether a pattern is on screen | `useMatch`                          |
| Where a page change is going   | `usePendingPathname`                |
| A page change from code        | `navigation.navigate(href(…))`      |
| Asking before a page is left   | `useConfirmLeave`                   |
| Each page the visitor is shown | `usePageView`                       |

## Rules

- One table, written from the root, and one `Register` augmentation in the application.
- Pages never import the table. They name a pattern as a string, and `Register` checks it.
- Declaration order decides which entry matches. There is no ranking by specificity.
- A mistake in the table is refused when the module loads, with the pattern and the rule it breaks.
- A URL the table does not match is the browser's: a document load, and the server's 404.
- A page change is `navigation.navigate(href(…))` or a plain `<a>`. There is no `<Link>` and no `navigate` wrapper.
- A link is built with `href`. Never compare a pathname with `href(…)`; ask `matchPath` or `useMatch`.
- A path written as a string, `<a href="/products">`, is checked by nothing. `@k8ordo/lint`'s `router` preset reports one.
- `<Router>` renders in the browser only, once per document. Mount it with `createRoot`.

## What it does not own

- The search string, history-entry state and the fragment as data: `@k8ordo/state`.
- The kind of a param, such as a number or an enum: `@k8ordo/field`, read by `@k8ordo/framework`.
- Server rendering, route files, the 404 status and redirects: `@k8ordo/framework`.
- Data loading: `use()` and `<Suspense>` in a client application, the server under the framework.
- The locale: `@k8ordo/i18n`. A shared segment such as `:locale` is filled by `bindParams`.
- Animations: React's `<ViewTransition>`. The router only names each page change's transition types.
- Form submissions that carry a body: the browser and the server.

## Reference

- [Route table](references/route-table.md): `defineRoutes`, the pattern grammar, branches, `match` and `matchAll`
- [Rendering](references/rendering.md): `<Router>`, `<Outlet>`, `useParams`, branch `error` and `loading`, `notFound`
- [Links](references/links.md): `href`, `bindParams`, `withBase`
- [Location](references/location.md): `usePathname`, `useMatch`, `matchPath`, `usePendingPathname`
- [Navigation](references/navigation.md): which navigations change the page, `finished`, scroll, focus, back and forward, transition types
- [Leaving a page](references/leaving.md): `useConfirmLeave`
- [Page views](references/page-views.md): `usePageView`
- [Types](references/types.md): `Register`, the pattern and params types
- [Host](references/host.md): `@k8ordo/router/host`, `useInterceptedNavigation`, `redirectTo`, `loadDocument` and `HostProvider`, for building a host of your own
- [Testing](references/testing.md): `resetRouter`, and testing pages that navigate
