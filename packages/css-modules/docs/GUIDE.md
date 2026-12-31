# @k8ordo/css-modules

Types for CSS Modules, and a check that holds the stylesheets of an application to its design tokens and to Baseline newly available. A typo in `styles.titel` is a type error, and a typo in `var(--color-fg-bsae)`, a class nothing uses, a raw `13px` where a token goes, and a property Safari does not ship are reported by one command. There is no configuration file: the package finds the modules, the sources and the tokens through `tsconfig.json` and the imports.

## Install

```bash
pnpm add -D @k8ordo/css-modules typescript web-features
```

TypeScript 7.1.2 or later and `web-features` 3.50.0 or later are peers. The package reads the sources through TypeScript and Baseline from `web-features`, and the application owns the version of both.

## Quick start

List the package in the `tsconfig.json` that includes the sources:

```json title="tsconfig.json"
{
  "include": ["src"],
  "contentMappers": [{ "package": "@k8ordo/css-modules" }]
}
```

Allow TypeScript to run it, and add the check:

```json title="package.json"
{
  "scripts": {
    "typecheck": "tsc --noEmit --runExternalCode",
    "check:css": "css-modules check"
  }
}
```

That is the whole setup. With this module in an application that uses `@k8ordo/ui`:

```css title="src/card.module.css"
.card {
  color: var(--color-fg-bsae);
  padding: 13px;
}

.titel {
  font-size: var(--font-size-lg);
}
```

```tsx title="src/card.tsx"
import styles from './card.module.css';

export function Card() {
  return <article className={styles.card} />;
}
```

`css-modules check` reports three problems, and `tsc` would refuse `styles.title`:

```text
src/card.module.css:2:10 error tokens/unknown: --color-fg-bsae is not defined in the global CSS; did you mean --color-fg-base?
src/card.module.css:3:12 error tokens/spacing: 13px is a raw value for spacing; use a --spacing-* token, or var(--spacing), alone or multiplied in calc()
src/card.module.css:6:1 error usage/unused-class: .titel is never used
```

## Rules

- Put CSS Modules in `src/`, named `*.module.css`. The check reads no others.
- Write tokens in properties, not raw values. The tokens are the ones of the stylesheets the sources import (`import './globals.css'`), and those of `@k8ordo/ui` when they import none.
- Give every element the module styles a class of its own. Style markup the component does not write, such as rendered Markdown, inside `@scope (&)`.
- Leave `@font-face`, `@property` and modes such as `.dark` to the global CSS. A mode overrides tokens; a module does not reach outside itself to follow it.
- Reach a class in a way its type can say: `styles.card`, or `styles[size]` where `size` is a union of string literals.
- Every rule is always on. Where a line has a reason to break one, say it in a disable comment on that line: `/* css-modules-disable-next-line tokens/color -- the brand mark is always white */`.
- Update `web-features` as browsers ship. A feature every core browser ships is reported until `web-features` counts it.

## What it does not own

- Building CSS Modules: Vite, or whichever bundler the application uses. The package transforms nothing, and what it reports never changes a build.
- The cascade layer a module goes in: the global CSS declares the layers, and a module writes `@layer` where it needs one.
- Whether a value is valid for its property, and rules about CSS in general: Stylelint, or the bundler.
- JavaScript, HTML and SVG outside Baseline: `@k8ordo/lint`'s `baseline` preset.
- Whether a feature is Baseline: `web-features`, the data the check reads.

## Reference

- [Types](references/types.md): the `contentMappers` entry, the keys of a module and the flags other tools need
- [css-modules check](references/check.md): the paths, the projects, the output, the exit codes and the errors
- [Tokens](references/tokens.md): where the tokens come from, the categories and the breakpoints
- [Rules](references/rules.md): `usage/*`, `pure/*`, `baseline`, `syntax` and `invalid-composes`
- [Disable comments](references/disable-comments.md): the two forms, and what `invalid-disable` reports
