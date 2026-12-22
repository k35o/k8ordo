# Browser state

Values only the browser knows: whether it is online and which way the page is scrolling.

## `useOnline`

```ts
function useOnline(): boolean;
```

Returns `navigator.onLine`, following its `online` and `offline` events.

### Behavior

- `true` means the browser is on a network, not that a server can be reached. No request is sent to find out.
- On the server and while hydrating it is `true`, then the browser's value, so hydration never mismatches. A component mounted later reads the browser's value from its first render.
- Under a hidden `<Activity>` it stops listening, and reads the current value when shown again.

### Example

```tsx
const online = useOnline();
return online ? null : <p>You are offline.</p>;
```

## `useScrollDirection`

```ts
function useScrollDirection(options?: {
  threshold?: number;
}): 'up' | 'down' | null;
```

Returns which way the page last scrolled.

### Parameters

| Name                | Type     | Description                                                                                    |
| ------------------- | -------- | ---------------------------------------------------------------------------------------------- |
| `options.threshold` | `number` | Within this many pixels of the top, scrolling down keeps the direction as it was. Default `0`. |

### Returns

`'down'`, `'up'`, or `null` until the page has moved. `null` on the server and while hydrating.

### Behavior

- It reads the window's vertical scroll only. An element that scrolls inside the page is not seen.
- Scrolling down past the threshold is `'down'`. Scrolling up is `'up'` anywhere, the threshold included.
- Every component that asks with the same threshold reads the same record, so a header and a dock never disagree, and a component mounted later reads the direction the others see.
- The record is dropped when its last reader unmounts or is hidden by `<Activity>`, and starts again from `null`.

### Errors

A `threshold` that is negative or not finite throws `useScrollDirection: threshold must be a non-negative number of pixels, got -1` (`TypeError`).

### Example

```tsx
const direction = useScrollDirection({ threshold: 64 });
return <header data-hidden={direction === 'down'}>…</header>;
```

## Types

| Type                     | What it is                           |
| ------------------------ | ------------------------------------ |
| `ScrollDirection`        | `'up' \| 'down'`.                    |
| `ScrollDirectionOptions` | The options of `useScrollDirection`. |
