# @k8ordo/lint

Oxlint rules for what an application writes with the `@k8ordo/*` packages and no type can refuse. React types `href` as `string`, so a path written as a string never meets the route table, and a `text()` called at module scope keeps the locale of the moment its module loaded. These rules find both in the source.

## Install

```bash
pnpm add -D @k8ordo/lint
```

It runs in the oxlint that Vite+ bundles, through `vp lint` and `vp check`, and needs Vite+ 1.9 or later, as a peer. It has no dependencies.

## Quick start

```ts title="vite.config.ts"
import { i18n, router } from '@k8ordo/lint';
import { defineConfig } from 'vite-plus';

export default defineConfig({
  lint: {
    extends: [router, i18n],
  },
});
```

```tsx title="src/components/header.tsx"
import { href } from '@k8ordo/framework';

export function Header() {
  return (
    <nav>
      <a href="/products">Products</a>
      <a href={href('/products')}>Products</a>
    </nav>
  );
}
```

`vp lint` reports the first link, whose path the route table never checks, and leaves the second:

```text
src/components/header.tsx:6:15: error k8ordo(no-literal-path): This path is written as a string, so the route table does not check it. Build a URL of the table with `href()`, or wrap a path outside it in `withBase()`.
```

## Rules

- Turn the rules on through the presets, never by name. A preset holds the rules of one package, each an error, with no options: list the presets of the packages the application uses.
- Build every URL of the route table with `href()`, and wrap every other path on this origin, such as a file in `public/`, in `withBase()`. Tests and stories follow the same rule.
- A path on this origin but outside Vite's base, such as another application's, is the one place neither fits: write it as a URL with its origin, or disable the rule on that line with the reason.
- Call `text()` inside the function that renders its words. Data at module scope holds `() => text(…)`.

## What it does not own

- Checking a path against the route table: `@k8ordo/router`'s types, through `href()`. The rules only find where no type could check.
- Rules about JavaScript or React in general: `@k8o/oxc-config`, or the application's own configuration.
- A value the source does not spell out, such as a variable that holds a path: the rules read literals only.

## Reference

- [Presets](references/presets.md): `router`, `i18n`, the plugin and `Preset`
- [Rules](references/rules.md): `k8ordo/no-literal-path` and `k8ordo/no-module-level-text`
