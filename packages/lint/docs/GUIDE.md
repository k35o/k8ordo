# @k8ordo/lint

Oxlint rules for what an application writes with the `@k8ordo/*` packages and no type can refuse. React types `href` as `string`, so a path written as a string never meets the route table; a `text()` called at module scope keeps the locale of the moment its module loaded; and no type says whether every core browser ships a feature, though the family builds for the browsers that ship Baseline newly available. These rules find all three in the source.

## Install

```bash
pnpm add -D @k8ordo/lint
```

It runs in the oxlint that Vite+ bundles, through `vp lint` and `vp check`, and needs Vite+ 1.9 or later, as a peer. It has no dependencies. The `baseline` preset reads Baseline from `web-features` 3.50.0 or later, which the application installs beside it:

```bash
pnpm add -D web-features
```

## Quick start

```ts title="vite.config.ts"
import { baseline, i18n, router } from '@k8ordo/lint';
import { defineConfig } from 'vite-plus';

export default defineConfig({
  lint: {
    extends: [baseline, router, i18n],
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

- Turn the rules on through the presets, never by name. Every rule is an error with no options. `baseline` holds the bar the whole family builds to, so every application lists it; `router` and `i18n` hold the rules of the package each is named after, so an application lists those of the packages it uses.
- Build every URL of the route table with `href()`, and wrap every other path on this origin, such as a file in `public/`, in `withBase()`. Tests and stories follow the same rule.
- A path on this origin but outside Vite's base, such as another application's, is the one place neither fits: write it as a URL with its origin, or disable the rule on that line with the reason.
- Call `text()` inside the function that renders its words. Data at module scope holds `() => text(…)`.
- Write the JavaScript, HTML and SVG that every core browser ships. Where a page uses a feature some of them lack, knowing what those browsers do without it, disable the rule on that line with the reason.
- Update `web-features` as browsers ship. A feature every core browser ships is reported until `web-features` counts it, and `web-features` is data that runs nothing when installed, so it can skip a delay a package manager puts on new versions, such as pnpm's `minimumReleaseAgeExclude`.

## What it does not own

- Checking a path against the route table: `@k8ordo/router`'s types, through `href()`. The rules only find where no type could check.
- Rules about JavaScript or React in general: `@k8o/oxc-config`, or the application's own configuration.
- A value the source does not spell out, such as a variable that holds a path: the rules read literals only.
- What the `baseline` rule cannot see: a member of an instance (`element.moveBefore()`), HTML written as a string, `.html` files and CSS. A JS plugin gets no types, and oxlint reads neither HTML files nor CSS. `@k8ordo/css-modules` checks the CSS.
- Whether a feature is Baseline: `web-features`, the data the rule reads.

## Reference

- [Presets](references/presets.md): `baseline`, `router`, `i18n`, the plugin and `Preset`
- [Rules](references/rules.md): `k8ordo/no-limited-availability`, `k8ordo/no-literal-path` and `k8ordo/no-module-level-text`
