# k8ordo

React libraries that use Baseline features without holding back.

React and the web platform at their newest, delivered one application concern
per package — the pathname, state, the locale, the colour scheme, forms,
components, and the systems outside React. Each concern package works on its own in any React 19 application,
Next.js and plain Vite included, and the packages cooperate when combined.

Every package here commits to the same four things:

- **Baseline only, from the day it lands.** A feature is fair game the moment it reaches [Baseline](https://web.dev/baseline) **newly available** — shipped in all four core browsers — rather than 30 months later at widely available. No polyfills, no fallbacks, no legacy branches. Built out of the newest features, it needs the newest browsers — it does not drop old ones, it never ran on them.
- **Always on the latest React.** React 19 and Server Components are assumed, and each new idiom is adopted as it reaches a stable release. No compatibility path is kept around, so there is only ever one way to write it.
- **TypeScript safe.** Types are not there to check what you wrote after the fact — they are there to make the mistake unwritable. Docs and generated artifacts are derived from the types, so they cannot drift from the implementation.
- **Readable by agents.** Every package ships its own documentation inside its npm package, so an agent reads the exact version you installed — nothing to copy, nothing to re-sync, no version drift.

## Principles

- **One way to do one thing.** Within one environment, each purpose has one API.
- **Separation of concerns.** A package owns one concern, and says what it does not own.
- **Single source of truth.** A fact is declared once — a route table, a locale set, a state's definition — and everything else is derived from it.
- **Parse, don't validate.** What crosses a boundary — the URL, storage, a cookie, form data, route params — is parsed once where it enters.
- **Refuse mistakes, salvage data.** A developer's mistake is refused by name, never papered over; a visitor's stale or corrupt data falls back to its defaults.
- **The pit of success.** The default is the safe and accessible one; the risky choice is the one that takes an option.
- **Progressive enhancement.** The first render and a submission work before JavaScript runs.
- **Delete what the platform catches up with.** When React or the browser ships what a package does by hand, the hand-made version goes.

## Members

| Package                                         | What it is                                                                                                                                                                                |
| ----------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| [`@k8ordo/ui`](packages/ui)                     | React UI components with semantic design tokens, i18n, and a generative-UI catalog                                                                                                        |
| [`@k8ordo/form`](packages/form)                 | HTML constraint attributes, messages, and server-side validation from one `defineForm` definition                                                                                         |
| [`@k8ordo/state`](packages/state)               | State declared by where it lives — URL, history entry, localStorage, sessionStorage, a cookie (fields declared with `field`), memory (a typed box)                                        |
| [`@k8ordo/router`](packages/router)             | The URL's pathname axis: one route table, typed paths, over the Navigation API                                                                                                            |
| [`@k8ordo/framework`](packages/framework)       | The application framework: routes from `src/routes/`, rendered at build time to run with no server (`mode: 'static'`) or per request on a server with Server Actions (`mode: 'server'`)   |
| [`@k8ordo/i18n`](packages/i18n)                 | The locale axis: one locale set for the URL segment, negotiation, and the params declaration; each text written with `text()` where it is shown, on either side of the network            |
| [`@k8ordo/color-scheme`](packages/color-scheme) | The colour-scheme axis: the visitor's light / dark / system preference, stored through `@k8ordo/state`, on `<html>` before the first paint                                                |
| [`@k8ordo/effects`](packages/effects)           | Synchronization with the systems outside React — the browser's state, window and document events, other tabs, the clock, polling, browser-only reads — so components write no `useEffect` |
| [`@k8ordo/field`](packages/field)               | The vocabulary a value is declared in — its kind, its constraints, its default, and the words a form shows — required by every package that takes a declaration                           |
| [`@k8ordo/lint`](packages/lint)                 | Oxlint rules for what an application writes with the family and no type can refuse, such as a path written as a string instead of `href()`, in presets named after the package            |
| [`@k8ordo/css-modules`](packages/css-modules)   | Types for CSS Modules, and a check that holds the CSS of an application to its design tokens, to Baseline and to the classes it uses, with no configuration                               |

`@k8ordo/ui`, `@k8ordo/form`, `@k8ordo/state`, `@k8ordo/i18n`,
`@k8ordo/color-scheme`, and `@k8ordo/effects` are concern packages: each works
on its own wherever React 19 runs. `@k8ordo/router` and `@k8ordo/framework` are
the foundation an application is built on; the router runs in any Vite
application, with or without the framework. `@k8ordo/i18n` is added, never assumed: without it the
wording the packages show is Japanese, and with it that wording follows the
current locale. Below both layers sits `@k8ordo/field`, the vocabulary every package
that takes a declaration requires as a peer, so an application imports `field`
from it alone. Beside them, `@k8ordo/lint` holds the rules no type can hold, and
`@k8ordo/css-modules` does the same for CSS.

`@k8ordo/*` holds **primary libraries only** — the ones an application imports
and builds on. Tools that plug into someone else's ecosystem (a lint config for
JavaScript or React in general, bundler plugins, Storybook addons) do not go here and live in their own
repositories.

## Documentation

- [ordo.k8o.me](https://ordo.k8o.me) — the documentation site
- [Storybook](https://ordo.k8o.me/storybook/) — every `@k8ordo/ui` story
- `packages/<name>/docs/GUIDE.md` — each package's design guide, with `llms.txt` as its index

Every package ships its `docs/` inside the published npm package, so an AI
coding assistant reads the exact version you installed out of
`node_modules/@k8ordo/<name>/docs/`. `@k8ordo/ui` additionally documents its
installation, API, and generative-UI integrations in
[`packages/ui/README.md`](packages/ui/README.md).

## Development

A pnpm workspace driven by [Vite+](https://vite.plus) (`vp`) — dev, build,
test, and lint/format all run through it.

Tool versions are pinned in [`mise.toml`](mise.toml). Without mise, any Node.js
that satisfies `engines` in [`package.json`](package.json) works.

```bash
mise install
pnpm install
pnpm exec playwright install chromium firefox webkit
pnpm build
```

```
apps/
  docs/                  # ordo.k8o.me (@k8ordo/framework の static モードでビルドしている)
packages/
  ui/                    # @k8ordo/ui
  form/                  # @k8ordo/form
  state/                 # @k8ordo/state
  router/                # @k8ordo/router
  framework/             # @k8ordo/framework
  framework-engine/      # private engine, bundled into @k8ordo/framework
  i18n/                  # @k8ordo/i18n
  color-scheme/          # @k8ordo/color-scheme
  effects/               # @k8ordo/effects
  field/                 # @k8ordo/field
  lint/                  # @k8ordo/lint
  css-modules/           # @k8ordo/css-modules
  contracts/             # private: what members agree on when combined, bundled into each
examples/
  ui-integrations/       # @k8ordo/ui × A2UI, json-render, OpenUI, and the AI SDK (Vite)
  nextjs/                # ui, state, i18n, color-scheme, form, and effects × Next.js (App Router)
  ui-css-modules/        # @k8ordo/ui with CSS Modules, no Tailwind
  static-basic/          # an application on @k8ordo/framework, mode: 'static'
  server-basic/          # an application on @k8ordo/framework, mode: 'server', with @k8ordo/form
```

Examples are applications built from k8ordo's own pieces — `@k8ordo/framework`
in either mode, plus whichever `@k8ordo/*` packages they need. The concern
packages also show themselves inside someone else's framework, since working
wherever React runs is what makes each one a package of its own: `nextjs` runs
`@k8ordo/ui`, `@k8ordo/state`, `@k8ordo/i18n`, `@k8ordo/color-scheme`,
`@k8ordo/form`, and `@k8ordo/effects` on Next.js's App Router, and the `ui-*`
examples run `@k8ordo/ui` on plain Vite.

| Command                   |                                                                                                      |
| ------------------------- | ---------------------------------------------------------------------------------------------------- |
| `pnpm build`              | Build every package and app                                                                          |
| `pnpm build:examples`     | Build every example                                                                                  |
| `pnpm test`               | Run every test; browser tests run in Chromium, Firefox, and WebKit (`TEST_BROWSER=<engine>` for one) |
| `pnpm test:examples`      | Run the examples' tests, which build what they read                                                  |
| `pnpm typecheck`          | Type check every workspace                                                                           |
| `pnpm check`              | Lint, format and type check, then every check below and the principles (`check:write` to auto-fix)   |
| `pnpm check:no-polyfills` | Fail if a polyfill dependency has crept in                                                           |
| `pnpm check:peer-copies`  | Fail if a peer shared with `@k8ordo/*` resolves to two copies                                        |
| `pnpm change`             | Record a release intent for the changed packages                                                     |

CI runs the same checks on every pull request into `main` and again on every
push to `main`, where they gate the release: nothing is published from a commit
that fails them. Browser tests run in separate jobs per engine.
[`CONTRIBUTING.md`](CONTRIBUTING.md#ci) has the details.

Run `pnpm build` and `pnpm build:examples` before `pnpm check` or
`pnpm typecheck` on a fresh checkout: the docs site and examples resolve
`@k8ordo/*` types from each package's `dist/`, and the framework applications
(`apps/docs`, `examples/static-basic`, `examples/server-basic`) check against
the `.k8ordo/` route table their own build generates.

## Adding a package

The intake steps — where the package goes, who owns which example, how the docs
site is laid out, what CI picks up automatically, and why a brand-new package
name cannot use OIDC on its first publish — are in [`CLAUDE.md`](CLAUDE.md).

## Contributing

[`CONTRIBUTING.md`](CONTRIBUTING.md) covers the component workflow, testing,
visual regression testing, and the release process.

## License

MIT — see [LICENSE](LICENSE).

## Author

**k8o** ([GitHub](https://github.com/k35o))
