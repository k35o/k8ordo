# useAppState

The hook that reads a state and returns the function that updates it.

## `useAppState`

```ts
function useAppState<Def extends AnyState>(def: Def): [State, UpdateFn<Def>];
function useAppState<Def extends AnyState, const Key extends keyof State>(
  def: Def,
  keys: readonly Key[],
): [Pick<State, Key>, UpdateFn<Def>];
```

Returns the state's value and `update`, like `useState`. Call it in a Client Component.

### Parameters

| Name   | Type       | Description                                                                                                                        |
| ------ | ---------- | ---------------------------------------------------------------------------------------------------------------------------------- |
| `def`  | `AnyState` | A definition from `definePageState`, `defineLocalState`, `defineSessionState`, `defineCookieState` or `defineMemoryState`.         |
| `keys` | `string[]` | Optional. The keys to read. The component re-renders only when one of them changes. `[]` reads nothing and returns `update` alone. |

### Returns

`[value, update]`. `value` holds every key, or only `keys` when they are given. `update` keeps its identity across renders.

### Behavior

- The first component that reads a definition in the browser creates its store. Every component reading the same definition shares that store, with no provider.
- A component re-renders only when a key it reads changes. An inline `keys` array is fine and needs no `useMemo`.
- On the server and while hydrating, the value is what the definition gives without the browser: the defaults, or what a seeded request holds (see [Server rendering](server-rendering.md)). The browser's values arrive in the next render.
- Where each place writes, when the handle settles and which events bring in other tabs' writes:

| Place             | Written by                        | Batched                 | Handle settles           | Other tabs' writes       |
| ----------------- | --------------------------------- | ----------------------- | ------------------------ | ------------------------ |
| page (url, hash)  | `navigation.navigate()`           | per task, and 100 ms    | when the navigation does | `currententrychange`     |
| page (entry only) | `navigation.updateCurrentEntry()` | per task                | right after the write    | `currententrychange`     |
| local             | `localStorage.setItem()`          | per task                | after `setItem`          | `storage`                |
| session           | `sessionStorage.setItem()`        | per task                | after `setItem`          | `storage` (other frames) |
| cookie            | `cookieStore.set()`               | per task, one at a time | after `set` resolves     | `cookieStore` `change`   |
| memory            | nothing                           | no                      | at once                  | none                     |

### Errors

- `useAppState: "<key>" was not created by <definer> of this module instance` (`TypeError`), for a definition from another copy of `@k8ordo/state`, such as a second copy a bundler pre-bundled.

## `update`

```ts
type UpdateFn<Def> = (
  patch: Partial<State> | ((current: State) => Partial<State>),
  options?: UpdateOptions, // page state only
) => UpdateHandle;
```

Changes some of the state's values. The new values show on the next render, before the write lands.

### Parameters

| Name      | Type                   | Description                                                                                                                              |
| --------- | ---------------------- | ---------------------------------------------------------------------------------------------------------------------------------------- |
| `patch`   | `object` or `function` | The values to change, or a function of the current values. The function sees every key, including updates made earlier in the same task. |
| `options` | `UpdateOptions`        | Page state only. `{ history: 'push' }` adds a history entry instead of replacing the current one.                                        |

### Returns

An `UpdateHandle`. Updates made in the same task return the same handle.

### Behavior

- The patch is read through the fields before it shows, so the screen never shows a value the state would refuse. `update({ page: 0 })` on a field with `min: 1` shows and writes the default, and a refused value resets only its own field.
- A value changed in place does not count as a change: after `current.tags.push(tag)` nothing re-renders, even when the array is passed to `update`. Pass a new array or object.
- Updates made in the same task become one write. A page state also thins its URL writes, as [page state](page-state.md#behavior) describes.
- A failed write keeps the new values on screen until the page reloads, and rejects the handle.
- `{ history: 'push' }` only takes effect when a url field or the hash changes. An update to entry fields alone always rewrites the current entry.

### Errors

Thrown on the spot, before anything is written:

- `update: "<key>" has no field "<name>"` (`TypeError`), for a key the state does not have.
- `update: url field "<key>" holds <value>, which field.<kind>() cannot write to a URL` (`TypeError`), for a value of a JavaScript type a url field cannot write, such as an object for a string field. A stored place reads such a value as its default instead.
- `update: hash holds <value>, which field.<kind>() cannot write to a fragment` (`TypeError`), the same for the hash.

### Example

```tsx
'use client';

import { useAppState } from '@k8ordo/state';

import { listState } from '../state';

export function TagFilter({ tag }: { tag: string }) {
  const [{ tags }, update] = useAppState(listState, ['tags']);
  const selected = tags.includes(tag);
  return (
    <button
      aria-pressed={selected}
      onClick={() =>
        update(
          (current) => ({
            tags: selected
              ? current.tags.filter((item) => item !== tag)
              : [...current.tags, tag],
            page: 1,
          }),
          { history: 'push' },
        )
      }
    >
      {tag}
    </button>
  );
}
```

## `UpdateHandle`

```ts
type UpdateHandle = { committed: Promise<void>; finished: Promise<void> };
```

The same shape as what `navigation.navigate()` returns. Both promises already have a `catch` attached, so leaving them alone raises no unhandled rejection.

- `committed` settles when the value is in its place: the URL, the entry, the storage or the cookie.
- `finished` settles when the work after it is done. Under `@k8ordo/router`, a navigation that keeps the pathname finishes when it commits.
- For a page state, an update still waiting when the visitor leaves the page, or when a page change starts loading, rejects with an `AbortError`. An update while `@k8ordo/router` loads a page change, or from a page being left while the next one renders, writes nothing and settles at once: the URL is not this page's to write then, and a write would call the page change off.
- For a memory state, both have settled already.

## Types

| Type            | What it is                                                 |
| --------------- | ---------------------------------------------------------- |
| `AnyState`      | Any definition `useAppState` takes.                        |
| `StateOf<Def>`  | The type of the state: `StateOf<typeof listState>`.        |
| `UpdateFn<Def>` | The type of `update`.                                      |
| `UpdateOptions` | `{ history?: 'push' \| 'replace' }`; `replace` by default. |
| `UpdateHandle`  | What `update` returns.                                     |
