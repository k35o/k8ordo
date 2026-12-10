# Browser state

Values only the browser knows: whether it is online, whether the page is fullscreen, and which way the page is scrolling.

## `useOnline`

```ts
function useOnline(): boolean;
```

Returns `navigator.onLine`, following its `online` and `offline` events.

### Behavior

- On the server and while hydrating it is `true`, then the browser's value, so hydration never mismatches. A component mounted later reads the browser's value from its first render.
- Under a hidden `<Activity>` it stops listening, and reads the current value when shown again.

### Example

```tsx
const online = useOnline();
return online ? null : <p>You are offline.</p>;
```

## `useFullscreen`

```ts
function useFullscreen(): [boolean, (fullscreen: boolean) => Promise<void>];
```

Returns whether any element is fullscreen, and a function that puts `<html>` fullscreen or leaves it.

### Returns

| Name            | Type                                     | Description                                                                             |
| --------------- | ---------------------------------------- | --------------------------------------------------------------------------------------- |
| `fullscreen`    | `boolean`                                | Whether `document.fullscreenElement` is set. `false` on the server and while hydrating. |
| `setFullscreen` | `(fullscreen: boolean) => Promise<void>` | Puts `<html>` fullscreen, or leaves fullscreen. Its identity is stable.                 |

### Behavior

- `setFullscreen(true)` resolves at once when `<html>` is already fullscreen, and otherwise calls `document.documentElement.requestFullscreen()`.
- `setFullscreen(false)` resolves at once when nothing is fullscreen, and otherwise calls `document.exitFullscreen()`.
- The browser refuses fullscreen outside a click or a key press, and the promise rejects with the browser's own error. Call it from an event handler.
- To put one element fullscreen, call `element.requestFullscreen()` in the handler. The value follows either way.
- The Fullscreen API is not available everywhere: iOS Safari supports it on iPad only.

### Example

```tsx
const [fullscreen, setFullscreen] = useFullscreen();
return (
  <button onClick={() => setFullscreen(!fullscreen)} type="button">
    {fullscreen ? 'Exit fullscreen' : 'Fullscreen'}
  </button>
);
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

A `threshold` that is negative or not finite throws `useScrollDirection: threshold must be a non-negative number of pixels, got -1` (`RangeError`).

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
