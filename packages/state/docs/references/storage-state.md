# Storage state

State kept in Web Storage: `localStorage` for every tab of the origin, `sessionStorage` for one tab.

## `defineLocalState`

```ts
function defineLocalState<const Fields extends StoredFields>(
  key: string,
  options: { fields: Fields; version?: number; migrate?: Migrate<Fields> },
): LocalState<Fields>;
```

Declares state kept in `localStorage`. Every tab of the origin reads and writes the same value.

### Parameters

| Name              | Type           | Description                                                                             |
| ----------------- | -------------- | --------------------------------------------------------------------------------------- |
| `key`             | `string`       | Names the store. The value is stored under `k8ordo-state:<key>`.                        |
| `options.fields`  | `StoredFields` | The fields the state holds. Lists and objects can nest.                                 |
| `options.version` | `number`       | A positive integer written with the value. Give it together with `migrate`.             |
| `options.migrate` | `function`     | `(old, fromVersion) => values`: turns what an older version stored into this version's. |

### Returns

A `LocalState`: `key`, `fields`, `storageKey` (`k8ordo-state:<key>`) and `inlineRead`.

### Behavior

- The stored value is read when a component first reads the state in the browser. Each field is read through its declaration, so corrupt JSON or a field an older version wrote reads as the default for that field alone.
- An update shows on the next render and is written with `setItem` in a microtask. The write re-reads what is stored and lays the update over it, so a value another tab wrote meanwhile survives.
- A `storage` event from another tab reads the value again, and an update still waiting stays on top of it.
- On the server and while hydrating, every field is its default, because a server has no Web Storage. The stored values appear in the render after hydration. To use a stored value before hydration, see [`inlineRead`](#inlineread).
- When the browser blocks site data, the state renders its defaults, updates stay on screen until the page reloads, and each update's handle rejects with the browser's error.

### Versions

With `version`, the value is stored as `[version, values]`. A value stored without a version reads as version `0`.

- A value from an older version goes through `migrate(old, fromVersion)`, then through the fields, and is written back in the current version after the render that read it.
- A value from a newer version, written by a tab running newer code, is read through the fields and never written back.
- When `migrate` throws, the state reads as nothing stored, the stored value is left as it was for a fixed `migrate` to read on the next load, and the error is passed to `reportError`. An update then refuses to write over it: its handle rejects, and the value stays on screen.

### Errors

Thrown as `TypeError` when the definition is created:

- `defineLocalState: "<key>" has a version but no migrate`
- `defineLocalState: "<key>" has a migrate but no version`
- `defineLocalState: "<key>" version must be a positive integer, got <value>`
- A field the place cannot hold: see [Fields](fields.md#errors).

An update's handle rejects with the error `setItem` throws when the storage is full, or with `update: the migrate of "<key>" threw on the localStorage row k8ordo-state:<key>, which is left as it is rather than written over`.

### Example

```ts title="src/state.ts"
import { field } from '@k8ordo/field';
import { defineLocalState } from '@k8ordo/state';

export const noticeState = defineLocalState('notice', {
  fields: { dismissed: field.boolean() },
});
```

A later version that keeps which notice was dismissed, so a new notice shows again:

```ts
export const noticeState = defineLocalState('notice', {
  fields: { dismissedId: field.string() },
  version: 1,
  migrate: (old) => ({ dismissedId: old.dismissed === true ? 'welcome' : '' }),
});
```

## `defineSessionState`

```ts
function defineSessionState<const Fields extends StoredFields>(
  key: string,
  options: { fields: Fields },
): SessionState<Fields>;
```

Declares state kept in `sessionStorage`. It survives a reload of the tab, is gone when the tab closes, and is not shared with other tabs.

### Parameters

| Name             | Type           | Description                                                      |
| ---------------- | -------------- | ---------------------------------------------------------------- |
| `key`            | `string`       | Names the store. The value is stored under `k8ordo-state:<key>`. |
| `options.fields` | `StoredFields` | The fields the state holds.                                      |

### Returns

A `SessionState`: `key`, `fields`, `storageKey` and `inlineRead`.

### Behavior

The same as [`defineLocalState`](#definelocalstate), over `sessionStorage`, without `version` and `migrate`. A local state and a session state with the same key are two separate states.

### Errors

A field the place cannot hold: see [Fields](fields.md#errors).

### Example

```ts
export const draftState = defineSessionState('draft', {
  fields: { body: field.string() },
});
```

## `inlineRead`

```ts
inlineRead(): string;
```

Returns a JavaScript expression that evaluates, in the browser, to the stored object or `null`. Put it in an inline `<script>` to use a stored value before hydration, such as a class on `<html>`.

### Behavior

- The expression is self-contained and can stand anywhere an expression can. The key is escaped, so no key can close the script.
- It evaluates to `null` when nothing is stored, when the JSON is corrupt or not an object, when the storage cannot be read, and, for a versioned local state, when the stored version is not the current one.
- Neither the fields nor `migrate` run there, so the object is unchecked input. Check each value before using it.

### Example

```tsx
<script>{`
  const stored = ${noticeState.inlineRead()};
  if (stored?.dismissed === true) {
    document.documentElement.dataset.notice = 'dismissed';
  }
`}</script>
```

## Types

| Type                       | What it is                                                         |
| -------------------------- | ------------------------------------------------------------------ |
| `LocalState<Fields>`       | What `defineLocalState` returns.                                   |
| `SessionState<Fields>`     | What `defineSessionState` returns.                                 |
| `VersionedOptions<Fields>` | `{ fields }`, with `version` and `migrate` together or not at all. |
| `Versioning<Fields>`       | `{ version, migrate }`.                                            |
