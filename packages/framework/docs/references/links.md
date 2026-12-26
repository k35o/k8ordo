# Links

The router's names an application imports from `@k8ordo/framework`, the framework's `href`, and fetching the next page ahead.

## `href`

```ts
import { href } from '@k8ordo/framework';

href('/:locale/products/:id', { id: 42 });
```

The router's `href`, with `[locale]` filled by the current locale when `src/i18n.ts` exports `locales`.

- In the browser the current locale is the one the URL names; on the server, the one the request's params declaration accepted.
- Pass `locale` to link to another locale: `href('/:locale', { locale: 'en' })`.
- A param a page declares as a number takes a number.
- It returns a URL with Vite's `base` in front.
- Without a locale set nothing is bound, and it is the router's `href`.

Its errors are the router's: `href: "/products/:id" needs a value for ":id"`, and the others in `@k8ordo/router`'s Links reference.

## Re-exported from `@k8ordo/router`

| Name                 | What it does                                                                        |
| -------------------- | ----------------------------------------------------------------------------------- |
| `bindParams`         | Makes an `href` that leaves out the params a function supplies.                     |
| `matchPath`          | The params of a pathname under a pattern, or `null`. Works in a Server Component.   |
| `useMatch`           | `matchPath` on the pathname of the page on screen.                                  |
| `usePathname`        | The current pathname, without the base. Never the search.                           |
| `usePendingPathname` | The pathname a page change is loading, or `null`.                                   |
| `useConfirmLeave`    | Asks the visitor before they leave a page with something to lose.                   |
| `usePageView`        | Calls back each time a page is shown.                                               |
| `notFound`           | Throws, so the nearest `not-found.tsx` answers under 404.                           |
| `isNotFound`         | Whether a caught error is `notFound()`'s.                                           |
| `withBase`           | Puts Vite's base in front of a path outside the table, such as a file in `public/`. |

Types: `ErrorProps`, `PageView`, `MatchablePattern`, `MatchOptions`, `BoundParams`, `BoundHref`, `RegisteredPattern`, `RegisteredNavigablePattern`, `RegisteredParams`.

The types route files are written with are the framework's own: `PageProps`, `LayoutProps`, `RouteContext`, `RedirectTarget` (see [Routes](routes.md)), `RegisteredPageParams` and `Paths` (see [Params](params.md)).

`Router`, `Outlet`, `useParams` and `defineRoutes` are withheld: the framework renders the table itself, and a page receives `params` as a prop. Under a `fallback.tsx` shell, `usePathname` and `useMatch` wait for the browser, so put them under a `<Suspense>`.

## Fetching the next page ahead

The client runtime fetches a page's payload when a pointer moves onto a link, a link takes focus, or a press starts on one. Any `<a>` counts, a component library's included. The fetch loads the page's client components and their stylesheets too.

- Only a link a click would load in place is fetched: same origin, under the base, no `download`, no `target` other than `_self`, and not the page on screen.
- Under static mode with a touch screen (`(pointer: coarse)`), the links on screen are fetched too, once the document's `load` event has fired: each link that stays on screen for a second, one at a time, at low priority.
- Under static mode a fetched page is kept for every navigation to it, back and forward included, up to the 50 used most recently.
- Under a server a fetched page is used once, by a navigation that starts within 30 seconds. A Server Action's answer drops every fetched page.

To stop it for a link, mark it or any element around it with `data-k8ordo-prefetch="false"`. The nearest element carrying the attribute decides:

```tsx
<nav data-k8ordo-prefetch={false}>
  <a href={href('/reports')}>Reports</a>
  <a data-k8ordo-prefetch href={href('/')}>
    Home
  </a>
</nav>
```

Under a server each fetch is a render, which is the reason to mark a link to an expensive page. A Server Component's stylesheet fetched ahead applies only once its page is visited; until then Chromium logs that a preloaded file was not used, once per file. A client component's applies to the page on screen as soon as it is fetched.

## A tab older than the deploy

Every payload names the client script it was rendered for. A navigation whose payload names another script, from a deploy the tab predates, becomes a document load.
