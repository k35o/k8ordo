# css-modules check

The command that checks the stylesheets of an application.

## `css-modules check`

```bash
css-modules check [--format text|github] [path...]
```

Checks every CSS Module and every stylesheet of the [projects](#projects) around and below the paths, and reports the problems of the files under the paths.

### Parameters

- `path` — a directory or a file. The default is the working directory.
- `--format` — `text`, the default, prints one line per problem. `github` prints GitHub Actions annotations.

### Behavior

- Each project is read as a whole and only the files under the paths are reported, so `css-modules check src/features/cart` still counts a class as used when a file outside that directory uses it.
- A path in a project is enough: `css-modules check` from `src/` checks the project above it.
- It writes nothing, and takes the same time for one file as for its project.

### Output

The problems are sorted by file and position, and each project ends with a line of its own:

```text
src/card.module.css:3:12 error tokens/spacing: 13px is a raw value for spacing; use var(--spacing), alone or multiplied in calc()
src/card.module.css:6:1 error usage/unused-class: .titel is never used
css-modules: 2 problem(s) in . (modules: 1, stylesheets: 1, tokens: color, spacing)
```

- `modules` — the CSS Modules checked.
- `stylesheets` — the stylesheets of the global CSS checked: those of the project, not those of a package.
- `tokens` — the [categories](tokens.md#categories) the global CSS declares a token of. The values of the others are not checked. `none` means that no token was found.

### Exit codes

| Code | Meaning                                                               |
| ---- | --------------------------------------------------------------------- |
| 0    | No problems                                                           |
| 1    | Problems were found                                                   |
| 2    | It could not run. One line on stderr says why (see [Errors](#errors)) |

### Example

```yaml title=".github/workflows/ci.yml"
- run: pnpm exec css-modules check --format github
```

Before a commit, check the whole project once rather than the changed files, since a change to one file can leave a class of another unused:

```ts title="vite.config.ts"
import { defineConfig } from 'vite-plus';

export default defineConfig({
  staged: {
    '*.{css,ts,tsx}': () => 'css-modules check',
  },
});
```

## Projects

A project is a directory whose `tsconfig.json` lists `@k8ordo/css-modules` in `contentMappers`, or references a tsconfig in the same directory that does.

### Behavior

- For each path, the nearest project at or above it is checked, and every project below it. One `css-modules check` at the root of a monorepo checks each application with its own tokens.
- `node_modules` and directories that start with a dot are not searched.
- The CSS Modules of a project are `src/**/*.module.css`, leaving out `node_modules` and directories that start with a dot.
- The sources of a project are the files of its TypeScript program. A file the tsconfig does not include, a declaration file, and a JavaScript file without `allowJs` are not read, so a class used only there is reported as unused.
- The global CSS of a project is what [its sources import](tokens.md#global-css).

## Errors

Each is printed on stderr as `css-modules: …`, or as an annotation with `--format github`, with exit code 2. Paths are relative to the working directory.

```text
no tsconfig.json in or around . lists @k8ordo/css-modules; add { "package": "@k8ordo/css-modules" } to its contentMappers
```

No project was found.

```text
src/pages does not exist
```

```text
nothing to check in docs: no project has a CSS Module, a stylesheet or a source file there
```

```text
unknown format "xml"; use text or github
```

```text
src/main.tsx:2:8: cannot resolve "./globals.css"
```

A source imports a stylesheet that does not resolve. A stylesheet that does not resolve an `@import` is named the same way.

```text
src/globals.css:1:1: Unclosed block
```

A stylesheet of the global CSS does not parse, so its tokens are not known. A CSS Module that does not parse is a problem of its own instead, [`syntax`](rules.md#syntax).

```text
src/a.css → src/b.css → src/a.css import each other
```

```text
src/globals.css:1:1: global CSS cannot import a CSS Module
```

```text
check reads the sources with TypeScript 7.1.2 or later; install it next to @k8ordo/css-modules
```

```text
the baseline rule reads web-features, which is not installed; add web-features to the devDependencies of the project
```

When TypeScript cannot read a `tsconfig.json`, or the package is listed where it is not installed, the file is named with what TypeScript says about it.
