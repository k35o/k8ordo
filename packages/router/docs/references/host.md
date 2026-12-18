# Host

`@k8ordo/router/host` is what `<Router>` and `@k8ordo/framework`'s runtime are built from. An application uses `<Router>`; this entry is for a host of its own.

## `useInterceptedNavigation`

```ts
function useInterceptedNavigation<T>(handler: {
  claim: (url: URL) => boolean;
  load: (url: URL, signal: AbortSignal) => T | Detour | Promise<T | Detour>;
  apply: (value: T) => void;
  refresh?: (url: URL) => boolean;
}): {
  readonly generation: number;
  readonly shown: Shown;
};
```

Intercepts the navigations `handler` claims, loads each one, and applies it, with every behaviour in [Navigation](navigation.md).

### Parameters

| Name              | Type                                                                     | Description                                                                                                                                |
| ----------------- | ------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------ |
| `handler.claim`   | `(url: URL) => boolean`                                                  | Whether to handle a navigation. Synchronous: it is the only moment interception is possible.                                               |
| `handler.load`    | `(url: URL, signal: AbortSignal) => T \| Detour \| Promise<T \| Detour>` | Loads what the page needs, or answers with `redirectTo()` or `loadDocument()`. `signal` aborts when a later navigation overtakes this one. |
| `handler.apply`   | `(value: T) => void`                                                     | Stores what `load` returned. An ordinary state update, never inside a transition.                                                          |
| `handler.refresh` | `(url: URL) => boolean`                                                  | Optional. For a navigation that keeps the pathname, whether the page reads what moved and must load again.                                 |

### Returns

What `HostProvider` takes as `navigation`, passed on as it is.

| Name         | Description                                                                                               |
| ------------ | --------------------------------------------------------------------------------------------------------- |
| `generation` | Changes exactly when a new page is put on screen, not when the URL moves.                                 |
| `shown`      | The page on screen, for `usePageView`. It moves with a page change and with a back-forward cache restore. |

### Behavior

- `handler` is read when the event fires. A new object each render needs no memoizing.
- A push or replace that changes the page calls `load` before its URL commits, and a rejection leaves the URL and the page where they were. Back, forward and a load in place call it after, as does a push or replace in a browser without `precommitHandler`. See [When the URL commits](navigation.md#when-the-url-commits).
- Render what `apply` stored through `useDeferredValue`, in the same component, inside `HostProvider`.

## `redirectTo`

```ts
function redirectTo(url: string | URL): Detour;
```

What `load` returns when the page it was asked for sends the visitor elsewhere.

### Behavior

- `url` is resolved against the URL `load` was called with.
- On a push or replace, the router follows it before the URL commits: it calls `claim` and then `load` again for the new URL, and the navigation's one history entry ends up there. Past 20 redirects in a row, or for another origin or a URL `claim` refuses, it hands the new URL to the browser as a document load.
- On back, forward or a load in place, whose URL has already committed, the document is loaded again.

### Example

```ts
load: async (url, signal) => {
  const answer = await fetchPage(url, signal);
  return answer.redirect === undefined ? answer : redirectTo(answer.redirect);
},
```

## `loadDocument`

```ts
function loadDocument(): Detour;
```

What `load` returns when only a document load can show the page: the answer was not one the host can render, the network failed, or a newer deployment answered.

### Behavior

- On a push or replace, the router hands the same navigation to the browser — from the URL on screen, as the same push or replace, with the same state — and the browser loads the document. The URL changes when the new document arrives.
- On back, forward or a load in place, the document is loaded again.
- The navigation handed over is not intercepted again: it carries `info` the router recognizes.

## `HostProvider`

```ts
function HostProvider(props: {
  navigation: ReturnType<typeof useInterceptedNavigation>;
  pathname: string;
  treePathname: string | null;
  children: ReactNode;
}): ReactNode;
```

Provides, around the tree a host renders, what everything below it reads to know where it is.

### Props

| Name           | Type                                          | Description                                                                                               |
| -------------- | --------------------------------------------- | --------------------------------------------------------------------------------------------------------- |
| `navigation`   | `ReturnType<typeof useInterceptedNavigation>` | What `useInterceptedNavigation` returned.                                                                 |
| `pathname`     | `string`                                      | The pathname a server render and hydration are for, in the table's terms. `usePathname` returns it there. |
| `treePathname` | `string \| null`                              | The pathname of the page on screen, normalized, base included. `null` in a render that has no URL.        |
| `children`     | `ReactNode`                                   | The tree.                                                                                                 |

### Behavior

- Without it, `usePageView` throws, `usePathname` and `useMatch` throw in a server render and while hydrating, a `@k8ordo/state` page state follows the URL instead of the page on screen, and branch `error` boundaries never clear.
- Pass as `treePathname` the pathname of the value rendered through `useDeferredValue`, so it moves in the commit that puts its page on screen.
- `<Router>` renders one, and so does `@k8ordo/framework`'s runtime.

### Example

```tsx
import { HostProvider, useInterceptedNavigation } from '@k8ordo/router/host';
import { useDeferredValue, useState } from 'react';

function DocsHost() {
  const [latest, setLatest] = useState(location.pathname);
  const current = useDeferredValue(latest);
  const intercepted = useInterceptedNavigation({
    claim: (url) => url.pathname.startsWith('/docs/'),
    load: (url) => url.pathname,
    apply: setLatest,
  });
  return (
    <HostProvider
      navigation={intercepted}
      pathname={location.pathname}
      treePathname={current}
    >
      <DocsPage pathname={current} />
    </HostProvider>
  );
}
```

## `useNavigationGeneration`

```ts
function useNavigationGeneration(): number;
```

Which navigation put the tree on screen: the `generation` that `HostProvider` was given.

### Behavior

- It changes exactly when a new page is put on screen, not when the URL moves. Going back or forward commits the URL before the page arrives, so a boundary of the host's own clears its failure on this rather than on the pathname, as a branch `error` boundary does.
- `-1` with no `HostProvider` above it.

## `BrowserPathname`

```ts
function BrowserPathname(props: { children: ReactNode }): ReactNode;
```

Marks a subtree whose server render is for a pathname no visitor is at, such as a `@k8ordo/framework` fallback shell.

### Behavior

- Below it, a server render has no pathname: `usePathname` and `useMatch` leave the nearest `<Suspense>` to the browser, and report no error.
- In the browser, they answer with where the browser is.
