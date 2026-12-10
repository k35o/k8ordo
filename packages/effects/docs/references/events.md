# Events

Listening to `window` and `document` events while a component is mounted.

## `useWindowEvent`, `useDocumentEvent`

```ts
function useWindowEvent<K extends keyof WindowEventMap>(
  type: K | null,
  handler: (event: WindowEventMap[K]) => void,
): void;

function useDocumentEvent<K extends keyof DocumentEventMap>(
  type: K | null,
  handler: (event: DocumentEventMap[K]) => void,
): void;
```

Adds a listener for `type` after the component commits, and removes it on unmount.

### Parameters

| Name      | Type                     | Description                                                                          |
| --------- | ------------------------ | ------------------------------------------------------------------------------------ |
| `type`    | an event name, or `null` | The event to listen to. `null` listens to nothing. The event's type follows from it. |
| `handler` | `(event) => void`        | Called with each event. It is always the latest render's function.                   |

### Returns

Nothing.

### Behavior

- Only `type` subscribes again. A new handler never re-adds the listener, so it needs no dependency list.
- The listener takes no options: no `capture`, `passive` or `once`.
- Under a hidden `<Activity>` no events arrive, and they resume when it is shown.
- A custom event name is a type error unless the application adds it to `WindowEventMap` or `DocumentEventMap`.
- An element's own events need no hook: use its `on*` prop, or a ref callback that returns its cleanup.

### Example

```tsx
const [query, setQuery] = useState('');
useWindowEvent('keydown', (event) => {
  if (event.key === '/' && query === '') setOpen(true);
});
useDocumentEvent(paused ? null : 'visibilitychange', () => {
  if (document.hidden) pause();
});
```
