# @k8ordo/color-scheme

Light and dark mode for React, with the visitor's choice stored and on screen from the first paint.

Declare the scheme once with `defineColorScheme`. An inline script pins the visitor's choice on `<html>` before the page paints, so a visitor who chose dark never sees the light page first, and `useColorScheme` returns `[value, update]` for a switcher. A visitor who never chose follows the system through the stylesheet alone, and a choice made in one tab reaches every other tab.

Like every [k8ordo](https://ordo.k8o.me) package it assumes React 19 and Server Components, uses only what has reached Baseline newly available, and ships no polyfills.

- Documentation: https://ordo.k8o.me/color-scheme
- Reference: [docs/GUIDE.md](docs/GUIDE.md), shipped inside this package

## Installation

```bash
pnpm add @k8ordo/color-scheme @k8ordo/state @k8ordo/field
```

## Peer Dependencies

<!-- peers -->

| Package         | Version | Required | Needed for                                |
| --------------- | ------- | -------- | ----------------------------------------- |
| `@k8ordo/field` | ^5.1.0  | yes      | the declaration of the stored preference  |
| `@k8ordo/state` | ^5.1.0  | yes      | where the preference lives (localStorage) |
| `react`         | ≥19.3.0 | yes      | the provider and the hook                 |
| `typescript`    | ≥7.0.0  | optional | the shipped type declarations             |
| `@types/react`  | ≥19.3.0 | optional | the shipped type declarations             |

<!-- /peers -->

## Quick Start

```ts
// src/color-scheme.ts
import { defineColorScheme } from '@k8ordo/color-scheme';

export const colorScheme = defineColorScheme();
```

```tsx
// src/components/scheme-toggle.tsx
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

Under `@k8ordo/framework`, the framework finds `src/color-scheme.ts` and places the script and the provider. Elsewhere, render `<ColorSchemeScript scheme={colorScheme} />` in `<head>` and `<ColorSchemeProvider scheme={colorScheme}>` inside `<body>` of the root layout.

## AI Agent Documentation

The docs ship inside the package, so an agent reads the version you installed. Point your agent at them from your project's `CLAUDE.md` or `AGENTS.md`:

```markdown
Use `@k8ordo/color-scheme` for light and dark mode. Before changing how the
scheme is chosen, stored or applied, read
`node_modules/@k8ordo/color-scheme/docs/GUIDE.md`.
```

| What                 | Where                                             |
| -------------------- | ------------------------------------------------- |
| Guide (entry point)  | `node_modules/@k8ordo/color-scheme/docs/GUIDE.md` |
| Docs index for LLMs  | `docs/llms.txt` · https://ordo.k8o.me/llms.txt    |
| Reference on the web | https://ordo.k8o.me/color-scheme/reference        |

## License

MIT License - see [LICENSE](https://github.com/k35o/k8ordo/blob/main/LICENSE) for details.
