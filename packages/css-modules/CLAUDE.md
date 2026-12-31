# Agent guide — packages/css-modules

`@k8ordo/css-modules` owns the types of CSS Modules (a TypeScript content mapper) and `css-modules check`, which holds the CSS of an application to its design tokens, to Baseline newly available, and to what it uses. Its behaviour is documented in [`docs/`](docs/GUIDE.md), shipped in the package; this file holds what the code cannot say. The family's shared rules are in the root [`CLAUDE.md`](../../CLAUDE.md).

It is neither a concern package nor the foundation, and imports no other member. It does not own building CSS Modules or putting them in a layer (the bundler, the global CSS), JavaScript, HTML and SVG outside Baseline (`@k8ordo/lint`), whether a feature is Baseline (`web-features`, which the application installs and updates), or CSS in general (whether a value is valid, how it is formatted).

## Commands

```bash
pnpm build       # first: the mapper and the CLI tests run dist/
pnpm test        # in Node
pnpm typecheck
pnpm check       # check:write to auto-fix
pnpm check:package
```

## Why it is built this way

- **No configuration file.** The `contentMappers` entry the types need already says which directory is an application, its program says which stylesheets it loads, and `src/**/*.module.css` is where the family writes modules. Whatever a setting could say is either there already or an exception, and an exception is a comment beside the line it is about. Do not add an option for what one application wants.
- **Every rule is always on, `baseline` included.** The rules are the family's own bar, as `@k8ordo/lint`'s are; a rule that is not worth holding everywhere does not belong here. This is also why `web-features` is a required peer, unlike in `@k8ordo/lint`, where only one preset reads it.
- **`@k8ordo/ui` is named in `src/stylesheets.ts` and is no peer.** It is looked up from the application, and an application without it works. Declared as a peer, it would close a cycle once `packages/ui` is checked by this package.
- **Tokens are read from the imports of the program, not from a list.** A list of stylesheets drifts from what the application loads. `@k8ordo/ui`'s stylesheet is the fallback because an application on the framework may take it without an import of its own.
- **Resolution ignores `NODE_PATH`** (`src/resolver.ts`). pnpm's bin shims set it to the dependencies of the whole workspace, so an application without `@k8ordo/ui` would be held to its tokens.
- **The content mapper never reports a diagnostic.** After one, `tsc` reports no type error anywhere in the program. A stylesheet that does not parse reads as a module without keys, and `check` reports the syntax error.
- **`check` reads each project whole and filters the report.** Whether a class is used is a fact about the project, so a path narrows what is printed, never what is read.
- **`css-tree` runs with csstools' syntax patches** (`src/csstree.ts`), the pair stylelint ships: its own data lags behind the platform, and a value it cannot parse is not judged.
- **It has no JavaScript API.** The package is a command and a content mapper. `exports` holds `./package.json` alone, which TypeScript reads to find the mapper.

## Tests

- `src/*.test.ts` run in Node. The rules are tested on strings, with an empty Baseline (`NO_BASELINE` in `src/testing.ts`) so that a test of another rule does not move with `web-features`. `src/baseline.test.ts` gives the rule a small `web-features`-shaped fixture for the same reason.
- `src/projects.test.ts`, `src/usage.test.ts` and `src/mapper.test.ts` write an application into a temporary directory and link this package into its `node_modules`, so TypeScript runs `dist/mapper.mjs`. `src/cli.test.ts` runs `dist/cli.mjs`. Build before running them.
- `src/bundler-parity.test.ts` compares the keys of the type and the `pure/*` rules with what lightningcss and `postcss-modules` really do. A selector those two treat differently is pinned there, in `src/fixtures/css-cases.ts`.
- `src/fixtures/ts-cases.ts` holds the ways a source can use a module, each with the classes a person judged unused. A new way of writing it goes there.
- Test names state a guarantee, in English. Comments and commits are Japanese, except `docs/` and this file, and the comments that came with the code from better-css-modules.
