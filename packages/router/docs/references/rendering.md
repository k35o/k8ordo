# Rendering

How the matched page is put on screen, and what a page reads from the match.

## `<Router>`

```ts
function Router({ routes }: { routes: Routes }): ReactNode;
```

The whole router for an application that renders in the browser.

### Behavior

- It reads `location` as it renders, so it cannot be rendered on the server. Mount it with `createRoot`.
- On mount it renders the match for the current pathname, with Vite's base removed. A pathname outside the base, or one the table does not match, renders nothing.
- It handles every same-origin navigation whose pathname the table matches, and leaves the rest to the browser. See [Navigation](navigation.md).
- The next page renders in the background. The current page stays on screen, and stays interactive, while the next one suspends.
- Each component of the stack is rendered with no props. A layout renders the rest through `<Outlet />`.
- Render one per document. A second `<Router>` would intercept the same navigations.
- It provides what `usePathname`, `usePageView`, the branch boundaries and `@k8ordo/state`'s page states read below it.

## `<Outlet>`

```ts
const Outlet: FC;
```

Renders the next component of the matched stack: a layout's page.

### Errors

- `Outlet: no <Router> above it — under @k8ordo/framework a layout renders children instead` (`Error`)

## `useParams`

```ts
function useParams<P extends RegisteredPattern>(pattern: P): ParamsOf<P>;
```

The current match's params, typed from the pattern you name.

### Behavior

- Each param is a `string`. A rest param is a `readonly string[]`.
- The pattern is checked against the match. A component shown on several pages reads the pathname with `useMatch` instead.
- Under `@k8ordo/framework` a page receives `params` as a prop, typed by its declaration.

### Errors

Both are `Error`s:

- `useParams: no matched <Router> above it — under @k8ordo/framework a page receives params as a prop, and useMatch reads them below it`
- `useParams: asked for the params of "/products/:id" under a page of "/posts/:id"`

### Example

```tsx
export function FileView() {
  const { path } = useParams('/files/:path+');
  return <h1>{path.join(' / ')}</h1>;
}
```

## Branch `error`

```ts
type ErrorProps = { readonly error: unknown; readonly reset: () => void };
type ErrorComponent = ComponentType<ErrorProps>;
```

A branch's `error` component is shown in place of the page when a page below the branch throws as it renders.

### Behavior

- It is rendered inside the branch's `layout`, so the layout stays on screen.
- `reset()` clears the failure and renders the page again in place.
- The failure is cleared when the next page is put on screen. The layouts inside the boundary stay mounted across page changes.
- The boundary sits inside a `<Suspense fallback={null}>`. A lazy page under an `error` branch suspends into that empty fallback on its first render, not into a `<Suspense>` in a layout above.
- An error thrown in an event handler or in asynchronous code is not caught, as with any React error boundary.

### Example

```tsx
function ProductsError({ error, reset }: ErrorProps) {
  return (
    <div role="alert">
      <p>{isNotFound(error) ? 'No such product.' : 'Something went wrong.'}</p>
      <button onClick={reset} type="button">
        Try again
      </button>
    </div>
  );
}

const routes = defineRoutes({
  '/products': {
    layout: ProductsLayout,
    error: ProductsError,
    children: { '/': ProductList, '/:id': ProductPage },
  },
});
```

## Branch `loading`

A branch's `loading` component is the fallback of a `<Suspense>` inside its layout.

### Behavior

- It shows when the boundary first mounts and a page below suspends: the first load, or a page change into the branch.
- A page change within a branch whose page is already on screen keeps the current page until the next one is ready.
- It takes no props.

## `notFound`

```ts
function notFound(): never;
const isNotFound: (value: unknown) => boolean;
```

`notFound()` throws an error that says the page has nothing to show. `isNotFound` tells that error apart.

### Behavior

- Under `@k8ordo/framework`, the nearest `not-found.tsx` answers it with a 404.
- Under `<Router>` it is an ordinary error, which a branch `error` catches.
- It returns `never`, so `if (product === undefined) notFound();` narrows `product`.
- `isNotFound` reads a brand, not the class, so two copies of the package agree.

## Types

| Type             | Description                                        |
| ---------------- | -------------------------------------------------- |
| `ErrorProps`     | `{ error, reset }`, the props of a branch `error`. |
| `ErrorComponent` | `ComponentType<ErrorProps>`.                       |
