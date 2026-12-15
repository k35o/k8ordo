# defineColorScheme

The one definition of a colour scheme: what applies while the visitor has chosen nothing, and the colours of the browser's own UI.

## `defineColorScheme`

```ts
function defineColorScheme(options?: {
  defaultPreference?: 'light' | 'dark' | 'system';
  themeColor?: { light: string; dark: string };
}): ColorSchemeDefinition;
```

Declares the scheme that `ColorSchemeScript`, `ColorSchemeProvider` and `colorSchemeScriptHash` all take.

### Parameters

| Name                        | Type                              | Description                                                                                                                                           |
| --------------------------- | --------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------- |
| `options.defaultPreference` | `'light' \| 'dark' \| 'system'`   | What applies while the visitor has chosen nothing. `'system'`, the default, follows `prefers-color-scheme`. A scheme starts every visitor there.      |
| `options.themeColor`        | `{ light: string; dark: string }` | The colour the browser paints its address bar and status bar in, per scheme. See [Theme color](theme-color.md). Both colours are required when given. |

### Returns

A frozen `ColorSchemeDefinition`: `defaultPreference` and, when given, `themeColor`. It is plain data, so a Server Component can pass it to the script and the provider as a prop.

### Behavior

- The scheme on screen is decided in this order:

  | Stored choice | `defaultPreference` | System | Scheme | `data-color-scheme` on `<html>` |
  | ------------- | ------------------- | ------ | ------ | ------------------------------- |
  | `'dark'`      | any                 | any    | dark   | `dark`                          |
  | `'light'`     | any                 | any    | light  | `light`                         |
  | none          | `'dark'`            | any    | dark   | `dark`                          |
  | none          | `'light'`           | any    | light  | `light`                         |
  | none          | `'system'`          | dark   | dark   | none                            |
  | none          | `'system'`          | light  | light  | none                            |

- The default is never stored. Changing `defaultPreference` later moves every visitor who never chose.
- The options are checked where `defineColorScheme` is called, not in a render.
- `themeColor` is copied: keys other than `light` and `dark` are dropped. The strings are not checked as CSS colours.
- Calling it more than once is allowed, for example a Storybook decorator that needs another default. Each call returns its own definition.

### Errors

Both are `TypeError`s.

- `defineColorScheme: defaultPreference is 'light', 'dark' or 'system', not "auto"`, for a `defaultPreference` that is none of the three.
- `defineColorScheme: themeColor needs a colour for both light and dark`, when `themeColor` lacks `light` or `dark`, or one is not a non-empty string.

### Example

```ts
import { defineColorScheme } from '@k8ordo/color-scheme';

export const colorScheme = defineColorScheme({
  defaultPreference: 'system',
  themeColor: { light: '#f3f4f6', dark: '#1f2933' },
});
```

## Types

| Type                    | What it is                        |
| ----------------------- | --------------------------------- |
| `ColorSchemeDefinition` | What `defineColorScheme` returns. |
| `ColorScheme`           | `'light' \| 'dark'`.              |
| `ColorSchemePreference` | `ColorScheme \| 'system'`.        |
