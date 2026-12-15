# ColorSchemeScript

The inline script that pins the scheme on `<html>` before the page paints, and the hash a Content Security Policy needs to allow it.

## `ColorSchemeScript`

```tsx
function ColorSchemeScript(props: {
  scheme: ColorSchemeDefinition;
  nonce?: string;
}): ReactNode;
```

Renders `<script>` with the code that reads the stored choice and applies the scheme. Place it in the root layout's `<head>`, ahead of every stylesheet.

### Parameters

| Name     | Type                    | Description                                 |
| -------- | ----------------------- | ------------------------------------------- |
| `scheme` | `ColorSchemeDefinition` | The same definition the provider takes.     |
| `nonce`  | `string`                | The page policy's nonce for inline scripts. |

### Returns

A `<script>` element, with `nonce` when given.

### Behavior

- When the browser parses it, the script:
  1. reads the stored choice with `@k8ordo/state`'s `inlineRead()`, which gives `null` for no value, a value that is not JSON, or blocked storage;
  2. takes the choice when it is exactly `'light'` or `'dark'`, else `defaultPreference`;
  3. sets `data-color-scheme` on `<html>` to it when it is `'light'` or `'dark'`. For `'system'` it writes nothing and leaves the scheme to the stylesheet's `prefers-color-scheme`; it never reads the system itself;
  4. with `themeColor`, appends the two `<meta name="theme-color">` described in [Theme color](theme-color.md).
- It must come before the stylesheets. A script after a stylesheet waits for it to load, and the browser may paint the system's scheme meanwhile.
- `@k8ordo/framework` places it right after `<meta charset>` (and the policy `<meta>` in static mode). React writes hoisted stylesheets ahead of the head's own children, so outside the framework, check the HTML.
- It is a Client Component with no state or effect. Only its props reach a page's RSC payload, not the script text. The server render and the hydration render compute the same text.
- Hydration finds the same node and does not run it again.
- React does not run an inline `<script>` it creates in the browser, so in an app with no server render the script does nothing. The provider then pins the choice after hydration.
- With the script blocked by a policy, a visitor who chose a scheme sees the system's until the provider's effect runs, and the theme-color `<meta>` are never written.

### Example

```tsx
<head>
  <ColorSchemeScript nonce={nonce} scheme={colorScheme} />
  <link href="/styles.css" rel="stylesheet" />
</head>
```

## `colorSchemeScriptHash`

```ts
function colorSchemeScriptHash(scheme: ColorSchemeDefinition): Promise<string>;
```

Computes the script's SHA-256 hash for a policy's `script-src`.

### Parameters

| Name     | Type                    | Description                                 |
| -------- | ----------------------- | ------------------------------------------- |
| `scheme` | `ColorSchemeDefinition` | The definition the script is rendered with. |

### Returns

A promise of `'sha256-<base64>'`, quotes included, ready to put in `script-src`.

### Behavior

- The script text contains `defaultPreference` and `themeColor`, so the hash changes with them. The key order of `themeColor` does not change it.
- Compute it where the policy is written, every time. An update of this package may change the script text and so the hash. Never write the hash down.
- Under `@k8ordo/framework` it is not needed: the framework signs the script with the response's nonce in server mode, and names its hash in the page's policy `<meta>` in static mode.
- Allow the script by nonce or by this hash. `'unsafe-inline'` is never needed.

### Example

```ts
import { colorSchemeScriptHash } from '@k8ordo/color-scheme';

import { colorScheme } from './color-scheme';

const policy = `script-src 'self' ${await colorSchemeScriptHash(colorScheme)}`;
```

## Types

| Type                     | What it is                        |
| ------------------------ | --------------------------------- |
| `ColorSchemeScriptProps` | The props of `ColorSchemeScript`. |
