# Theme color

The colour the browser paints its own UI in, such as the address bar on a phone, kept in step with the scheme on screen.

## `themeColor`

```ts
defineColorScheme({ themeColor: { light: string; dark: string } });
```

With `themeColor` in the definition, the script writes two `<meta name="theme-color">` and the provider keeps their `media` in step with the scheme.

### Behavior

- The script appends one `<meta>` per scheme to `<head>`, light first:

  ```html
  <meta
    name="theme-color"
    content="#f3f4f6"
    data-color-scheme="light"
    media="…"
  />
  <meta
    name="theme-color"
    content="#1f2933"
    data-color-scheme="dark"
    media="…"
  />
  ```

- Their `media` follows the choice:

  | State                   | `light` meta's `media`          | `dark` meta's `media`          |
  | ----------------------- | ------------------------------- | ------------------------------ |
  | nothing chosen (system) | `(prefers-color-scheme: light)` | `(prefers-color-scheme: dark)` |
  | light chosen or default | `all`                           | `not all`                      |
  | dark chosen or default  | `not all`                       | `all`                          |

- While nothing is chosen, each `<meta>` sits under its own `prefers-color-scheme`, so the browser follows the system without JavaScript.
- The provider changes only `media`, never `content`, and creates no `<meta>`. Without the script, there is none.
- The script creates the `<meta>` rather than rendering them, because React writes the `<meta>` it renders after the stylesheets, where the script has already run.
- Without `themeColor`, no `<meta>` is written.
- Write no `<meta name="theme-color">` of your own. The browser would pick between them.

### Example

```ts
export const colorScheme = defineColorScheme({
  themeColor: { light: '#f3f4f6', dark: '#1f2933' },
});
```
