# Agent guide — apps/docs

Documentation site for the `@k8ordo/*` packages (`ui`, `form`, `state`,
`router`, `framework`, `i18n`, `color-scheme`, `effects`, `field`, `lint`,
`css-modules`), built with
`@k8ordo/framework` in `mode: 'static'` — the site runs on the family's own
framework, so a change to it is felt here first. The `framework-engine` is
internal and has no page: an application installs `@k8ordo/framework`, never
the engine. The site also dogfoods
`@k8ordo/state`, `@k8ordo/form`, `@k8ordo/i18n`, and `@k8ordo/color-scheme`:
the writing-mode preference is a `defineLocalState` (`src/theme/state.ts`),
the colour scheme is `@k8ordo/color-scheme`'s (one `defineColorScheme` in
`src/color-scheme.ts`, whose script and provider the framework places,
`useColorScheme()` in the header's switcher),
each package's landing demo runs that package for real in the browser
(`src/demos/<package>/`), and every word on the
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

`tests/build.test.ts` is the only check that sees a page fail to hydrate:
typecheck, lint and the build all pass on one. It builds the site itself, as
it is deployed (`NODE_ENV=production`) — so it never reads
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
  switches the emulated system colour scheme to dark and waits for the
  header's scheme switcher (`src/components/theme-switcher.tsx`) to turn its
  `data-scheme` from `light` to `dark`: the `ColorSchemeProvider` the
  framework places changes its context, React hydrates every boundary below a
  changed context before it commits that update, and the switcher renders
  `useColorScheme()`'s `scheme` into that attribute in the same commit.
  `<html>` cannot serve: the provider writes `data-color-scheme` there only
  for a pinned scheme, and leaves it alone when the system changes. That holds
  while `src/color-scheme.ts` exports `colorScheme`, so the framework keeps
  the provider around everything, following the system by default, and while
  every page has the site's header. A page whose switcher says dark as it
  loads, or never does, fails the test instead of passing unchecked.
- **A mismatch in an attribute is not seen.** A production build of React
  reports a mismatch in text or in elements, and keeps the server's value of
  an attribute without a word.
- **It also checks the fonts of what it built**: that they hold every character
  in the pages, scripts and styles, and that a page reads each file it needs
  once. `tests/fonts.test.ts` checks the cutting itself (Fonts below).
- **It also checks the Storybook links**: that every story id the built pages
  link to is in the index of the Storybook built beside them, so renaming a
  story fails with the pages that link to it.

## Architecture

- **Routing**: file-based. `src/routes/` _is_ the URL space (`@k8ordo/framework`),
  and `.k8ordo/` holds the generated route table and type wiring — generated,
  git-ignored, and readable. Everything sits under `[locale]`, so every pattern
  is written once per locale: `src/routes/[locale]/paths.ts` returns
  `locales.all`, the values of the one parameter every page shares, rather
  than listing pages twice.
- **Nothing here works around the framework.** Scroll-to-top after a
  navigation, the error boundary around a page, and "which package's pages
  are showing" are all the router's and the framework's job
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
  `Button · k8ordo`); `PackageLanding` does it
  for the landings, and `LearnPage` and `ReferencePage` for the other package pages (`リンクと現在地 — @k8ordo/router · k8ordo`), `not-found.tsx` renders its own, and the home page and the
  `/` redirect page write a bare `<title>k8ordo</title>`. The root layout
  renders none — React 19 hoists a `<title>` from anywhere, and two on screen
  is two, not a fallback. A new page without one is a regression:
  `grep -L "<PageTitle\|<PackageLanding\|<LearnPage\|<ReferencePage\|<title" src/routes/**/page.tsx` should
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
  token data the package ships as `@k8ordo/ui/tokens`, plus the design rationale CSS does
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
  module so a Server Component could read it.
- **i18n**: `@k8ordo/i18n`. `src/i18n.ts` is `defineLocales({ locales: { ja: …, en: … } })`
  — the one place the list is spelled, with each locale's `timeZone`
  (`Asia/Tokyo`, `UTC`) — exported as `locales`, from which the
  framework generates the `Register` augmentation that types every
  `text()` call against it (`.k8ordo/register.gen.ts`; never write one
  here), and `getLocale`. Every word is a `text({ ja, en })` call in the
  component that shows it — a page's words in the page, the pager's in
  `LearnPage` — so there is no messages directory, no key and no namespace;
  the same call works in a Server Component and in a `'use client'`
  component, with no provider and no hook. A text two or more components
  show is a function that calls `text()`, kept where those components meet:
  a page's name is its `label` in `PACKAGES`, which the sidebar, the
  breadcrumb, the pager, `LearnPage`'s title and every link to the page read
  (`<PageLink path="/:locale/…" />`, or `labelOf(path)` where the name is
  not a link); a component's description is its entry in `pages`
  (`src/data/components-nav.ts`), which the catalog and the component's
  page both read; the headings the component pages share are
  `basicUsageTitle` and `propsLink` in `src/components/component-page.tsx`;
  a word a demo and its page both show is exported from the demo
  (`systemLabel` in `src/demos/color-scheme/scheme-demo.tsx`); the
  agent-guide sentence is `agentDocs()` and the introduction every
  `get-started` page opens with is `getStartedIntroduction(name)`, both in
  `src/components/install.tsx`.
  Data at module scope — `PACKAGES`, the catalog's `pages`, a landing's
  cards, a form definition's `messages` and rules — holds `() => text(…)`
  and is called where it renders, because `text()` at module scope runs
  once, as the module loads, and keeps that locale. A text used twice in one
  component is a `const` at the top of that component. A prop that carries
  text is a `string` (`title`, `introduction`), so a Server
  Component hands it to a Client Component as any other value. `<Rich>`
  takes the text as children and renders its backtick spans as `<Code>`.
  Text a Server Component writes never reaches the client; a Client
  Component's ships in both locales — measure it with
  `grep -c "ja:" dist/client/assets/*.js` after a build. Every link is `href` from
  `@k8ordo/framework`, which fills `[locale]` with the current locale, so a
  path is a `/:locale/…` pattern of the generated table (`SitePath` in
  `src/links.ts` for the ones navigation data may name) and a typo fails to
  compile; a path written as a string instead is what `@k8ordo/lint`'s
  `router` preset, which the root `vite.config.ts` turns on here, reports.
  `locales.localize` remains only for the language
  switcher, which takes the pathname in hand to another locale;
  `delocalize` also reads the locale off the URL where no accepted param
  is in hand — the root layout's `<html lang>` and the 404 shell. The `/` page negotiates with
  `locales.negotiate(navigator.languages)` and `navigation.navigate(href('/:locale', …))`, and a page change from code anywhere is `navigation.navigate(href(…))`.
- **Styling**: CSS Modules on `@k8ordo/ui`'s tokens, checked by
  `css-modules check`. The modules sit outside the cascade layers, so they win
  over `@k8ordo/ui`'s `components` layer: an element selector (`.example p`)
  also restyles the components inside it. `src/styles/globals.css` imports
  `@k8ordo/ui/styles.css` and declares the site's own tokens: `--color-page`
  (the page ground) and the font families. A component or a demo keeps its
  module next to it (`foo.tsx` + `foo.module.css`). A route file cannot —
  `routes/` holds only route files — so a page's module is
  `src/styles/pages/<URL path without [locale]>.module.css`
  (`router.module.css`, `home.module.css`), and the layout most pages share
  is `src/styles/page.module.css` (`stack`, `mute`).
  `@k8ordo/ui` components take no `className`: style the element around them,
  or reach their markup from `.x { @scope (&) { … } }` as
  `src/components/code-block.module.css` does to frame every `CodeBlock`
  (import `CodeBlock` from `src/components/code-block`, not from
  `@k8ordo/ui/code-block`, to get the frame)
- **Fonts**: headings are M PLUS 2, body text Noto Sans JP and code JetBrains
  Mono, served by the site itself and cut down to the characters it shows.
  `src/styles/fonts/` holds the whole of the first two with their licences
  (from google/fonts; JetBrains Mono comes from its fontsource package), and
  `src/fonts.ts` says how the framework cuts five files from them,
  Latin and Japanese apart so that an English page never reads Japanese.
  The characters are the ones in `src/`, in every package's shipped docs and
  in its `src/i18n/`; ASCII and kana are always in, since a visitor may type them into a demo, and any
  other kanji typed there is drawn in the visitor's own font. What a page
  shows and no source spells, because `Intl` or the browser itself writes it,
  is listed in `NOT_WRITTEN`. A kanji new to the site is drawn in the OS's
  font under a running `vp dev` until it starts again. The two Latin files
  are preloaded and nothing else.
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
      <package>/page.tsx            # a landing: <PackageLanding> + <LandingSection>s
      <package>/<page>/page.tsx     # get-started or a ガイド page: <LearnPage> + <LearnSection>s
      <package>/reference/…         # <ReferencePage>, the shipped references
      ui/components/<name>/page.tsx
  constants.ts         # Shared constants (e.g. STORYBOOK_URL)
  components/          # Shared doc components (PackageLanding, LearnPage, ComponentPage, …)
    locale-shell.tsx   # the [locale] layout's client part: the writing-mode provider, header, sidebar, footer
  demos/               # live demos and previews, at the URL path they appear on, minus [locale]
    form/              # the /form GET-form demo: state definition + form
    <package>/<section>/  # that page's live demo, if it has one
    ui/components/     # the catalog's interactive previews, <name>-previews.tsx
  data/                # PACKAGES (packages.ts), which packages ship docs (shipped-docs), the sidebars (components-nav, ai-nav)
  color-scheme.ts      # defineColorScheme — found by the framework, which places its script and provider
  fonts.ts             # defineFonts — which characters the fonts are cut to; the framework cuts and places them
  i18n.ts              # defineLocales — the locale set (its Register is generated)
  links.ts             # SitePath, the patterns navigation data may name
  styles/              # globals.css (the CSS entry), page.module.css, pages/<path>.module.css, fonts/
  theme/               # state.ts (writing-mode defineLocalState) + its context, design-tokens.ts (/design.md)
scripts/
  copy-reference-docs.ts  # the markdown twins, into public/ (git-ignored)
tests/
  build.test.ts        # builds the site and opens every page in each engine
  fonts.test.ts        # what the cut fonts hold
```

## Page Patterns

### Component Documentation Page

Each component is a directory under `src/routes/[locale]/ui/components/`
whose `page.tsx` is a `ComponentPage` (`src/components/component-page.tsx`):
the name, the description, the import line, a link to the component's props in the shipped reference
(`/:locale/ui/reference/components#<name>`, found from its `### <name>`
heading — `## Icons` for the icons —, so a missing section fails the build) and its Storybook story, then a
`ComponentExample` per example, each holding `ComponentPreview`s — the live
component beside the code that draws it. The page writes neither the
description nor the import line: `name` is a key of `pages`
(`src/data/components-nav.ts`), whose description the catalog reads too, and
`importCode` is passed only when the import is not `name` alone from
`@k8ordo/ui`. The props are listed in the
reference alone, generated from the types into `components.md`.

```tsx
export default function SwitchPage() {
  return (
    <ComponentPage name="Switch" story="components-form-switch--default">
      <ComponentExample title={basicUsageTitle()}>
        <ComponentPreview code='<Switch label="Email notifications" />'>
          <Switch label="Email notifications" />
        </ComponentPreview>
      </ComponentExample>
    </ComponentPage>
  );
}
```

The catalog's other pages (`/ui/components`, `/ui/ai` and the AI pages) are
`CatalogArticle`s (`src/components/catalog-article.tsx`), with the same title
and lead.

### Package pages

Every package has the same pages, each a Server Component: a landing at
`/<package>`, `get-started`, three to six task-based pages under ガイド, and a
reference. `@k8ordo/state`'s pages are the model; open them before writing
another package's.

- **The landing** is `PackageLanding` (`src/components/package-landing.tsx`):
  the package's name, its tagline, the はじめる button with the install
  command, and a live demo, then two or three `LandingSection`s. A package
  whose work a reader cannot watch in a window has no demo: the router's
  page changes cannot run inside a page this site's own router already
  intercepts, its types exist only at build time, and the framework's
  build and server run outside the browser. A section's
  title is a short noun phrase and its body one sentence; it holds a
  `CodeCard` (with `notes` on the words worth a note), a `CodeToggle` that
  compares the code before with the package's, or a `Carousel` of cards. A
  landing says what the package alone gives its user, never what it does
  with another package of the family, and lists no pages: the sidebar does.
- **The demo** runs the real package in the browser: a `'use client'`
  component under `src/demos/<package>/`, built from `DemoRoot`,
  `DemoTabs`, `DemoWindow` and `DemoLayers` (`src/components/demo-window.tsx`).
  Every tab's view and code is drawn into one grid cell with
  `DemoLayers`, so the window is as tall as its tallest tab and switching
  moves nothing below. The window's panel shows the code in two lines or so
  (`DemoCode`, highlighted on the server by `codeLines` and passed down as
  data) and the value it reads now, printed as source spells it with
  `jsLiteral`. The site is static, so a demo that needs a server simulates
  it in the browser with the package's real functions, and says so; one that
  would change the page's own URL draws its URL in the window's address
  bar instead (`host`).
- **get-started** and the ガイド pages are `LearnPage` and `LearnSection`
  (`src/components/learn-page.tsx`). `LearnPage` takes its title from the
  section's label in `PACKAGES`, so the sidebar, breadcrumb, pager and
  `<title>` cannot disagree; its `introduction` is one sentence that says
  what the reader does on the page. A
  section leads with its code (`CodeCard`, with `marks` on the lines the
  text points at) and explains after it in one to three short paragraphs.
  `get-started` installs the package with `PackageInstall`, then defines,
  uses, and ends with a `TryIt` holding the landing's demo, or a part of it,
  with steps to follow. `@k8ordo/ui`'s ends with the section that uses a
  component instead: a few components in one window show nothing a reader
  needs before starting, and each component is tried on its own page in the
  catalog, which that section links to.
- **The reference** is `ReferencePage` (`src/components/reference-page.tsx`)
  at `/<package>/reference` and `/<package>/reference/:topic`, rendering the
  package's shipped `docs/references/*.md` through `src/components/markdown.tsx`
  in the order `GUIDE.md` links them. The site writes no API listing of its
  own: what an export takes and throws is said once, in the shipped docs.
- A package's pages document that package alone. What it does together with
  another package of the family belongs in that other package's pages; a
  page here may name it in one sentence.
- Code samples carry no natural-language comments — both locales see the
  same sample — and the explanation belongs in the text around them. A
  file name goes in the card's `title`. Keep lines short enough not to scroll
  (about 70 characters).
- A sample that shows a framework application's files places them as
  `examples/static-basic` and `examples/server-basic` do: route files in
  `src/routes/`, components in `src/components/`, and every other module in
  `src/lib/`. What a package's docs give a place of its own keeps it:
  `src/i18n.ts`, `src/state.ts`, `src/env.ts` at the root.
- `@k8ordo/framework` documents both of its modes in one set of pages: its
  landing compares them, and `/framework/static` and `/framework/server`
  hold what each mode alone does. Code samples import as an application does:
  the router's names from `@k8ordo/framework`, the plugin from
  `@k8ordo/framework/vite`, the request API from `@k8ordo/framework/server`.
- The look: the ground is `--color-page`, and code and demos sit on white
  cards (`--color-card`, `--shadow-card`) with no border, except the window's
  edge, which shows only in dark. No numbered headings, no grid or gradient
  grounds, no slogan titles. A page never scrolls sideways at phone width.

### Preview Components

Complex interactive previews live in
`src/demos/ui/components/<name>-previews.tsx` and are imported by the page.
`routes/` holds only route files (any other file there fails the build), so
previews and live demos sit under `src/demos/`, at the path of the page that
shows them.

## Writing the Japanese copy

The site's Japanese reads like k8o's blog (`k35o/k8o`,
`apps/main/src/content/blog/*/article.mdx`); read two or three of
`@k8ordo/state`'s pages before writing one. Concretely:

- です/ます. One fact per sentence, at most two 読点: a sentence that needs a
  third is split in two. A clause is short enough to read in one pass, and
  shorter on a landing than on a ガイド page.
- Body text wraps between any two characters, and `line-break: strict`
  keeps punctuation, small kana and ー off the start of a line. A heading or
  a lead goes through `<Phrases>`, which wraps only between phrases (BudouX);
  `LearnPage`, `LearnSection`, `PackageLanding` and the other page components
  already do. Never place a `<wbr>` by hand.
- Short and exact. A fact that takes long to say goes to a ガイド page or the
  reference, not into a landing.
- Say it with the API's names and the ordinary technical words, never a
  metaphor, a coined phrase or translationese. A word the reader may not know
  (フラグメント) is said another way (URLの`#`の後ろ).
- The same word for the same thing on every page: デフォルト値, 履歴エントリ, クエリ／パラメータ, Server Component／Client Component, フィールド (a form's field, never 欄 alone; 入力欄 only names a component's control).
- The words ja.react.dev uses for React's own ideas: レンダー for what React
  does (再レンダー, レンダー中) and 表示 for what the browser shows, never
  描く or 描画 for either, since a page on the first paint has to tell the
  two apart; サーバーレンダリング as the name of the technique;
  クリーンアップ, never 片付ける; reject for a Promise. The person using the
  page is ユーザー, never 訪問者, and the one building the application is
  開発者. 現在の, never 今の.
- None of the stock phrases, which read as machine-written:
  「〜なら〜で足ります」「〜に向いています」「重要なのは」「することができる」
  「このページでは〜を説明します」.
- No space between Japanese and Latin letters, digits, or inline code. List
  words with 、 or と, never 中黒 (・). No bold, tables or dashes in prose.
- Titles are short noun phrases, never a sentence or a slogan, and carry no
  numbers. A title names what the section is about (パッケージの分け方,
  TypeScript), not a claim about it (関心ごとに1つ, 書き方は1つ).
  A page's `label` in `PACKAGES` is read in the sidebar as a list, so it
  names what a reader comes looking for, in the words they would look for
  it with (フォームの初期値, ポーリング, ストレージとCookie), not the
  action the page walks through (値から始める, ブラウザに保存する).
  The steps of a `get-started` page are the one exception: they say what
  to do next (配色を定義する), as ja.react.dev's steps do.
- The English terms of these docs are not carried over word for word:
  「関心のパッケージ」「土台」「宣言の言葉」「約束」「届けます」 read as
  translation, and so does 拒む for refuse: a value that fails a check is
  an エラー (エラーの理由), and a declaration a package does not take is one
  it cannot use (使えない宣言). Say what the thing does for the reader
  instead.
- Name things, never point at them by position (「最初の6つは」).
- No katakana ルート: it reads as root and as route. The root layout is
  一番外側のレイアウト, a route file is `src/routes/`のファイル or its own name
  (`route.ts`), a route's `[locale]` is パスの`[locale]`, and the router's
  table is URLとページの対応表. ルーティング reads as neither and is the
  word a reader searches for, so it names the framework's page on it.
- Write what sets a package apart, not what any library already does: a
  sentence an application developer takes for granted (`'use client'` only
  where it is needed) is cut, and a claim says how it differs from the usual
  way (passing a zod schema) or is not made.
- An introduction (the home page, a landing's tagline and sections) names no
  other framework, no version number, and in a principle no package: the
  family is not built for Next.js, a version number goes stale, and a
  principle is about the idea before the package that carries it.

The English copy says the same things in natural English — short sentences,
the API's names, no metaphors; it is not a word for word translation of the
Japanese, nor the other way round.

## Shared Doc Components

| Component                 | Purpose                                                                  |
| ------------------------- | ------------------------------------------------------------------------ |
| `PageTitle`               | The page's `<title>` (`… · k8ordo`)                                      |
| `PackageLanding`          | A package's landing: hero, install, demo, sections                       |
| `LandingSection`          | A landing's section                                                      |
| `DemoWindow` and the rest | A landing demo's window, tabs, layers and code panel                     |
| `LearnPage`               | get-started and the ガイド pages, with the pager                         |
| `LearnSection`            | A learn page's h2 section                                                |
| `TryIt`                   | A live demo with steps to follow                                         |
| `ReferencePage`           | A shipped reference, rendered from its markdown                          |
| `CodeCard`                | A code sample, with `marks` and `notes`                                  |
| `CodeToggle`              | Code before and after, in tabs                                           |
| `PackageInstall`          | Install command and requirements                                         |
| `Rich`                    | Text with backtick spans as `<Code>`                                     |
| `Phrases`                 | A heading or lead, wrapped only between phrases (Server Components only) |
| `ComponentPreview`        | A ui component page's live preview and code                              |
| `ComponentPage`           | A ui component's page, with its examples                                 |
| `CatalogArticle`          | A ui catalog page that is not one component's                            |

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
