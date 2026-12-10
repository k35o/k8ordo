# Host

`@k8ordo/router/host` is what `<Router>` and `@k8ordo/framework`'s runtime are built from. An application uses `<Router>`; this entry is for a host of its own.

## `useInterceptedNavigation`

```ts
function useInterceptedNavigation<T>(handler: NavigationHandler<T>): {
  readonly generation: number;
  readonly shown: Shown;
};
```

Intercepts the navigations `handler` claims, loads each one, and applies it, with every behaviour in [Navigation](navigation.md).

### Parameters

| Name              | Type                                                 | Description                                                                                                |
| ----------------- | ---------------------------------------------------- | ---------------------------------------------------------------------------------------------------------- |
| `handler.claim`   | `(url: URL) => boolean`                              | Whether to handle a navigation. Synchronous: it is the only moment interception is possible.               |
| `handler.load`    | `(url: URL, signal: AbortSignal) => T \| Promise<T>` | Loads what the page needs. `signal` aborts when a later navigation overtakes this one.                     |
| `handler.apply`   | `(value: T) => void`                                 | Stores what `load` returned. An ordinary state update, never inside a transition.                          |
| `handler.refresh` | `(url: URL) => boolean`                              | Optional. For a navigation that keeps the pathname, whether the page reads what moved and must load again. |

### Returns

| Name         | Description                                                                                               |
| ------------ | --------------------------------------------------------------------------------------------------------- |
| `generation` | Changes exactly when a new page is put on screen, not when the URL moves.                                 |
| `shown`      | The page on screen, for `usePageView`. It moves with a page change and with a back-forward cache restore. |

### Behavior

- `handler` is read when the event fires. A new object each render needs no memoizing.
- Render what `apply` stored through `useDeferredValue`, in the same component.
- Provide, around the tree, the contexts below. Without `ShownPage`, `usePageView` throws. Without `TreePathname`, a `@k8ordo/state` page state follows the URL instead of the page on screen. Without `NavigationGeneration`, branch `error` boundaries never clear.

## Contexts and providers

| Export                 | Value                    | Description                                                                                                           |
| ---------------------- | ------------------------ | --------------------------------------------------------------------------------------------------------------------- |
| `NavigationGeneration` | `number`                 | `generation`. Defaults to `-1`.                                                                                       |
| `ShownPage`            | `Shown \| null`          | `shown`.                                                                                                              |
| `TreePathname`         | `string \| null`         | The pathname of the page on screen, normalized, base included.                                                        |
| `PathnameProvider`     | `{ pathname, children }` | The pathname a server render and hydration are for. `usePathname` returns it.                                         |
| `BrowserPathname`      | `{ children }`           | Below it a server render has no pathname: `usePathname` and `useMatch` leave the nearest `<Suspense>` to the browser. |

`<Router>` provides all of them except `BrowserPathname`. The framework's runtime provides all of them.

## Types

| Type                   | Description                                                                           |
| ---------------------- | ------------------------------------------------------------------------------------- |
| `NavigationHandler<T>` | `{ claim, load, apply, refresh? }`.                                                   |
| `Shown`                | `{ id, page }`. `page` is `{ url, navigationType }`, or `null` for the document load. |
