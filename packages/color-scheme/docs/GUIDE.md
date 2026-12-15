# @k8ordo/color-scheme

Light and dark mode for React, with the visitor's choice stored and on screen from the first paint. A scheme is declared once with `defineColorScheme`. An inline script pins the visitor's choice on `<html>` as `data-color-scheme` before the page paints, a provider keeps it in step afterwards, and `useColorScheme` returns `[value, update]` for a switcher. With nothing to pin, nothing is written, and the stylesheet follows the system on its own.

## Install

```bash
pnpm add @k8ordo/color-scheme @k8ordo/state @k8ordo/field
```

It needs React 19.3 or later. The choice is kept in `localStorage` through `@k8ordo/state`. The root layout has to be rendered on the server or prerendered, because React does not run an inline script it creates in the browser.

## Quick start

```ts title="src/color-scheme.ts"
import { defineColorScheme } from '@k8ordo/color-scheme';

export const colorScheme = defineColorScheme();
```

```tsx title="src/components/scheme-toggle.tsx"
'use client';

import { useColorScheme } from '@k8ordo/color-scheme';

export function SchemeToggle() {
  const [{ scheme }, update] = useColorScheme();
  return (
    <button
      onClick={() =>
        update({ preference: scheme === 'dark' ? 'light' : 'dark' })
      }
      type="button"
    >
      {scheme === 'dark' ? 'Light' : 'Dark'}
    </button>
  );
}
```

Under `@k8ordo/framework`, that is all: the framework finds `src/color-scheme.ts`, puts the script first in `<head>` and the provider around every page. Anywhere else, render them in the root layout:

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

A visitor who never chose follows the system, through the stylesheet's `prefers-color-scheme`. A click stores the choice and pins it on `<html>`, in every open tab.

## Values

| Name                | What it is                                                                   |
| ------------------- | ---------------------------------------------------------------------------- |
| `scheme`            | The scheme on screen: `'light'` or `'dark'`.                                 |
| `preference`        | What the visitor chose: `'light'`, `'dark'`, or `undefined` for no choice.   |
| `defaultPreference` | What applies while nothing is chosen: `'system'` (the default), or a scheme. |

The scheme is the visitor's choice, else `defaultPreference` when it is a scheme, else the system's `prefers-color-scheme`. The first two are pinned on `<html>` as `data-color-scheme="light"` or `"dark"`; the system is left to the stylesheet, and the attribute is absent.

## Rules

- A scheme has one definition. The script, the provider and the hash all take it, so they cannot disagree about the default or the colours.
- The script goes in `<head>`, ahead of every stylesheet. The provider goes inside `<body>`, around everything. One of each per page.
- Change the choice only with the `update` from `useColorScheme()`. Never write `data-color-scheme` on `<html>` or the stored value yourself.
- A mistake in the code is refused by name: an unknown `defaultPreference`, a `themeColor` with one colour, a hook with no provider. A stored value that is not `'light'` or `'dark'`, or storage the browser blocks, reads as no choice.
- The server renders the default (light for `'system'`), and the hydration render writes nothing. The script has already pinned the choice on the page.

## What it does not own

- Where the choice is stored, syncing tabs and blocked storage: `@k8ordo/state`.
- The colours: your stylesheet, which reads `data-color-scheme` and, where nothing is pinned, `prefers-color-scheme`. `@k8ordo/ui`'s tokens already do.
- Contrast and forced colors: OS settings that a stylesheet follows in either scheme.
- Placing the script and the provider: `@k8ordo/framework`, or your root layout.

## Reference

- [defineColorScheme](references/define-color-scheme.md): the definition, the default and how the scheme resolves
- [ColorSchemeScript](references/color-scheme-script.md): the pre-paint script, CSP nonces and `colorSchemeScriptHash`
- [useColorScheme](references/use-color-scheme.md): `ColorSchemeProvider`, the hook and the stored value
- [Theme color](references/theme-color.md): the colour the browser paints its own UI in
- [Setup](references/setup.md): `@k8ordo/framework`, Next.js, other servers and your stylesheet
- [Testing](references/testing.md): `resetColorScheme`
