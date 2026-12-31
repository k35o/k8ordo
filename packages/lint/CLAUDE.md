# Agent guide — packages/lint

`@k8ordo/lint` owns the oxlint rules for what an application writes with the family and no type can refuse: `k8ordo/no-limited-availability` (JavaScript, HTML or SVG that `web-features` does not count as Baseline newly available), `k8ordo/no-literal-path` (a path on this origin written as a string where a URL goes) and `k8ordo/no-module-level-text` (`@k8ordo/i18n`'s `text()` called where it runs once, as the module loads), with a preset for the family's bar (`baseline`) and one per package whose rules they are (`router`, `i18n`). Its API and behaviour are documented in [`docs/`](docs/GUIDE.md), shipped in the package; this file holds what the code cannot say. The family's shared rules are in the root [`CLAUDE.md`](../../CLAUDE.md).

It is neither a concern package nor the foundation, and imports no other member. It does not own checking a path against the route table (`@k8ordo/router`'s types), rules about JavaScript or React in general (`@k8o/oxc-config`), whether a feature is Baseline (`web-features`, which the application installs and updates), CSS (`@k8ordo/css-modules`), or which files an application lints (its own configuration).

## Commands

```bash
pnpm test        # the rules through oxlint's RuleTester, in Node
pnpm typecheck
pnpm build       # first, before `pnpm check` anywhere: the root config loads dist/
pnpm check       # check:write to auto-fix
pnpm check:package
```

## Why it is built this way

- **A rule belongs here only when no type can hold it.** `href()`'s pattern is checked by `Register`; a rule that repeats a type check is noise. Each rule exists because no type can say it: React types `href` as `string`, a `text()` call cannot tell by type where it runs, and no type says whether every core browser ships a feature.
- **The rules read names, not packages.** They know `redirect` from `@k8ordo/framework/server`, `text` from `@k8ordo/i18n` and the words `href()` and `withBase()` in their messages as strings, and import no member. A member that renames one of them changes the rule in the same release; the `versioning.fixed` group is what makes that one release.
- **Only literals are reported.** A JS plugin sees the syntax, not the types, so a variable that holds a path cannot be followed. A template literal that starts with a value is left for the same reason: `` `${href('/search')}?q=…` `` is the right spelling of a URL with a search.
- **A name is resolved through its scope.** An import is matched by the binding a call resolves to, so `import { text as t }` is found and a local `text` that hides the import is not. The global `navigation` is the one no binding in the file declares; `isGlobalReference` was not used because it counts only the names an application's `env` or `globals` declare, so the rule would depend on that setting.
- **One preset per package, not one for the family.** A Next.js application with `@k8ordo/i18n` writes `<Link href="/x">`, Next.js's own way, which `k8ordo/no-literal-path` would report. An application lists the presets of the packages it uses, and the rules stay without options. `baseline` is the one preset named after what it holds rather than a package: Baseline newly available is the bar every member is built to and `@k8ordo/framework` builds for, so it belongs to no one package.
- **Baseline is read from `web-features` as the rule first runs, never bundled.** Its data changes each week as browsers ship, so the application owns its version (an optional peer) and can update it the day it is published; a copy pinned in this package would hold a shipped feature back until the next release. The rule reads it with `createRequire` inside `create`, because every `vite.config.ts` that imports a preset loads this module, and five megabytes of JSON would be parsed for a config that never lints.
- **`no-limited-availability` looks a name up as a BCD key.** A global is tried as `javascript.builtins.X`, `api.X` and `api.Window.X`; a member as a static, a namespace member, or a member of the interface of the global's one instance (`navigator` is a `Navigator`, a table taken from TypeScript's `lib.dom.d.ts`, which TypeScript 7 no longer ships); JSX as `html.elements` and `svg.elements`. The first key `web-features` knows decides. A name it does not know is left, so a guess costs nothing but a miss. A member of an instance needs its type, which a JS plugin does not get, so it is not seen.
- **A preset names the plugin by its package name.** oxlint refuses a relative `jsPlugins` specifier in a configuration given through `extends`; a package name resolves from the application's configuration file.
- **`vite-plus` is a required peer** because the rules run in the oxlint it bundles, and the version its JS plugins were tested in is the lower bound. The application's `vite.config.ts` imports the presets, so it already has it.
- **The default export's type is narrowed** to what a reader of the plugin sees (`meta.name`, each rule's `meta.messages`), so the shipped `.d.ts` names nothing from `vite-plus`, whose plugin types are still alpha upstream. The rules are typed with `vite-plus/lint/plugins` inside.
- **The rules are written for oxlint, not ESLint.** They use `create`, which ESLint also reads, but nothing here is tested under ESLint, and the docs promise only Vite+'s oxlint.

## Tests

- `src/*.test.ts` run each rule through oxlint's `RuleTester` (`vite-plus/lint/plugins-dev`), which parses every case with oxlint's own parser, so a case is source code, never a hand-built AST. `RuleTester.describe` and `RuleTester.it` are set to `vite-plus/test`'s, and every case has a `name` stating a guarantee.
- `no-limited-availability`'s tests hand the rule a small `web-features`-shaped fixture, never the installed data, so a feature that becomes Baseline does not break a test. A case that needs a built-in declared as a global (`Error`) declares it in its `languageOptions.globals`, as an application's configuration does; without that, oxlint leaves it in `through`. `RuleTester` cannot expect a throw, so the refusal of unreadable data is tested on `indexWebFeatures` directly. The refusal when `web-features` is missing is not tested: it is installed here.
- The repository's root `vite.config.ts` is the integration check: it extends `i18n` and `baseline` everywhere (`baseline` turned off for the tests, which reach no visitor's browser) and spreads `router` into an override for `apps/docs`, `examples/static-basic` and `examples/server-basic`, so `pnpm check` loads all three presets by package name from `dist/`, and `baseline` reads the `web-features` the catalog pins.
- Test names state a guarantee, in English. Comments and commits are Japanese, except `docs/` and this file.
