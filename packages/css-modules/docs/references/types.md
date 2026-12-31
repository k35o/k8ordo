# Types

How TypeScript reads a `.module.css`, and what the other tools that open the tsconfig need.

## `contentMappers`

```json title="tsconfig.json"
{
  "contentMappers": [{ "package": "@k8ordo/css-modules" }]
}
```

The package is a TypeScript content mapper. When a `.module.css` enters the program, TypeScript asks it what the stylesheet reads as.

### Behavior

- `css-modules check` reads the same entry. A directory whose `tsconfig.json` has it is a [project](check.md#projects).
- An entry inherited through `extends` counts, and so does one in a tsconfig of the same directory that `tsconfig.json` references, such as `tsconfig.app.json`.
- Without the entry, the import falls back to the `*.module.css` declaration Vite or Next.js ships, under which every key is a `string`.
- A stylesheet that does not parse reads as a module without keys. `css-modules check` and the bundler say why.

### Type

For a stylesheet with `.container` and `.primary-btn`, TypeScript sees:

```ts
declare const styles: {
  readonly container: string;
  readonly 'primary-btn': string;
};
export default styles;
```

The keys are the names the bundler scopes:

- Classes, also inside `:is()`, `:not()`, `:has()`, nested rules and the prelude of `@scope`. An escaped name is decoded: `.sm\:hidden` is `"sm:hidden"`.
- Ids.
- `@keyframes` names, and the names `animation` and `animation-name` refer to.
- View-transition classes named in `::view-transition-*(.name)`.

These are no keys:

- Anything `:global` holds.
- The names `composes` lists: only the class that composes is a key.
- `@value` names, container names, grid areas and `view-transition-name` values.

### In an editor

Go to definition on `styles.container` opens the stylesheet where it first declares the class. Renaming a key renames it in every selector, `@keyframes`, `animation` and `composes` of its stylesheet. Two places keep the old name: a `composes … from` in another stylesheet, and a name the stylesheet escapes.

## `--runExternalCode`

A content mapper runs code of a package, so every tool that opens the tsconfig asks for permission, each in its own way.

| Tool                                              | How to allow it                                       |
| ------------------------------------------------- | ----------------------------------------------------- |
| `tsc`                                             | `tsc --noEmit --runExternalCode`                      |
| `vp check` and `vp lint`, for type-aware lint     | `TSRS_LINT_RUN_EXTERNAL_CODE=1 vp check`              |
| `vp staged`, when it runs one of them             | `TSRS_LINT_RUN_EXTERNAL_CODE=1 vp staged` in the hook |
| `vp pack` and tsdown, when they emit declarations | `dts: { tsgo: { runExternalCode: true } }`            |
| TypeScript 7 in VS Code                           | Trust the workspace                                   |
| `css-modules check`                               | Nothing: it allows the package itself                 |

Without the flag, `tsc` stops with:

```text
error TS18068: Content mappers require the '--runExternalCode' command line flag to be enabled.
```

### Next.js

`next build` runs `tsc` without the flag, so it stops at the same error. Turn its type check off and run `tsc` yourself:

```ts title="next.config.ts"
import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  typescript: { ignoreBuildErrors: true },
};

export default nextConfig;
```

```json title="package.json"
{
  "scripts": {
    "typecheck": "next typegen && tsc --noEmit --runExternalCode"
  }
}
```

### tsdown

tsdown reads the extensions of a content mapper from the tsconfig alone. List them in the entry of the tsconfig it builds with:

```json title="tsconfig.json"
{
  "contentMappers": [
    { "package": "@k8ordo/css-modules", "extensions": [".module.css"] }
  ]
}
```
