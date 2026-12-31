# Contributing to k8ordo

Thanks for your interest in contributing! This document explains how to set up the repository, the development workflow, and how changes get released.

k8ordo is a set of packages under `@k8ordo/*` — the table in [`README.md`](README.md) lists them. Setup, commands, documentation, release, and commit conventions below apply to every package; the component workflow, story-based tests, and VRT sections are specific to `@k8ordo/ui`. Adding a _new_ package is a different task with its own steps — see [`CLAUDE.md`](CLAUDE.md).

## Setup

Tool versions are pinned in [`mise.toml`](mise.toml) and managed with [mise](https://mise.jdx.dev/):

```bash
mise install    # installs Node.js, pnpm and Deno at the pinned versions
pnpm install    # installs workspace dependencies
pnpm exec playwright install chromium firefox webkit  # the engines the browser tests run in
```

If you do not use mise, use the pnpm named in `packageManager` and any Node.js that satisfies `engines`, both in [`package.json`](package.json). Deno is only for `examples/server-basic`'s tests, which run the built request handler under it to hold that the handler needs nothing Node-only.

## Development commands

Run from the repository root:

```bash
pnpm build              # Build all packages and apps
pnpm build:examples     # Build all examples
pnpm test               # Run all tests
pnpm test:examples      # Run the examples' tests, which build what they read
pnpm typecheck          # Type check all packages
pnpm check              # Lint/format/type check (Oxlint/Oxfmt via vp, css-modules check), the three checks below, then the README peer tables
pnpm check:write        # Lint/format/type check with lint and format auto-fixed, and the peer tables rewritten
pnpm check:no-polyfills # Fail if a polyfill dependency has crept in
pnpm check:peer-copies  # Fail if a peer shared with @k8ordo/* resolves to two copies
pnpm check:principles   # Fail if a package breaks a rule between packages
```

`check:no-polyfills` guards the dependency half of the shared discipline: k8ordo
assumes Baseline _newly available_ and carries no polyfills. The other half, what
the code uses, is held by the lint in `pnpm check`: the `baseline` preset of
`@k8ordo/lint` for JavaScript, HTML and SVG, and the `baseline` rule of
`@k8ordo/css-modules` for CSS.

Every browser test — Vitest browser mode, and the tests that open a built
application with Playwright — runs in Chromium, Firefox, and WebKit. `pnpm test`
runs all three; set `TEST_BROWSER` to run one:

```bash
TEST_BROWSER=webkit pnpm test
```

Inside `packages/ui`, useful extras:

```bash
pnpm storybook                     # Storybook dev server on port 6006
pnpm test -- --project=helpers     # Helper unit tests only (no browser)
pnpm test -- --project=hooks       # Hook tests only (headless browsers)
pnpm test -- --project=components  # Component tests only (Storybook stories)
```

## Adding a component to `@k8ordo/ui`

Components live under a category directory (`buttons`, `form`, `overlays`, …) in `packages/ui/src/components/` and follow a 4-file pattern:

```
src/components/<category>/<name>/
  <name>.tsx            # Implementation
  <name>.module.css     # Its styles
  <name>.stories.tsx    # Storybook stories (these ARE the component tests)
  index.ts              # Re-export: export { ComponentName } from './<name>';
```

To expose the component from the package root, add a re-export to `src/components/index.ts` (the root entry `src/index.ts` re-exports everything from there).

## Changing the public API

### Generative UI schema key order is public ABI

The catalog's prop schemas (`packages/ui/src/catalog/schemas.ts`) are not just validation. A format with positional arguments — OpenUI Lang serializes component calls that way — maps them back to named props by the schema's key order. So, for those schemas:

- **Renaming a key is safe only for a positional format** — positions are unchanged, but a format that names every prop (json-render, A2UI) sees a stored spec's old key as an unknown prop.
- **Deleting or reordering keys is breaking** — every stored positional spec shifts by one.
- **New keys must be appended at the end**, never inserted in the middle.

`parseCatalogProps()` reports keys it does not recognize, so specs saved against an older schema surface as explicit unknown-key findings rather than silently dropped props. An object nested in a schema (a `Table` column, an option) has its keys written by name in every format, so renaming or removing one is breaking for all of them, and an element that still has the old key fails the parse and is not drawn.

### Documentation ships with the package

Every package's `docs/**` is published to npm (see `files` in its manifest) and is read by AI coding assistants out of `node_modules/@k8ordo/<name>/docs/`. Stale examples there are shipped defects, not just documentation debt.

Any pull request that changes a package's public API must update, **in the same PR**, that package's `docs/GUIDE.md`, `docs/references/*.md`, `docs/llms.txt` and `README.md` (plus, for `@k8ordo/ui`, `.claude/skills/ui-design/SKILL.md` when a path, section, token or command it names changes), plus its pages under `apps/docs/src/routes/[locale]/<name>/`.

## Testing `@k8ordo/ui`: writing a story is writing a test

Component tests use Storybook stories as fixtures via `@storybook/addon-vitest`: every story runs as a Vitest browser-mode test in headless Chromium, Firefox, and WebKit (the `components` test project). Cover the states you want guaranteed with stories, and use `play` functions for interaction behavior. Only what a play cannot check gets a test file beside the component: `<name>.test.tsx` for real input, such as `:hover` or the browser's own Escape (the `form` project, which runs the files under `form`, `buttons`, `overlays` and `_internal`; add another category to its `include` in `packages/ui/vite.config.ts` first), and `<name>.no-js.test.tsx` for the page before it hydrates (the `no-js` project).

The a11y addon (`@storybook/addon-a11y`) checks every story with `a11y: { test: 'error' }`, so accessibility violations fail the test run.

Hook tests (`src/hooks/**/*.test.{ts,tsx}`, plus `src/internal/**/*.test.tsx`) run in a real browser via `vitest-browser-react`; helper tests are plain unit tests.

## Visual regression testing (VRT)

VRT is specific to `@k8ordo/ui` — it screenshots stories, so it applies to a package that renders. Per-story VRT runs on [storybook-addon-vrt](https://github.com/k35o/storybook-addon-vrt). It captures in Chromium only: each engine renders text and anti-aliasing differently, so a baseline belongs to one engine, and the engines' behavior is what the component tests already cover.

Local commands:

```bash
pnpm --filter @k8ordo/ui test:vrt          # capture story screenshots
pnpm --filter @k8ordo/ui exec svrt compare # compare against the baseline
pnpm --filter @k8ordo/ui exec svrt approve # accept changes as the new baseline
```

Approval flow on CI ([`.github/workflows/vrt.yml`](.github/workflows/vrt.yml)):

- Every pull request captures story screenshots and compares them against the latest baseline from a successful `main` run (comparison is skipped if no baseline exists yet).
- The result is posted as a sticky PR comment with a link to the visual report (published to a Cloudflare Workers Preview when configured, and always uploaded as the `vrt-report` artifact); when there are no differences and no earlier comment, nothing is posted.
- Visual differences do **not** fail CI — they only produce a warning annotation. Deciding whether a diff is intended is a human review step based on the report.
- Merging the pull request makes its screenshots the next baseline: each push to `main` uploads a fresh `vrt-baseline` artifact.

The published Storybook is part of the docs site: the docs build (`pnpm --filter docs build`, which the root `pnpm build` runs) builds it into the site at `/storybook/`, so `main`'s is at <https://ordo.k8o.me/storybook/> and each pull request's Worker Preview serves its own under `/storybook/`.

## CI

[`.github/workflows/ci.yml`](.github/workflows/ci.yml) runs on every pull request into `main`: lint and format, type checking, packaging (`check:package`), the component prop check (`check:props`), the docs site build, and the tests. Package tests and example tests run in separate jobs per engine — `Tests (chromium)`, `Examples (firefox)` and so on — so waiting for three engines takes no longer than waiting for one. Firefox's and WebKit's package tests are split once more, into two jobs each, such as `Tests (webkit 1/2)` and `Tests (webkit 2/2)` (Vitest's `--shard`). They run only the tests that open a browser: a test that opens none answers the same in every job, so it runs in `Tests (chromium)` alone. WebKit keeps every iframe Vitest removes until the page closes, so its memory grows with each test file, and running every file in one job exhausts the runner's memory and crashes the page. Firefox spends close to three times Chromium's CPU on the same tests, and one job's worth runs out of the runner's CPU.

Pull requests that pass on their own can still break `main` together, so a push to `main` runs the same workflow again, as the first stage of the release workflow. A push to `main` does not start `ci.yml` by itself; its results are under **Release**.

## Release

Versioning uses pnpm's built-in release management (the `versioning` key in [`pnpm-workspace.yaml`](pnpm-workspace.yaml)), driven in CI by [k35o/pnpm-release-action](https://github.com/k35o/pnpm-release-action).

- Run `pnpm change` to record a release intent, and include the generated `.changeset/<name>.md` in your pull request.
- On pushes to `main`, [`.github/workflows/release.yml`](.github/workflows/release.yml) first runs every check in `ci.yml` on that commit. Only when they pass does it update the release PR (branch `pnpm-release/main`) or, when no intents are pending, stage the new versions on npm via OIDC trusted publishing. A failing check stops both.
- A staged version reaches the registry once a maintainer approves it on npm with 2FA. The run waits up to 30 minutes for that, then pushes the tags and creates the GitHub Releases. If the approvals take longer, it fails and creates neither: approve the rest, then re-run the job.

## Commit conventions

- Follow [Conventional Commits](https://www.conventionalcommits.org/) (`feat:`, `fix:`, `docs:`, `ci:`, `chore:`, …, with `!` for breaking changes).
- Write commit messages, PR titles, and issue text in the majority language of the existing history (bot commits excluded) — this repository contains both English and Japanese.
- The pre-commit hook (`vp staged`) runs `vp check --fix` on staged files and auto-stages the fixes. `pnpm install` installs it (`vp config`), except in a clone whose `core.hooksPath` already points elsewhere, which it leaves alone: there, `git config --unset core.hooksPath` and run `pnpm exec vp hooks enable`. `pnpm exec vp hooks status` says whether it is active.
