# Page views

Being told each time the visitor is shown a page.

## `usePageView`

```ts
function usePageView(callback: (page: PageView) => void): void;
```

Calls `callback` each time the visitor is shown a page with this component on it.

### Parameters

| Name       | Type                       | Description                                                          |
| ---------- | -------------------------- | -------------------------------------------------------------------- |
| `callback` | `(page: PageView) => void` | Called after paint, with the next page's `<title>` already in place. |

### Behavior

- It is called for the document's load, a page change by a link, `navigation.navigate()` or back and forward, and the back-forward cache bringing the document back (`traverse`).
- It is not called for a navigation that keeps the pathname, a page change called off before its page arrived, or a server render.
- It is called once per component per page shown. In a root layout it hears every page; in a page, only that page's showings.
- A component that mounts later in the same showing is told about that showing once. Strict Mode and an `<Activity>` hidden and shown again do not tell it twice.
- `callback` always sees the latest props. It needs no memoizing.
- It is not the DOM `pageshow` event.

### Errors

- `usePageView: no <Router> above it, and no page rendered by @k8ordo/framework around it` (`Error`)

### Example

```tsx
function Analytics() {
  usePageView(({ url, navigationType }) => {
    navigator.sendBeacon(
      '/views',
      JSON.stringify({ path: url.pathname, navigationType }),
    );
  });
  return null;
}
```

## Types

### `PageView`

| Field            | Type             | Description                                                                                       |
| ---------------- | ---------------- | ------------------------------------------------------------------------------------------------- |
| `url`            | `URL`            | The URL the page was shown at. For the document load, `navigation.activation.entry.url`.          |
| `navigationType` | `NavigationType` | `push`, `replace` or `traverse`. For the document load, the activation's type, `reload` included. |
