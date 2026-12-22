# Other tabs

Sending messages to the other tabs of the same origin, and receiving theirs.

## `useBroadcastChannel`

```ts
function useBroadcastChannel<T>(
  name: string | null,
  options: {
    parse: (data: unknown) => T | undefined;
    onMessage?: (message: T) => void;
  },
): (message: T) => void;
```

Joins the `BroadcastChannel` called `name` while the component is mounted.

### Parameters

| Name                | Type                                | Description                                                                                                                                      |
| ------------------- | ----------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------ |
| `name`              | `string \| null`                    | The channel to join. `null` joins nothing.                                                                                                       |
| `options.parse`     | `(data: unknown) => T \| undefined` | Turns what arrived into a message, or returns `undefined` to drop it. Required, since another tab may run an older deployment or reuse the name. |
| `options.onMessage` | `(message: T) => void`              | Called with each message another tab sent and `parse` accepted.                                                                                  |

### Returns

`post(message)`, which sends to the channel joined now. Its identity is stable. Before mount, or while `name` is `null`, it sends nothing.

### Behavior

- A tab never receives its own messages.
- Without `onMessage`, arriving messages are ignored and `parse` is not called. A tab that only sends still passes `parse`, which is where `T` comes from.
- A new `name` leaves the old channel and joins the new one. Unmounting leaves it.
- A message goes through the structured clone. A value that cannot be cloned makes `post` throw the browser's `DataCloneError`.
- A message sent before a tab joins never reaches it, since nothing is kept. What is kept across loads, and followed in every tab, belongs in a local state of `@k8ordo/state`, not here.

### Example

```tsx
const parse = (data: unknown) =>
  typeof data === 'object' &&
  data !== null &&
  'cart' in data &&
  typeof data.cart === 'number'
    ? { cart: data.cart }
    : undefined;

const post = useBroadcastChannel('cart', {
  parse,
  onMessage: ({ cart }) => setCount(cart),
});
```

## Types

| Type                         | What it is                            |
| ---------------------------- | ------------------------------------- |
| `BroadcastChannelOptions<T>` | The options of `useBroadcastChannel`. |
