# Setup

Where the script and the provider go under `@k8ordo/framework`, under Next.js and under another server, and what the stylesheet has to do.

## Under `@k8ordo/framework`

Export the definition as `colorScheme` from `src/color-scheme.ts`:

```ts title="src/color-scheme.ts"
import { defineColorScheme } from '@k8ordo/color-scheme';

export const colorScheme = defineColorScheme();
```

- The framework renders `ColorSchemeScript` first in `<head>`, signed with the response's nonce or named by hash in the page's policy, and wraps the page in `ColorSchemeProvider`. The root layout writes neither.
- It adds `suppressHydrationWarning` to the `<html>` the root layout returns. A root layout that is a Client Component writes it itself.
- List `@k8ordo/color-scheme` in the application's `dependencies` or `devDependencies`.
- A `src/color-scheme.ts` without the named export places nothing, and the build and `vite dev` warn: `src/color-scheme.ts does not export \`colorScheme\` by name (\`export *\` and a type-only export do not count), so the framework places no colour-scheme script or provider — export the definition defineColorScheme returns from it as \`colorScheme\``.
- `vite dev` restarts when the file appears or goes.

## Under Next.js and other servers

Render the script in `<head>` and the provider inside `<body>` of the root layout, and put `suppressHydrationWarning` on `<html>`, because the script adds an attribute the server did not render:

```tsx title="app/layout.tsx"
import { ColorSchemeProvider, ColorSchemeScript } from '@k8ordo/color-scheme';
import type { ReactNode } from 'react';

import { colorScheme } from '../src/color-scheme';

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <ColorSchemeScript scheme={colorScheme} />
      </head>
      <body>
        <ColorSchemeProvider scheme={colorScheme}>
          {children}
        </ColorSchemeProvider>
      </body>
    </html>
  );
}
```

- Check that the script comes before every stylesheet in the HTML.
- The root layout must be rendered on the server or prerendered. React does not run an inline script it creates in the browser, so an app with no server render shows the system's scheme until the provider's effect pins the choice.

## The stylesheet

`<html>` carries `data-color-scheme="light"` or `"dark"` only while a scheme is pinned: the visitor chose one, or `defaultPreference` is a scheme. Without it the page follows the system, and nothing writes that on the page's behalf: the stylesheet reads `prefers-color-scheme` itself. `@k8ordo/ui`'s `styles.css` and `tokens.css` already do all of this.

- Set the CSS `color-scheme` property to `light dark` on `:root`, and to the pinned scheme under the attribute, so form controls and scrollbars follow the system or the pin:

  ```css
  :root {
    color-scheme: light dark;
  }
  [data-color-scheme='light'] {
    color-scheme: light;
  }
  [data-color-scheme='dark'] {
    color-scheme: dark;
  }
  ```

- Write each colour as `light-dark(<light>, <dark>)`. It follows `color-scheme`, so it follows both the system and the pin with no rule of its own.
- A rule that is not a colour reads both: the attribute, and `prefers-color-scheme: dark` where nothing pins `light`.

  ```css
  [data-color-scheme='dark'] .sun {
    display: none;
  }
  @media (prefers-color-scheme: dark) {
    :root:not([data-color-scheme='light']) .sun {
      display: none;
    }
  }
  ```

- Under Tailwind CSS 4, `dark:` needs a variant that reads both. `@k8ordo/ui/tailwind.css` declares it.
- Contrast and forced colors are OS settings, not a choice this package stores. A stylesheet follows them with `prefers-contrast` and `forced-colors` in either scheme.
