# Memory state

State kept in JavaScript memory and shared by every component that reads it, with no provider.

## `defineMemoryState`

```ts
function defineMemoryState<Values extends Record<string, unknown>>(
  key: string,
  options: { initial: Values },
): MemoryState<Values>;
```

Declares state held in memory. It starts from `initial` on every page load.

### Parameters

| Name              | Type     | Description                                                      |
| ----------------- | -------- | ---------------------------------------------------------------- |
| `key`             | `string` | Names the store.                                                 |
| `options.initial` | `object` | The values the state starts from. Its keys are the state's keys. |

### Returns

A `MemoryState`: `key` and a copy of `initial`.

### Behavior

- A memory state has no fields, because its values never leave the page. It holds any value as given, a function or a `Map` included.
- An update merges the patch into the values and shows on the next render. Its handle has already settled.
- A component re-renders only when a key it reads changes. A value that is not a plain object or an array compares by reference, so changing a `Map` in place and passing the same `Map` notifies nobody.
- On the server and while hydrating, the state is `initial`. It is not shared between tabs.
- TypeScript widens the literal types in `initial`: `{ mode: 'a' }` is typed `{ mode: string }`. Write the type argument to keep a union.

### Errors

An update with a key the state does not have throws `update: "<key>" has no field "<name>"` (`TypeError`).

### Example

```ts
import { defineMemoryState } from '@k8ordo/state';

export const paletteState = defineMemoryState<{ open: boolean; query: string }>(
  'palette',
  { initial: { open: false, query: '' } },
);
```

## Types

| Type                  | What it is                        |
| --------------------- | --------------------------------- |
| `MemoryState<Values>` | What `defineMemoryState` returns. |
