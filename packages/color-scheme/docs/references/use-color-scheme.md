# useColorScheme

The provider that keeps the `dark` class in step after hydration, and the hook a switcher reads and changes the choice with.

## `ColorSchemeProvider`

```tsx
function ColorSchemeProvider(props: {
  scheme: ColorSchemeDefinition;
  children: ReactNode;
}): ReactNode;
```

Reads the stored choice and the system preference, puts the `dark` class on `<html>` when they change, and hands both to `useColorScheme`. Place it in the root layout, inside `<body>`, around everything.

### Parameters

| Name       | Type                    | Description                           |
| ---------- | ----------------------- | ------------------------------------- |
| `scheme`   | `ColorSchemeDefinition` | The same definition the script takes. |
| `children` | `ReactNode`             | The page.                             |

### Returns

Its children, under a context. It renders no element of its own.

### Behavior

- It toggles `dark` on `<html>` whenever the scheme changes, and moves the `media` of the theme-color `<meta>` the script wrote. It creates no `<meta>`.
- The hydration render writes nothing. The server cannot know the choice or the system, so it renders the default, and the class the script already put on is never removed, even for a moment. Right after hydration it renders again from the stored value.
- While nothing is chosen, it follows the system as it changes.
- A choice made in another tab arrives through the `storage` event and changes this tab too.
- Use one provider per page. A second one is not refused, and both would write the class.

## `useColorScheme`

```ts
function useColorScheme(): readonly [ColorSchemeValues, ColorSchemeUpdate];
```

Returns the scheme on screen, the visitor's choice, and the function that changes the choice.

### Returns

| Name         | Type                             | Description                                                           |
| ------------ | -------------------------------- | --------------------------------------------------------------------- |
| `scheme`     | `'light' \| 'dark'`              | The scheme on screen.                                                 |
| `preference` | `'light' \| 'dark' \| undefined` | What the visitor chose. `undefined` means no choice.                  |
| `update`     | `ColorSchemeUpdate`              | `@k8ordo/state`'s `update` for the stored choice, handed on as it is. |

### Behavior

- `update({ preference: 'dark' })` stores a choice. `update({ preference: undefined })` removes it, and the default applies again.
- `update` also takes a function of the current values, `update(({ preference }) => …)`. It returns `@k8ordo/state`'s handle, whose `committed` settles once the value is stored.
- A switcher that offers "system" shows `preference ?? 'system'`.
- The stored value is a `localStorage` row under `k8ordo-state:color-scheme`:

  | When                                | Row                      |
  | ----------------------------------- | ------------------------ |
  | never chose                         | none                     |
  | `update({ preference: 'dark' })`    | `{"preference":"dark"}`  |
  | `update({ preference: 'light' })`   | `{"preference":"light"}` |
  | `update({ preference: undefined })` | `{}`                     |

- A row that is not a JSON object, or whose `preference` is not `'light'` or `'dark'`, reads as no choice.
- When the browser blocks storage, the page renders the default. A choice made with `update` shows until the next load.
- The `storage` event never reaches the tab that wrote the row, so a `localStorage.setItem` of your own goes unnoticed until a reload. Change the choice through `update`.
- The key `color-scheme` is taken among local states. A `defineLocalState('color-scheme', …)` of your own would share the same store.

### Errors

Called with no provider above it, it throws `useColorScheme: no <ColorSchemeProvider> above it — put one in the root layout, inside <body>` (`Error`).

### Example

```tsx
'use client';

import { useColorScheme } from '@k8ordo/color-scheme';

export function SchemeSelect() {
  const [{ preference }, update] = useColorScheme();
  return (
    <select
      onChange={(event) => {
        const value = event.target.value;
        update({
          preference: value === 'light' || value === 'dark' ? value : undefined,
        });
      }}
      value={preference ?? 'system'}
    >
      <option value="system">System</option>
      <option value="light">Light</option>
      <option value="dark">Dark</option>
    </select>
  );
}
```

## Types

| Type                       | What it is                                      |
| -------------------------- | ----------------------------------------------- |
| `ColorSchemeProviderProps` | The props of `ColorSchemeProvider`.             |
| `ColorSchemeValues`        | `{ scheme, preference }`.                       |
| `ColorSchemeUpdate`        | The `update` function `useColorScheme` returns. |
