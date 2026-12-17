# Presets

The sets of rules an application lists in `extends`, and the plugin they load.

## `router`

```ts
const router: Preset;
```

`@k8ordo/router`'s rules: [`k8ordo/no-literal-path`](rules.md#k8ordono-literal-path), as an error.

### Behavior

- It loads the plugin by its package name, `jsPlugins: ['@k8ordo/lint']`, which oxlint resolves from the directory of the configuration file. Install the package where that file is.
- It belongs to an application whose links `@k8ordo/router` handles: one on `@k8ordo/framework`, or on `<Router>` directly. A Next.js application writes `<Link href="/x">`, which is Next.js's own way, so it leaves this preset out.
- In a repository with more than one application, spread it into an override for the files of the ones that use the router.

### Example

```ts title="vite.config.ts"
import { i18n, router } from '@k8ordo/lint';
import { defineConfig } from 'vite-plus';

export default defineConfig({
  lint: {
    extends: [i18n],
    overrides: [{ files: ['apps/web/**'], ...router }],
  },
});
```

## `i18n`

```ts
const i18n: Preset;
```

`@k8ordo/i18n`'s rules: [`k8ordo/no-module-level-text`](rules.md#k8ordono-module-level-text), as an error.

### Behavior

- It loads the plugin the way `router` does.
- It belongs to every application that uses `@k8ordo/i18n`, Next.js included.

### Example

```ts title="vite.config.ts"
import { i18n } from '@k8ordo/lint';
import { defineConfig } from 'vite-plus';

export default defineConfig({
  lint: {
    extends: [i18n],
  },
});
```

## `baseline`

```ts
const baseline: Preset;
```

The bar the whole family builds to, that what a page uses is Baseline newly available: [`k8ordo/no-limited-availability`](rules.md#k8ordono-limited-availability), as an error.

### Behavior

- It loads the plugin the way `router` does.
- It belongs to every application, whichever `@k8ordo/*` packages it uses: `@k8ordo/framework` builds for the browsers that ship Baseline newly available, and every member is written to the same bar.
- It reads Baseline from `web-features`, which the application installs beside `@k8ordo/lint`. Without it, the rule refuses to run (see [the errors](rules.md#errors)).

### Example

```ts title="vite.config.ts"
import { baseline, i18n } from '@k8ordo/lint';
import { defineConfig } from 'vite-plus';

export default defineConfig({
  lint: {
    extends: [baseline, i18n],
  },
});
```

## The plugin

```ts
export default plugin;
```

The module oxlint loads from `jsPlugins`. Its name is `k8ordo`, so its rules are `k8ordo/no-limited-availability`, `k8ordo/no-literal-path` and `k8ordo/no-module-level-text`.

### Behavior

- An application never imports it. The presets name it.
- Naming the rules in `rules` turns them on too, but a preset is the way to: it keeps a package's rules together as the package adds them.

## Types

### `Preset`

```ts
type Preset = {
  jsPlugins: string[];
  rules: Record<string, 'error'>;
};
```

A configuration `extends` and `overrides` take.
