# Agent guide — k8ordo

k8ordo is the monorepo for the `@k8ordo/*` packages. Vite+ (`vp`) is the unified toolchain — dev, build, test, lint/format (Oxlint/Oxfmt) — with CSS Modules on semantic design tokens, checked by better-css-modules. `@k8ordo/ui` is the first of them; `apps/docs` documents them all.

## What k8ordo is for

**React and Baseline at their newest, delivered one application concern per package.** Each concern package works on its own in any React 19 application, and the packages cooperate when combined.

The family is built for the author's own sites (k8o and the like). When a decision splits, their needs win: an outside environment is supported, but the design is not bent to fit it. "Newest" stops at React's stable releases and Baseline _newly available_ — no canary or `unstable_` APIs, and no feature that has not reached all four core browsers.

A package is cut along a concern of the application — its pathname, its state, its locale, its colour scheme, its forms, its components, its synchronization with the systems outside React — not along a platform feature. A new standard is taken in as the inside of the concern it serves.

### Two layers

- **Concern packages** — `@k8ordo/state`, `@k8ordo/i18n`, `@k8ordo/form`, `@k8ordo/color-scheme`, `@k8ordo/ui`, `@k8ordo/effects`. Each owns one concern and works on its own wherever React 19 runs: Next.js, plain Vite, or `@k8ordo/framework`. Working without the rest of the family is what makes it a package of its own. Each one's tests run without the foundation.
- **Foundation** — `@k8ordo/router` and `@k8ordo/framework`. They are what an application is built on, so they do not promise to run inside another framework: the router runs in any Vite application, with or without the framework, and the framework is Vite plugins.

Below both layers sits `@k8ordo/field`, the vocabulary a value is declared in: its kind, its constraints, its default, and the words a form shows. It is no concern of its own and imports no other member. Every package that takes or makes a declaration — state, form, color-scheme, i18n, the router's types and the framework — requires it as a peer and exports no `field` of its own, so an application imports `field` from it alone; each package refuses, by type where it can and by name otherwise, the declarations its place cannot hold.

Beside them sits `@k8ordo/lint`, the oxlint rules for what an application writes with the family and no type can refuse: a path written as a string instead of `href()`, a `text()` called at module scope. It is no concern of its own and imports no other member: a rule reads the source the application wrote, never a package. Its presets are named after the package whose rules they hold (`router`, `i18n`), so an application turns on the rules of the packages it uses.

### Between packages

- A package **requires** another only when it is built on that one's capability (`@k8ordo/color-scheme` keeps the preference through `@k8ordo/state`). A package that only works better beside another takes it as an **optional** peer and works without it.
- What two packages agree on only when they are combined — a name on `globalThis`, a shared context, how a pathname is normalized — is a promise between them. It is declared (the optional peer) and written once, in `@k8ordo/contracts` (`packages/contracts`), which the members bundle at pack time; it is never spelled again in each package.
- **`@k8ordo/i18n` is added, never assumed.** No package requires it, and nothing is arranged as if every application had it. Without it, the wording a package shows the visitor is Japanese; adding it is what makes that wording follow the current locale, and an English-only application adds it with a set of `en` alone.
- An entry point for one environment (`@k8ordo/ui/tailwind.css` for a Tailwind project) is allowed. Within one environment there is still one way to do each thing.

## Principles

These settle a design question before taste does.

- **One way to do one thing.** Within one environment, a purpose has one API. A second spelling of the same thing — an overload that takes either a schema or a definition, a setter beside the owning package's update — is removed, not documented.
- **Separation of concerns.** A package owns one concern and a module one job. What a package does not own is written down (each guide's "What it does not own"), and a feature that belongs to another concern goes there.
- **Single source of truth.** A fact is declared once and everything else is derived from it — the route table, the locale set, a state's definition. A value the application has to pass twice, to two components or two calls, is a design bug.
- **Parse, don't validate.** What crosses a boundary — the URL, storage, a cookie, `FormData`, route params — is parsed once where it enters, into the type the code behind it trusts.
- **Refuse mistakes, salvage data.** A developer's mistake — a definition, an option, a missing registration — is refused by name, as a type error where it can be and at run time otherwise; nothing falls back silently. A visitor's data — a stale URL, an old storage row, a corrupt cookie — is salvaged to its defaults instead, since the visitor cannot fix it.
- **The pit of success.** The default is the safe and accessible one: escaping, CSP nonces and hashes, forced colours and contrast. The right thing takes no option; a risky one takes a visible option.
- **Progressive enhancement.** The first render and a submission work before JavaScript runs — values in the DOM, constraint attributes, GET forms, Server Actions, declarative dialogs and popovers. JavaScript adds to a page that already works.
- **Delete what the platform catches up with.** When React or the browser ships what a package does by hand, the hand-made version goes, and so does a package left with nothing to do.

Kept in mind without being named: least astonishment, the package-coupling principles (no cycles, depend in the direction of stability, never on what you do not use), and YAGNI / KISS. Where a principle can be checked mechanically, a test checks it, as `pnpm check:no-polyfills` does for "no polyfills".

## The shape of an API

The same thing is written the same way in every package.

- **A concern is configured by one definition.** `defineX(id?, { … })` returns it: the identifier first when the concern needs one, then one options object, never further positional arguments. Every other API takes the definition rather than a repeat of its options.
- **Outside React, a definition's methods.** Reading on the server, building a link, writing a cookie: `def.parseCookies(…)`, `locales.negotiateRequest(…)`. A definition is shared by importing its module on both sides; what crosses the server–client boundary as a prop is data, never a definition carrying functions.
- **Inside React, hooks shaped like `useState`.** A hook that only reads returns the value; one that reads and writes returns `[value, update]`; it returns an object only when there are more tools than that (`useForm`). A hook that only subscribes — it calls the application back and has nothing to hand it — returns nothing (`useWindowEvent`, `useInterval`); one that only writes returns the function that writes (`useBroadcastChannel`'s `post`, `useTimeout`'s `restart`). A value another package keeps is written through that package's update, not a second setter.
- **A provider only for a writer.** A provider (or an inline script) exists when one owner per page has to write something — the class on `<html>`, the intercepted navigation. A value is read from its definition, never handed down a provider only to be read. The one exception is an entry for an environment that leaves no other way to read it: `@k8ordo/i18n/next`'s `LocaleProvider` only hands the locale down, because Next.js renders a layout and its page side by side, so the root layout's `[locale]` reaches the page's Client Components through nothing else.
- **Under the framework, the application does not place them.** `@k8ordo/framework` finds a concern's definition by its file (`src/color-scheme.ts`, as it finds `src/i18n.ts`), puts its script in `<head>` — signed for the page's CSP — and its provider around `<body>`; the application writes the definition once and nothing in the root layout. Outside the framework, the application renders the script and provider the definition derives.
- **Entry points.** `.` is the default. `/server` holds only what must not reach the browser (form's derivation, the framework's request). `/testing` holds the cleanup of every package that keeps a registry or a `globalThis` slot, so a test never touches another package's internal names.
- **An error starts with the API that refused it** — `defineLocales: …`, `useForm: …` — and names what is missing. A refusal of the framework's build or `vite dev` starts with `framework:`, and one about a route file with its kind (`guard.ts: …`); `k8ordo:` starts only a log line. It is a `TypeError` when a value handed over is wrong — a definition, an option, an argument — and an `Error` when the call is in the wrong place or comes before what it needs is set up. Nothing throws a `RangeError`: an out-of-range argument is a value handed over.

## What goes in `@k8ordo/*`

`@k8ordo/*` holds **primary libraries only** — the ones an application imports and builds on. Tools that plug into someone else's ecosystem (a lint config for JavaScript or React in general, bundler plugins, Storybook addons) do not go here; they live in their own repositories under `@k8o/*` or unscoped names. Being a support tool is not a lesser thing — it is a different thing, and mixing the two makes the scope meaningless.

The family's own framework is primary, not a support tool, even though it is delivered as Vite plugins. Vite+ is the infrastructure the foundation stands on, so a plugin that defines what an application _is_ (its route grammar, its execution boundaries, how it is built and served) is the foundation an app builds on, not an addon to someone else's ecosystem. The test is who the artifact serves: `@k8ordo/framework` serves k8ordo applications, and an eslint config serves eslint.

The same test admits `@k8ordo/lint`. Its rules are the family's own rules — the ones a type cannot hold, such as building every URL of the route table with `href()` — and they run in the linter Vite+ bundles, so it serves k8ordo applications as the framework does, and a rename in a member and the rule that names it ship in one release. A rule about JavaScript or React in general serves the linter, and stays in `@k8o/oxc-config`.

The same test draws the line in `@k8ordo/ui`'s generative UI. The catalog (`@k8ordo/ui/catalog`, `@k8ordo/ui/catalog/render`) is a description of this library — what each component is, the props a model may write, which prop holds a field's value, and how each is drawn — so it is primary: it serves an application that already uses `@k8ordo/ui` and wants an LLM to compose _these_ components. The glue from that catalog to a format (json-render, OpenUI, A2UI), to the AI SDK, or to MCP Apps (a server whose App draws with `@k8ordo/ui`, and a chat that hosts Apps) plugs into someone else's ecosystem, so `@k8ordo/ui` publishes none of it and depends on none of those packages. `examples/ui-integrations` keeps a working copy of each glue under CI, for an application to copy and own; a new format is a new file there, never a change to the catalog.

Two directories here are not members: private workspace packages, bundled at pack time and never published. `packages/framework-engine` is the machinery `@k8ordo/framework` bundles. `packages/contracts` (`@k8ordo/contracts`) is what members agree on when they are combined — every name the family keeps on `globalThis`, the context a tree's pathname is provided under, how a pathname is normalized, which navigations the router intercepts, how the current locale is read, which browsers an application is built for — written once, and bundled by every member that keeps or reads one of them (`deps.alwaysBundle` in its `vite.config.ts`). A name on `globalThis` is spelled nowhere else. `pnpm check:principles` (`scripts/check-principles.ts`, run by `pnpm check`) refuses a `Symbol.for('@k8ordo/…')` outside it, a concern package (`state`, `i18n`, `form`, `color-scheme`, `ui`, `effects`) importing `@k8ordo/router` or `@k8ordo/framework`, any package importing a value from an `@k8ordo/*` it declares only as an optional peer (a type-only import is how a package binds to what an application registered there, such as `@k8ordo/i18n`'s `Register`), `@k8ordo/field` or `@k8ordo/lint` importing any `@k8ordo/*`, generated code importing what is not `@k8ordo/framework` or one of its peers, and a published package's built `dist/` importing a private one, which npm cannot install (a member that reads `@k8ordo/contracts` without listing it in `deps.alwaysBundle` passes its tests, publint and attw).

Every package here shares the same discipline:

- **React 19 and RSC are assumed.** No compatibility path for an older React is kept, and nothing is wrapped to run without React.
- **Anything at Baseline _newly available_ is fair game, and nothing else is carried.** Newly available, not widely available: a feature is usable the moment all four core browsers ship it, without waiting the further 30 months. No polyfills, no fallbacks, no legacy branches. This is not a decision to drop old browsers — a library built out of the newest features never ran on them in the first place. `pnpm check:no-polyfills` enforces the dependency half of this in CI; the rest is on the author, since checking Baseline usage itself (JS _and_ CSS) would take a linter of its own.
- **Identifiers name what the package owns, never the scope.** The scope already says `k8ordo`, so `ToastProvider`, not `OrdoToastProvider`.

## Adding a package

1. `packages/<name>/` with its own `package.json`, `tsconfig.json`, and `vite.config.ts` (the `pack` section defines the publishable build), plus a `check:package` script (`publint` + `attw`) so CI validates the tarball. There is deliberately no template: each manifest is copied from the nearest sibling and kept small enough to read. Copy the root `LICENSE` in as well: a tarball holds only the package's own directory, so the root file never reaches npm, and `pnpm check:principles` fails until it is there.
2. **Ship the package's own docs with it**: a `docs/` directory listed in `files`, so an agent reads the exact installed version out of `node_modules/@k8ordo/<name>/docs/`. The home page promises this on behalf of every package ("readable by agents"), so a package that does not ship docs makes that claim false. The shipped docs are the one reference for the package's API and behaviour, and `@k8ordo/state` is the pattern: `GUIDE.md` as the entry point (what it owns, install, a quick start, the rules, what it does not own, then a link to every reference), `references/*.md` behind it (one export per `##`: its signature, parameters, returns, behaviour, the errors it throws quoted as thrown, and an example), and `llms.txt` as the index. Facts come from the source and the tests, never from the old docs. Every package also has a `README.md` (the npm page: pitch, install, peer table, quick start, the "AI Agent Documentation" block) and a `CLAUDE.md` (what it owns and does not, the commands, why it is built this way, how its tests run; no API, which the docs hold), with an `AGENTS.md` that is a symlink to it. The README's peer table sits between `<!-- peers -->` and `<!-- /peers -->`, and `scripts/sync-peer-tables.ts` rewrites its Version and Required columns from `package.json` (an internal `workspace:^` peer as the version the pending release plan gives it): for a new peer, write the row with only its "Needed for" cell and run `pnpm check:write`; `pnpm check` fails on drift, on a peer without a row, and on a row that is not a peer.
3. Examples are built from the family's own pieces: an application on `@k8ordo/framework`, one per mode (`examples/static-basic` on `mode: 'static'`, `examples/server-basic` on `mode: 'server'`), using whichever `@k8ordo/*` packages it needs. An example is where the family is seen working together, so it composes packages freely; which package broke is what each package's own tests say. A concern package is also shown inside someone else's framework, because working wherever React runs is what makes it a package of its own: `examples/nextjs` runs `@k8ordo/ui`, `@k8ordo/state`, `@k8ordo/i18n`, `@k8ordo/color-scheme`, `@k8ordo/form` and `@k8ordo/effects` on Next.js's App Router — built and opened in each browser engine by CI, as the framework applications are — and `@k8ordo/ui` keeps its `ui-*` examples on plain Vite.
4. Docs go under `/<name>/…` on the site: a landing with a live demo of the real package (`PackageLanding`, `DemoWindow`), a `/<name>/get-started` page, three to six task-based pages under ガイド (`LearnPage`), and `/<name>/reference` with a page per shipped reference (`ReferencePage`, which renders the shipped markdown), all listed in `PACKAGES` (`apps/docs/src/data/packages.ts`). Only `/` is shared, plus `/llms.txt`, the one index across every package. The rest follows from step 2 with nothing to register: the site reads `packages/*/package.json`, and every package that is not `private` and lists `docs` in `files` has its shipped `docs/` served verbatim as markdown twins at `/<name>/docs/…` and its `docs/llms.txt` joined into `/llms.txt` in `PACKAGES` order. A package that ships docs without an entry in `PACKAGES` fails the docs build, as does an entry whose package ships no `docs/llms.txt`, or a `docs/llms.txt` that has lost its `When installed via npm, these docs live under …` line (the site's copy swaps it for where the site serves them) or links to anything but the markdown in its `docs/` (the only files the site copies). `@k8ordo/ui` is the one exception to the layout: its twins stay at `/docs/…` and its design spec at `/design.md`, because they predate the package-first rule and links to them are already published. See `apps/docs/CLAUDE.md`.
5. CI picks the package up automatically for `tests` and `package` (both filter `./packages/*`). The `tokens` (prop extraction) and `vrt` jobs stay pinned to `@k8ordo/ui` — props and screenshots are specific to a styled component library. A package that ships a `'use client'` module is the one exception to "automatically": list it in `CLIENT_UNBUNDLED` (`packages/framework-engine/src/plugin/core.ts`), which keeps it out of the framework's browser prebundle so a page never loads two copies of it; `core.test.ts` fails until it is listed.
6. First publish of a brand-new package name cannot use OIDC: a trusted publisher can only be configured on a package that already exists. Publish once by hand **before** the branch lands on `main` — the merge push itself enters publish mode, and `pnpm publish` E404s on a name npm does not know yet. Publish in dependency order (a package before anything that depends on it), then register the trusted publisher (`k35o` / `k8ordo` / `release.yml`) for each and let CI take over. While a release PR is open (intents are pending), the order flips, for two reasons: `pnpm pack` writes each `workspace:` range from the sibling's version in the tree it packs, so a package packed from `main` pins its peers to the versions the release is about to replace (`@k8ordo/framework` packed from `main` says `@k8ordo/router: ^0.1.0` while the release ships router 1.0.0, and the two cannot be installed together); and a package with no ledger entry releases its manifest version verbatim only while npm does not have it, so a version published by hand before the release PR is regenerated gets bumped off. The merge push then only regenerates the release PR, so land the branch first, check the PR's plan (`pnpm change status` on `pnpm-release/main`), pack the new package from `pnpm-release/main`, where the plan is applied, confirm its peers in the tarball, publish it, and merge the release PR with no other push to `main` in between.
7. **An internal dependency is `workspace:`, in `peerDependencies` too.** pnpm's release plan refuses a plain range there (`Internal dependencies must use the workspace: protocol so that dependency ranges never need rewriting at release time`), and the whole Release job fails before it can open a release PR.
8. **Add it to the `versioning.fixed` group** in `pnpm-workspace.yaml`, with its manifest at the group's current version. Every published package shares one version, and a release of any member releases all of them at it, changed or not. `pnpm change check` (CI's Lint job) fails as soon as one member's manifest differs from the others, an unpublished one included.

## Documentation language

**Anything an agent reads is English. Everything else may be Japanese.**

English, because an AI coding assistant consumes it directly:

- `CLAUDE.md` / `AGENTS.md` at every level
- `packages/*/docs/**` — shipped inside every npm package and read out of `node_modules/@k8ordo/<name>/docs/`
- `.claude/skills/**`
- Any string a generator writes into those files (see `packages/ui/scripts/generate-component-docs.ts`)
- Any text a published package emits at run time for the developer — a thrown error, a `console` warning, a string inside a value it returns. An agent reads it in a stack trace or a failing test, next to docs that are English already. This does not cover the localized copy a component shows the person using the page (`@k8ordo/ui`'s and `@k8ordo/form`'s dictionaries): that follows the page's locale.

Japanese is fine elsewhere: commit messages, PR and issue text, code comments,
output of the repository's own tooling (scripts, generators, CI), and the
documentation site's own copy (which is bilingual with Japanese as the default
locale).

## Commands

```bash
pnpm build              # build all packages and apps (the docs site included)
pnpm typecheck
pnpm test
pnpm check              # lint/format check (pnpm check:write to auto-fix)
```

## Gotchas

- Run `pnpm build` before `pnpm check` / `pnpm typecheck` on a fresh checkout or worktree: the root `vite.config.ts` loads `@k8ordo/lint`'s presets and plugin from its `dist/`, so without it no lint starts at all, and docs/examples resolve `@k8ordo/*` types from each package's `dist/`, so without it type-aware lint reports bogus `no-unsafe-*` errors (and parallel checks can die with exit 137). CI builds in the install action. The framework applications (`apps/docs`, `examples/static-basic`, `examples/server-basic`) also type-check and type-aware-lint against their generated `.k8ordo/`, which a build of that application writes — `pnpm build` writes the docs one and `pnpm build:examples` the examples', so run them before a typecheck or check there; CI's `types` and `lint` jobs run `k8ordo generate` in all three first. `pnpm exec k8ordo generate` in an application's directory writes it alone, building nothing. Without the table every pattern is a type error that says `no route table is registered`. `examples/nextjs` lints the same way against the `.next/types/` that its build or `next typegen` writes (its `typecheck` script runs `next typegen` itself); CI's `lint` job runs `next typegen` there.
- Browser tests run in Chromium, Firefox, and WebKit — `pnpm test` runs all three, so install them once with `pnpm exec playwright install chromium firefox webkit`. `TEST_BROWSER=<engine>` narrows a run to one; CI runs one engine per job the same way, and splits Firefox's and WebKit's package tests over two jobs each with `--shard` (WebKit keeps every test file's iframe until the run ends, and one job's worth runs out of memory; Firefox spends close to three times Chromium's CPU on the same tests, and one job's worth runs out of CPU on the 4-vCPU runner). Every browser-mode `vite.config.ts` and every test that launches Playwright itself reads that variable, so a new one does too. VRT is the exception: it captures in Chromium only.
- Use `type`, not `interface` — except `Register` (router, i18n, and the generated `.k8ordo/register.gen.ts`), which exists to be merged.
- No `@ts-ignore` — use `@ts-expect-error` with an explanation.
- No skipped tests (`test.skip`, `describe.skip`).
- The pre-commit hook (`vp staged`) runs `vp check --fix` and auto-stages the fixes. `pnpm install` installs it, unless the clone's `core.hooksPath` points elsewhere; `pnpm exec vp hooks status` says whether it is active, and when it is not, run `vp check` on what you changed before committing.

## Storybook

Storybook lives in `packages/ui` only; there is none at the root. Run its CLI there as `pnpm exec storybook …`. The commands below print instructions for the installed Storybook version: follow what they print.

- Before choosing components or props, run `pnpm exec storybook skills component-docs` and follow it.
- Before writing or changing stories, run `pnpm exec storybook skills write-stories`.
- After a UI change, run `pnpm exec storybook tools test run --changed`. It runs the `components` project only (see `packages/ui/CLAUDE.md`).
- For a review when asked, run `pnpm exec storybook skills ui-review`. It needs the dev server (`pnpm storybook`).

## Release

Versioning uses pnpm's built-in release management, driven in CI by [k35o/pnpm-release-action](https://github.com/k35o/pnpm-release-action). To author a change, run `pnpm change` and include the generated `.changeset/<name>.md` in the PR. Pushes to `main` first run every check in `ci.yml` (`release.yml` calls it as its first job; `ci.yml` has no push trigger of its own), and only if they pass either update the release PR (branch `pnpm-release/main`) or, when no intents are pending, publish to npm via OIDC trusted publishing. Config lives under the `versioning` key in `pnpm-workspace.yaml`.
