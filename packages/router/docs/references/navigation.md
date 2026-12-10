# Navigation

What happens when the visitor follows a link, goes back or forward, or code calls `navigation.navigate()`. There is no API here: `<Router>` does all of it, and so does `@k8ordo/framework`'s runtime.

## Which navigations are handled

A navigation is handled in the client when all of these hold:

- `event.canIntercept` is true: the destination is same-origin, among other conditions the browser checks.
- It is not a move to a fragment within the document. Dropping a fragment, `/p#a` to `/p`, is handled.
- It is not a download. A link with `download` is left alone.
- It is not a reload.
- It carries no form body. A GET form is handled; a POST form without JavaScript is the browser's.
- The table matches the destination's pathname, under the base.

Anything else is a document load. A `/*` entry matches every pathname under the base, a link to `/report.pdf` included, so mark such a link `download`.

## Page change and state change

- **A different pathname** is a page change. The next page loads in the background, then replaces the current one.
- **The same pathname** is a state change, such as a new search written by `@k8ordo/state`. Nothing loads or remounts, and focus and scroll stay. "The same" means the page on screen, not the address bar, which commits before the next page arrives.
- **Back or forward within one page** renders what the page shows for that entry, then restores its position.

## `finished`

`navigation.navigate(…).finished` resolves when the next page is committed, before the browser paints it.

```tsx
const [isPending, startTransition] = useTransition();

function save() {
  startTransition(async () => {
    const product = await createProduct();
    await navigation.navigate(href('/products/:id', { id: product.id }))
      .finished;
  });
}
```

- The first commit of the next page counts: a lazy page that suspends into a new `<Suspense>` resolves `finished` when the fallback commits.
- A page change never joins an async action. Awaiting `finished` inside `startTransition` resolves with the page on screen, and an unrelated pending action does not hold a page change back.
- A navigation overtaken by a later one rejects its `finished` with an `AbortError`, and its page is never shown. `load` receives the navigation's `AbortSignal`.
- A state change's `finished` resolves as soon as it commits.

## Scroll

- A push or replace starts the next page at the top, or at the element whose `id` or `name` matches the URL's fragment.
- Back and forward return to the position the visitor left that entry at, instantly.
- The position is recorded for every navigation away from an entry, handled or not, so it survives a trip to another site and a reload. The last 100 entries are kept, in `sessionStorage`.
- Only the document's scroll position is restored, not an inner scroll container's.
- One exception: WebKit reloads a document that comes back from another origin without an entry key. There the browser restores the position itself, and a page the visitor scrolled while it loaded stays where they scrolled.

## Focus

- A page change moves focus to the start of the document, as the browser does for a new document.
- A state change leaves focus where it was.

## Calling a change off

Going back while a page change is loading, to the entry whose page is still on screen, calls the change off. Nothing loads, and the position stays. Once the next page is on screen, going back loads that entry again.

## Transition types

Each page change's commit carries two transition types for React's `<ViewTransition>`: `navigation`, and `navigation-push`, `navigation-replace` or `navigation-traverse`.

```tsx
<ViewTransition
  default="none"
  update={{ 'navigation-traverse': 'slide-back', default: 'slide' }}
>
  <Outlet />
</ViewTransition>
```

A state change never changes the page, so it never animates.

## Engine notes

- WebKit sends no `currententrychange` for some traversals. `usePathname` also listens to `popstate`, so it stays on the URL.
- When WebKit steps through history without announcing a navigation, as it does after the visitor comes back from another site, the document reloads unless the page on screen can follow the URL itself.
