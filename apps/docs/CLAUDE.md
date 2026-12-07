# Agent guide — apps/docs

Documentation site for the `@k8ordo/*` packages (`ui`, `form`, `state`,
`router`, `framework`, `i18n`, `color-scheme`, `effects`, `field`), built with
`@k8ordo/framework` in `mode: 'static'` — the site runs on the family's own
framework, so a change to it is felt here first. The `framework-engine` is
internal and has no page: an application installs `@k8ordo/framework`, never
the engine. The site also dogfoods
`@k8ordo/state`, `@k8ordo/form`, `@k8ordo/i18n`, and `@k8ordo/color-scheme`:
the writing-mode preference is a `defineLocalState` (`src/theme/state.ts`),
the colour scheme is `@k8ordo/color-scheme`'s (one `defineColorScheme` in
`src/color-scheme.ts`, whose script and provider the framework places,
`useColorScheme()` in the header's switcher),
`/state`'s live demo is a real `definePageState` on the page's own URL,
`/form`'s live demo is a GET filter form whose fields are a page state's url
declaration (`defineForm({ fields: … .url })`, `src/demos/form/`), and every word on the
site is a `text({ ja, en })` call in the component that shows it — the locale
set in `src/i18n.ts` is what the framework reads `[locale]` with, the root
layout's `<html lang>`, `vite.config.ts`'s path expansion, the `/` redirect,
and every `text()` call's type all read.

## Commands

```bash
pnpm dev               # Start dev server
pnpm build             # Production build
pnpm test              # Build the site and open every page in each browser engine
pnpm typecheck         # Type check
pnpm check             # Oxlint/Oxfmt lint/format check
pnpm check:write       # Oxlint/Oxfmt lint/format auto-fix
```

## Test

`tests/build.test.ts` is the site's one test, and the only check that sees a
page fail to hydrate: typecheck, lint and the build all pass on one. It builds
the site itself, as it is deployed (`NODE_ENV=production`) — so it never reads
a `dist/` left from before an edit — serves `dist/client` with `vite preview`,
and opens every `index.html` the build wrote, plus one URL the build wrote
nothing for (which answers with `404.html`), in Chromium, Firefox and WebKit.
A page fails when the browser reports an error as it hydrates: a thrown error
or a `console.error`. `Minified React error #418` is the one a mismatch
throws, after which React renders the page again from nothing. A page also
fails when its document answers with anything but `200` (`404` for the missing
URL). The failure lists every such page with what it reported.

```bash
pnpm test                         # all three engines
TEST_BROWSER=chromium pnpm test   # one engine
```

It needs the packages built (`pnpm build` at the repository root) and the
engines installed (`pnpm exec playwright install chromium firefox webkit`).
CI runs it once per engine, as the `Docs site (<engine>)` jobs.

- **It waits for hydration by turning the system dark.** Every page's body is
  inside Suspense boundaries, which React hydrates later than the rest and
  without saying when it is done. A mismatch inside one is reported only then,
  so errors read as the page finishes loading are read too early. The test
  switches the emulated system colour scheme to dark and waits for the `dark`
  class on `<html>`: the `ColorSchemeProvider` the framework places changes
  its context, React hydrates every boundary below a changed context before
  it commits that update, and the provider writes the class in that commit's
  effect. That holds while `src/color-scheme.ts` exports `colorScheme`, so
  the framework keeps the provider around everything, following the system
  by default. A page that is dark as it
  loads, or that never turns dark, fails the test instead of passing
  unchecked.
- **A mismatch in an attribute is not seen.** A production build of React
  reports a mismatch in text or in elements, and keeps the server's value of
  an attribute without a word.

## Architecture

- **Routing**: file-based. `src/routes/` _is_ the URL space (`@k8ordo/framework`),
  and `.k8ordo/` holds the generated route table and type wiring — generated,
  git-ignored, and readable. Everything sits under `[locale]`, so every pattern
  is written once per locale: `src/routes/[locale]/paths.ts` returns
  `locales.all`, the values of the one parameter every page shares, rather
  than listing pages twice.
- **Nothing here works around the framework.** Scroll-to-top after a
  navigation, the error boundary around a page, and "which package's pages
  are showing" are all the router's and the framework's job now
  (`matchPath` on `usePathname()`, `error.tsx`, the router's own scroll
  handling). When the
  site needs something the packages do not give it, the fix belongs in the
  package, and the site is where the pressure is felt first.
- **Navigation mirrors the URL layout**: the header lists the packages and nothing else (`src/components/navigation.tsx`). Inside a package (`/<package>/*`, but not its landing) the shell in `src/components/locale-shell.tsx` adds a left sidebar, `src/components/package-sidebar.tsx`, which lists that package's pages under its groups; below `lg` the same sidebar opens in a `Drawer`. The header, the sidebar, the home page's package list and every guide page's breadcrumb, title and prev/next pager read one list, `PACKAGES` in `src/data/packages.ts` — a package's `groups` and their `sections` are in reading order, so adding a page to a package's guide is one line there plus the route. A landing keeps no list of pages of its own: its hero links to `get-started`, and the sidebar is where the rest of the guide is found. A section with a catalog (`/ui/components`, `/ui/ai`) becomes a group of its own in the sidebar, its categories levels that open and close; the shell's `catalogs` maps the section to its categories. The footer lists no packages or sections: it is the site's name, its tagline and the GitHub and npm links. Never promote one package's pages to a site-wide row: with a single package it reads as convenience, with six it makes that package look like the site's spine.
- **URL layout**: package-first. Everything a package documents lives under `/<package>/…` — `@k8ordo/ui` owns `/ui/get-started`, `/ui/components/*`, `/ui/ai/*`, and so on. `/<package>` itself is that package's landing page (`src/routes/[locale]/ui/page.tsx`): what it is, what it gives you, where to start. Only `/` is shared — it introduces k8ordo, lists the packages, and states what they all commit to. Add a new package by adding its own `/<package>` landing plus a `/<package>/…` subtree starting at `/<package>/get-started`, and an entry in `PACKAGES` (`src/data/packages.ts`) — its shipped docs are found from its `package.json` (see Markdown for agents below), and the build fails while `PACKAGES` lacks it; never put a package's sections at the top level, where they would sit at the same depth as package names.
- **Unmatched routes**: `src/routes/[locale]/not-found.tsx` is rendered into a
  single `404.html`, which a static host serves for anything it does not have.
  One file for every locale, so the `:locale` it was rendered with is the build's
  sentinel, not a language — and the declaration above `not-found.tsx` refuses it
  (a catch-all still answers; it only renders in no locale). Every `text()` in
  the file therefore renders in `locales.default`, so it is Japanese as
  served, whichever `/en/…` pages the build rendered alongside it. The browser
  hydrates it as written — while it hydrates, `text()` and `usePathname`
  read the pathname it was drawn for — and the framework then renders it
  again at the visitor's URL, where client components read that URL: the
  text, and the shell, which takes the locale from `usePathname` when its
  param is the sentinel, falling back to `locales.default` only when the URL
  has none either. The file becomes English the moment it is rendered again
  on an `/en/…` URL. A visitor with JavaScript off keeps the Japanese one; one
  file cannot be both. Under the dev server (and `mode: 'server'`) a 404 is
  rendered at the visitor's URL, where the declaration accepts `en`, so it is
  English from the server's HTML on.
- **An unknown locale is a 404.** The framework reads `[locale]` with
  `locales.params`, since `src/i18n.ts` exports `locales` — nothing in
  `src/routes/` writes it — so `/fr/ui` is a
  pathname the `/:locale/…` patterns do not answer: the walk falls through to
  `not-found.tsx` under a real 404, under `mode: 'server'` as much as on the
  static host (where `404.html` was already what got served). The layout
  still receives `params.locale` as a string — a layout's params are never
  typed by its declaration, because `not-found.tsx` renders under it whether
  or not the declaration accepted —
  and `[locale]/paths.ts` only ever returns the listed locales, so the build never asks
  for a pathname the declaration would refuse. The layout is split into
  `layout.tsx` (a Server Component) and `src/components/locale-shell.tsx`
  (providers, header, hooks — the client part). Accepting the locale is also
  what makes it the locale of that render for every `text()`, on the server
  side.
- **Errors**: `src/routes/[locale]/error.tsx` renders `ErrorFallback` in the
  layout's hole when a page throws, and `src/routes/error.tsx` is the
  full-screen last resort when the locale shell itself does. Both are client
  components receiving `{ error, reset }` and no params; their text reads
  the locale from the URL themselves. There is no
  `react-error-boundary` and no `<ErrorBoundary>` in the layout.
- **Titles**: every `page.tsx` renders its own `<title>` through
  `src/components/page-title.tsx` (`<PageTitle name="Button" />` →
  `Button · k8ordo`); `LandingHero` does it
  for the landings and `DocPage` for guide pages (`Links and navigation — @k8ordo/router · k8ordo`), `not-found.tsx` renders its own, and the home page and the
  `/` redirect page write a bare `<title>k8ordo</title>`. The root layout
  renders none — React 19 hoists a `<title>` from anywhere, and two on screen
  is two, not a fallback. A new page without one is a regression:
  `grep -L "<PageTitle\|<LandingHero\|<DocPage\|<title" src/routes/**/page.tsx` should
  print nothing (the built HTML is the proof: every `index.html` under
  `dist/client/` carries exactly one `<title>`).
- **Markdown for agents**: nothing here lists packages for it, and nothing
  generated is committed. Which packages ship docs is `shipsDocs` in
  `src/data/shipped-docs.ts` — not `private`, `docs` in `files`, read off
  `packages/*/package.json` — and where the site serves them is `docsPathOf`
  there: `/<name>/docs/`, except `@k8ordo/ui`'s `/docs/`.
  `scripts/copy-reference-docs.ts` (run by `dev` and `build`) copies each
  such package's `docs/**/*.md` into `public/` as the markdown twins,
  git-ignored by the one `apps/docs/public/**/docs/` line.
  `/llms.txt` and `/design.md` are `route.ts` files the build writes as the
  file their `GET` answers. `src/routes/llms.txt/route.ts` joins every
  shipped `docs/llms.txt` in `PACKAGES` order, swaps each one's
  `When installed via npm, …` line for the site's, and points its
  package-relative links at the twins under the request's origin — `site` in
  the build, the dev server's own under `vp dev` — and it throws, failing the
  build, when `PACKAGES` and the shipped `docs/llms.txt` files disagree,
  when an index links to anything but the markdown the twins hold, or when
  it names `GUIDE.md` outside a link in words other than
  `Start with GUIDE.md,` (the one phrasing it rewords for the site). `src/routes/design.md/route.ts`
  builds `@k8ordo/ui`'s design spec from `src/theme/design-tokens.ts`, the
  same token view `/ui/theming` renders, plus the design rationale CSS does
  not hold.
- **Sitemap**: `framework({ mode: 'static', site: 'https://ordo.k8o.me' })` in
  `vite.config.ts` makes the build write `dist/client/sitemap.xml` listing
  every page it rendered. Nothing here maintains a page list by hand.
- **The colour scheme is `@k8ordo/color-scheme`'s.** `src/color-scheme.ts`
  exports the definition as `colorScheme`, and the framework finds it there:
  it writes the pre-paint inline script first in `<head>`, ahead of the
  stylesheets, and wraps everything inside `<body>` in its provider. The
  root layout writes neither, and no `suppressHydrationWarning` on
  `<html>`, which the framework adds; `src/components/theme-switcher.tsx`
  calls `useColorScheme()`. There is no theme context and no hand-written
  inline script here. The writing-mode
  preference stays the site's own `defineLocalState` in `src/theme/state.ts`
  (`writing-mode`, `mode?: 'horizontal' | 'vertical'`), a directive-free
  module so a Server Component could read it. The `@k8ordo/ui` storage hooks
  (`useLocalStorage`, `useSessionStorage`, `useHash`) no longer exist, so
  neither do their pages.
- **i18n**: `@k8ordo/i18n`. `src/i18n.ts` is `defineLocales({ locales: { ja: …, en: … } })`
  — the one place the list is spelled, with each locale's `timeZone`
  (`Asia/Tokyo`, `UTC`) and `dir` — exported as `locales`, from which the
  framework generates the `Register` augmentation that types every
  `text()` call against it (`.k8ordo/register.gen.ts`; never write one
  here), and `getLocale`. Every word is a `text({ ja, en })` call in the
  component that shows it — a page's words in the page, the pager's in
  `DocPage` — so there is no messages directory, no key and no namespace;
  the same call works in a Server Component and in a `'use client'`
  component, with no provider and no hook. A text two or more components
  show is a function that calls `text()`, kept where those components meet:
  a guide page's name is its `label` in `PACKAGES`, which the sidebar, the
  breadcrumb, the pager, `DocPage`'s title and every link to the page read
  (`<PageLink path="/:locale/…" />`, or `labelOf(path)` where the name is
  not a link); a component's description is its entry in `pages`
  (`src/data/components-nav.ts`), which the catalog and the component's
  page both read; the headings every catalog page shares are
  `src/components/component-page.ts`; the agent-guide sentence is
  `agentDocs(name)` in `src/components/install.tsx`. Data at module scope —
  `PACKAGES`, the catalog's `pages`, a form definition's `messages` and
  rules — holds `() => text(…)` and is called where it renders, because
  `text()` at module scope runs once, as the module loads, and keeps that
  locale. A text used twice in one component is a `const` at the top of
  that component. A prop that carries text is a `string` (`title`,
  `introduction`, `steps`), so a Server Component hands it to a Client
  Component as any other value. `<Rich>` takes the text as children and
  renders its backtick spans as `<Code>`. Text a Server Component writes
  never reaches the client; a Client Component's ships in both locales —
  measure it with `grep -c "ja:" dist/client/assets/*.js` after a build.
  Every link is `href` from
  `@k8ordo/framework`, which fills `[locale]` with the current locale, so a
  path is a `/:locale/…` pattern of the generated table (`SitePath` in
  `src/links.ts` for the ones navigation data may name) and a typo fails to
  compile. `locales.localize` remains only for the language
  switcher, which takes the pathname in hand to another locale;
  `delocalize` also reads the locale off the URL where no accepted param
  is in hand — the root layout's `<html lang>` and the 404 shell. The `/` page negotiates with
  `locales.negotiate(navigator.languages)` and `navigation.navigate(href('/:locale', …))`, and a page change from code anywhere is `navigation.navigate(href(…))`.
- **Styling**: CSS Modules on `@k8ordo/ui`'s tokens, checked by
  `better-css-modules check` (`better-css-modules.config.ts`; the modules go in
  the `components` layer, like ui's). `src/styles/globals.css` imports
  `@k8ordo/ui/styles.css` and declares the site's own tokens: `--color-page`
  (the page ground) and the two font families. A component or a demo keeps its
  module next to it (`foo.tsx` + `foo.module.css`). A route file cannot —
  `routes/` holds only route files — so a page's module is
  `src/styles/pages/<URL path without [locale]>.module.css`
  (`ui/theming.module.css`, `home.module.css`), and the layout most pages share
  is `src/styles/page.module.css` (`page`, `stack`, `stackLg`, `lead`, `mute`).
  `@k8ordo/ui` components take no `className`: style the element around them,
  or reach their markup from `.x { @scope (&) { … } }` as
  `src/components/code-block.module.css` does to frame every `CodeBlock`
  (import `CodeBlock` from `src/components/code-block`, not from
  `@k8ordo/ui/code-block`, to get the frame)
- **Root provider**: the framework places `ToastProvider` around the
  whole page, since the site depends on `@k8ordo/ui`; nothing here
  renders one. Component
  built-in strings follow the site locale on their own: `@k8ordo/ui` reads
  `@k8ordo/i18n`'s current locale, and the framework loads `src/i18n.ts` in
  the browser before anything renders, which defines the set there
- **Where the browser is**: `usePathname()` from `@k8ordo/framework`. Under the
  framework the browser holds no route table, so `useParams` has no match to
  read — a page receives `params` as a prop, and anything else asks
  the platform.

### Directory Structure

```
src/
  routes/              # the URL space, and nothing else: only route files
    layout.tsx         # <html>/<head>/<body> — the document itself, no <title>
    error.tsx          # the shell itself threw: full-screen ErrorFallback
    page.tsx           # / — detects the locale and redirects
    llms.txt/route.ts  # /llms.txt — every shipped docs/llms.txt, one file at build
    design.md/route.ts # /design.md — @k8ordo/ui's design spec, from the tokens
    [locale]/
      layout.tsx       # the locale shell around every page — a Server Component
      error.tsx        # a page threw: ErrorFallback inside the shell
      page.tsx         # /:locale
      not-found.tsx    # /:locale/* — becomes 404.html
      <package>/<section>/page.tsx  # a guide page: <DocPage> + <DocSection>s
      ui/components/<name>/page.tsx
  constants.ts         # Shared constants (e.g. STORYBOOK_URL)
  components/          # Shared doc components (ComponentPreview, PropsTable, etc.)
    locale-shell.tsx   # the [locale] layout's client part: the writing-mode provider, header, sidebar, footer
  demos/               # live demos and previews, at the URL path they appear on, minus [locale]
    form/              # the /form GET-form demo: state definition + form
    <package>/<section>/  # that page's live demo, if it has one
    ui/components/     # the catalog's interactive previews, <name>-previews.tsx
  data/                # PACKAGES (packages.ts), which packages ship docs (shipped-docs), the sidebars (components-nav, ai-nav), generated props (component-props)
  color-scheme.ts      # defineColorScheme — found by the framework, which places its script and provider
  i18n.ts              # defineLocales — the locale set (its Register is generated)
  links.ts             # SitePath, the patterns navigation data may name
  styles/              # globals.css (the CSS entry), page.module.css, pages/<path>.module.css
  theme/               # state.ts (writing-mode defineLocalState) + its context, design-tokens.ts (/ui/theming and /design.md)
scripts/
  copy-reference-docs.ts  # the markdown twins, into public/ (git-ignored)
tests/
  build.test.ts        # builds the site and opens every page in each engine
```

## Page Patterns

### Component Documentation Page

Each component is a directory under `src/routes/[locale]/ui/components/`
whose `page.tsx` default-exports the page, following this structure:

1. **Title**: `<PageTitle name="Button" />` as the first child (see Titles above)
2. **Header**: `Heading` + description via `<Rich>{pages.Button.description()}</Rich>` (the catalog's entry in `src/data/components-nav.ts`) + Storybook link (`storybookLink()` from `src/components/component-page.ts`, as are the section headings)
3. **Import section**: `CodeBlock` (the site's, from `src/components/code-block`) showing the import statement
4. **Usage section**: Multiple `ComponentPreview` blocks demonstrating variants, sizes, states, etc.
5. **Props table**: `<PropsTable items={propsOf('Button')} inherits={inheritsOf('Button')} />` — read from the generated `@k8ordo/ui/props.json` through `src/data/component-props.ts`, never written by hand

```tsx
import page from '../../../../../styles/page.module.css';

export default function ButtonPage() {
  return (
    <div className={page.page}>
      <PageTitle name="Button" />
      {/* Header */}
      {/* Import */}
      {/* Usage examples with ComponentPreview */}
      {/* Props table */}
    </div>
  );
}
```

### Package Guide Page

Every package documents itself as a guide: a `get-started` page, then topic
pages, each a directory under `src/routes/[locale]/<package>/` listed in one
of that package's `groups` in `PACKAGES`. `@k8ordo/ui`'s guide is
`get-started`, `theming`, `i18n` and `form`; its catalog pages keep their own
layout (below). The page is a Server Component:

```tsx
export default function RouterLinksPage() {
  return (
    <DocPage
      introduction={text({
        ja: '`href`でページへのリンクを作ります。',
        en: 'Build a link to a page with `href`.',
      })}
      path="/:locale/router/links"
    >
      <DocSection id="href" title={text({ ja: 'リンク', en: 'Links' })}>
        <CodeBlock code={HREF_EXAMPLE} lang="tsx" />
        <p>
          <Rich>{text({ ja: '…', en: '…' })}</Rich>
        </p>
      </DocSection>
    </DocPage>
  );
}
```

- `DocPage` takes its title from the section's label in `PACKAGES`, so the
  sidebar, breadcrumb, pager and `<title>` cannot disagree; it renders the
  prev/next pager itself, and the contents on the right from its own
  `DocSection`, `DocSubsection`, `Playground` and `ApiEntry` children.
- A package's guide documents that package alone. What it does together with
  another package of the family — `@k8ordo/framework` handing a page its
  `search` or seeding its states, say — belongs in that other package's guide,
  not here; a page here may name it in one sentence. A framework outside the
  family has no guide here to host it, so wiring the package into one gets a
  page of the package's own (`/state/nextjs`). A `get-started` page is
  the introduction and nothing more: install, define, read and update in a
  component, and the demo.
- A `how-it-works` page (仕組み) has one job in every package: the premises
  of the package's behaviour — when and where it does what — and what it
  guarantees and does not. It is what a reader opens when something behaves
  unexpectedly or to learn why a constraint exists, so it holds no usage (that
  is the guide's), no API listing and no fixes (troubleshooting's); where one
  of those touches it, one sentence and a link. Its `introduction` is one
  sentence, 「`@k8ordo/<name>`が〈主題〉をいつ、どこで行うかと、保証することとしないことが分かります。」,
  and it ends with the sections 保証すること (`guarantees`) and 保証しないこと
  (`non-guarantees`), each a list of facts the package's source backs.
- The shape of a page (`@k8ordo/state`'s pages are the model): `introduction`
  is one or two sentences saying what the page lets the reader do, never an
  announcement of what the page explains. A section leads with its code and
  explains after it, in one to three paragraphs that point at the code's lines
  (`marks`, `callouts`); a section with no code is its paragraphs alone. At
  most one `Note` or `Pitfall` per section. A page
  ends with its last section — no 次のステップ list, since the pager and the
  sidebar already give the order.
- Titles are short noun phrases naming the subject, never a claim: a page's
  label in `PACKAGES` (置き場所, URL, 履歴エントリ, Cookie, 更新, テスト,
  API, トラブルシューティング) is at most about eight characters, a
  `DocSection` heading about twelve (6つの置き場所, 既定値, 拒まれる書き方).
  An `ApiEntry` is headed by its export's name; a troubleshooting entry by the
  error text alone when there is one. No title is a sentence — not the
  landing's tagline or claims, not a `Playground`'s, not a troubleshooting
  entry's: `戻るボタンのデモ`, not `戻るボタンで元に戻す`;
  `再読み込みで既定値に戻る日付`, not `日付が再読み込みで既定値に戻る`. A
  reader skims titles to decide what to read, and a sentence gives no gist.
- A landing is `LandingHero` (name, tagline, install, the point in code and
  the `get-started` button) and two or three `LandingClaim`s, one of which
  may hold the `Playground`: what the package alone promises its user, never
  what it does with another package of the family. It has no 次に読む list
  and no link to the agent guide.
- Its words are `text()` calls in the page itself, with `introduction` as
  the page's lead. A link to another guide page is `<PageLink path="…" />`,
  worded with that page's label in `PACKAGES`.
- Code samples carry no natural-language comments — both locales see the same
  sample — and the explanation belongs in the text around them. A file
  name goes in the `CodeBlock`'s `title`; point at lines with `marks`, and
  with `callouts` when a line needs a localized note. Keep lines short enough
  not to scroll in the 46rem column (about 70 characters).
- A sample that shows a framework application's files places them as
  `examples/static-basic` and `examples/server-basic` do: route files in
  `src/routes/`, components in `src/components/`, and every other module —
  Server Actions, form definitions, state definitions, data, helpers — in `src/lib/`,
  both flat. Two files that would collide in one sample are named by their
  feature (`talk-actions.ts`). What a package's docs give a place of its own
  keeps it: `src/i18n.ts` and `src/state.ts` at the root. A sample's words
  are `text({ ja, en })` in the component that shows them, and a sample that
  calls `text()` shows `import { text } from '@k8ordo/i18n'`; a text two
  of its files share is a function in `src/lib/`. A title names a file by its path from the project root
  (`src/routes/page.tsx`, `src/i18n.ts`, `vite.config.ts`); a bare name
  (`talk-form.tsx`) is for a file whose place the sample does not depend on.
  The site's own `src/` — `demos/`, `components/`, `data/` and the
  rest — is its implementation, not a sample, and keeps its own layout.
- Asides are `Note` and `Pitfall` (`src/components/callout.tsx`), which render
  `@k8ordo/ui`'s `Callout`.
- A live demo is a `'use client'` component under `src/demos/` at the page's
  URL path without the locale (`/form/get-started` →
  `src/demos/form/get-started/`), shown in a `Playground` with `steps` the
  reader can follow, and only where
  touching it teaches something the prose cannot. The site is static, so a
  demo simulates the server in the browser and says so. A demo that prints
  a value prints it as source would spell it, with `jsLiteral`
  (`src/components/js-literal.ts`): `{ page: 1 }`, not `JSON.stringify`'s
  `{"page":1}`.
- An API reference page is a run of `ApiEntry`s (name, entry point,
  signature, params, returns, fields).
- A `get-started` page installs the package with `PackageInstall`
  (`src/components/install.tsx`): the command adds the package's required
  peers apart from what an application already has (React, Vite), and below
  it `Requirements` lists what it runs with (React, Vite, Node.js,
  TypeScript), and one sentence says where the agent guide ships
  (`node_modules/@k8ordo/<name>/docs/GUIDE.md`) so an AGENTS.md can point at
  it — a path to copy, not a link. The site shows no table of peers — no library's
  documentation does — and never mentions the `@types/*` peers, which go
  with TypeScript. An optional peer that a feature needs is installed on that
  feature's page (`InstallCommand`). The versions are read from the package
  README's generated `<!-- peers -->` table and its `engines`
  (`src/data/peers.ts`), never written on the site; a range that is not a
  bare lower bound fails the build, since the list can only say "or later".
  These stay Server Components: the READMEs they read must not reach the
  client bundle.
- `@k8ordo/framework` documents both of its modes in one guide, and
  `/framework/modes` is where a reader chooses between them. A section that
  holds for one mode only says so in its first sentence
  (「serverモードだけで使えます。」); where the modes differ inside a section,
  each mode gets its own paragraph beginning 「staticモードでは」 or
  「serverモードでは」, or, on a page that is two halves
  (`/framework/csp`, `/framework/deploy`), its own `DocSection` with the topics
  as `DocSubsection`s. Code samples import as an application does: the
  router's names from `@k8ordo/framework`, the plugin from
  `@k8ordo/framework/vite`, the request API from `@k8ordo/framework/server` —
  never from `@k8ordo/router`.

### Preview Components

Complex interactive previews live in
`src/demos/ui/components/<name>-previews.tsx` and are imported by the page.
`routes/` holds only route files (any other file there fails the build), so
previews and live demos sit under `src/demos/`, at the path of the page that
shows them.

## Writing the Japanese copy

The site's Japanese reads like k8o's blog (`k35o/k8o`,
`apps/main/src/app/blog/(articles)/*/page.mdx`); read two or three articles
there before writing a page, and read two or three of `@k8ordo/state`'s pages,
which were rewritten to this standard. Concretely:

- です/ます. One fact per sentence: at most two 読点 and about seventy
  characters; split a sentence rather than joining three things with 、. Do
  not stack short assertions either — a sentence says one thing in full.
- Say it with the API's names and the ordinary technical words, never a
  metaphor or a paraphrase: not 型の付いた箱 but フィールドを持たない状態, not
  受け持つ but 扱う (or what it does), not 残り方 but いつまで残るか, not
  〜がそこから決まる but a sentence with its subject (〜から作る), not
  隠れた面／2つの面 but `url`と`entry`, not 境界を越える but
  URLやストレージから読み戻す, not 黙って共有 but 同じストアを共有, not 拾う
  but 読めたフィールドだけを残す, not 行 (a storage row) but 保存した値.
  置き場所 is the package's own concept and stays.
- Give a reason (〜からです, 〜ためです, 〜のです) only where the reader
  cannot use the feature correctly without it: at most once per `text()`, and
  never as a paragraph's closing flourish.
- No translationese: 投げる is エラーになる with the error text quoted, 描画に出る
  is 次の描画に反映される, 履歴エントリを積む is 追加する, 言語の交渉 is
  言語の選択, and 届く only where nothing more precise (受け取る, 発火する)
  fits. Prefer the words a Japanese developer would say: 展開する (spread),
  作る (derive), 入力欄 (a form field), 検証する／確かめる (validate, check).
- The same word for the same thing on every page: 既定値 (never デフォルト;
  初期値 only for memory state's `initial`), 宣言に合わない値,
  フィールドごとに既定値に戻る, 履歴エントリ, 購読する／再描画,
  クエリ／パラメータ, Server Component／Client Component.
- No space between Japanese and Latin letters, digits, or inline code:
  `field`の宣言1つで`, `` `useForm`が返す ``. Keep the spaces inside code.
- List words with 、 or と, never 中黒 (・). Define a term with a full-width
  colon (`用語：説明`), never a dash. No bold, tables or dashes in prose; no
  runs of seven or more kanji; none of the stock phrases (重要なのは、
  シームレス、強力な、することができる、このページでは〜を説明します).
- Say a fact once per page. Where another page explains it, one sentence and
  a `LocaleAnchor` to that page.

The English copy says the same things in natural English — the same
structure, short sentences, the API's names, no metaphors; it is not a word
for word translation of the Japanese, nor the other way round.

## Shared Doc Components

| Component          | Purpose                              |
| ------------------ | ------------------------------------ |
| `PageTitle`        | The page's `<title>` (`… · k8ordo`)  |
| `LandingHero`      | A package landing's opening          |
| `LandingClaim`     | A landing's claim with its example   |
| `DocPage`          | A package guide page, with its pager |
| `DocSection`       | A guide page's h2 section            |
| `DocSubsection`    | An h3 inside a `DocSection`          |
| `Playground`       | A live demo with steps to follow     |
| `ApiEntry`         | One export on an API reference page  |
| `Note` / `Pitfall` | An aside, as `@k8ordo/ui`'s Callout  |
| `ComponentPreview` | Live preview + code block combo      |
| `PropsTable`       | Props documentation table            |
| `PackageInstall`   | Install command and requirements     |
| `Rich`             | Text with backtick spans as `<Code>` |
| `PageLink`         | A link worded with a page's label    |
| `InstallTabs`      | Package manager install command tabs |
| `TokenCard`        | Design token display card            |

Code samples are `@k8ordo/ui`'s own `CodeBlock` (`@k8ordo/ui/code-block`),
highlighted on the server; the site keeps no highlighter of its own. Pages
import it through `src/components/code-block`, which frames it with the
site's border.

## The framework it runs on

`@k8ordo/framework` and `@k8ordo/router` live in this repository
([packages/framework](../../packages/framework), [packages/router](../../packages/router)),
as do `@k8ordo/state`, `@k8ordo/form`, `@k8ordo/i18n` and
`@k8ordo/color-scheme`, which the site's demos, its words and its own
preferences run on. Their guides are `docs/GUIDE.md` in each package. Being the framework's own
first application is the point: what the site needs is the pressure the
framework is designed against.

## Key Dependencies

- **@k8ordo/framework** + **@k8ordo/router** (workspace) for the framework itself
- **@k8ordo/ui** (workspace) for UI components
- **@k8ordo/state** + **@k8ordo/form** (workspace) for the preferences and the live demos
- **@k8ordo/i18n** + **@k8ordo/color-scheme** (workspace) for every word and the colour scheme
