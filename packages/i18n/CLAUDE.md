# Agent guide — packages/i18n

`@k8ordo/i18n` — the locale axis, owned. `defineLocales({ locales, default? })`
is the set (the list with each locale's `timeZone` and `dir`, the default,
membership, negotiation, the URL segment, the `[locale]` params declaration,
the current locale); `text` returns the variant of one piece of text for
the locale current where it is called. No hook, and
no provider outside `@k8ordo/i18n/next`, whose `LocaleProvider` exists
because Next.js renders a layout and its page side by side. The shared discipline
(React 19 / RSC assumed, Baseline newly available only, no polyfills) and
how a new package joins are in the repository root's
[`CLAUDE.md`](../../CLAUDE.md).

User-facing documentation is in [`docs/GUIDE.md`](docs/GUIDE.md), shipped
inside the npm package.

## Commands

```bash
pnpm test          # unit (locales, text, request scope, formats, Accept-Language, Request negotiation; node) + rsc (/next under the react-server condition, rendered with React's Flight; node) + browser (URL locale, /next's LocaleScope; chromium, firefox, webkit)
pnpm build         # vp pack
pnpm typecheck
pnpm check         # check:write to auto-fix
```

## The invariants

- **`text()` reads the locale where it is called, and keeps nothing.** It
  is a plain function of its variants — no registry, no cache, no closure
  handed back — and being called during the render is what makes it follow
  the request on a server and the URL in the browser. A call at module scope
  runs once and keeps the locale current as the module loaded. It cannot be
  refused at run time — an application with one locale and no `[locale]`
  reads the default the same way — so "call it inside a function" is the
  docs' rule now and a lint rule later (issue #1161), never a throw.
- **One call is one piece of text.** A variant is a string or one React
  element (`V extends string | ReactElement`): an object gathering a
  component's words, or a function of values, is refused by type, so the
  values in a text are the component's own variables. Do not add a second
  form — a `texts()` over an object, a curried `text(variants)(…)`, a
  `Message` type to pass around: one way to write a text is the point.
- **The locale is read, never carried.** On a server it lives in an
  `AsyncLocalStorage` reached through `process.getBuiltinModule` (so the
  same build runs in a browser) and stored on `globalThis`
  (`localeStorageSlot` in `@k8ordo/contracts`), because the RSC and SSR
  environments are separate module graphs in one process and both must see
  the value. `params` is plain data —
  `field.object({ locale: field.enum(all, { required: true }) })` — and
  sets nothing. The framework sets it: its `parseParams`
  (`packages/framework-engine/src/runtime/params.ts`) hands what each
  declaration read to `acceptLocale` from `@k8ordo/contracts`, which puts a
  `locale` the registered set has into the storage with `enterWith`, writing
  to whatever async context it runs in; the scope is the framework's side.
  The engine reads each pattern's declarations in a context of their own and
  starts the render in the one of the pattern that answered, so a locale
  accepted by a pattern a later declaration refused is dropped, and a static
  build rendering many pages from one context lends no page's locale to
  another or to `404.html`. The catch-all reads the declarations of the
  layouts above its not-found too, without being refused by them, so a 404
  under `/en/…` renders in `en`. Outside the browser, a runtime with no
  `AsyncLocalStorage` makes `acceptLocale` throw, as `run` does — accepting
  a locale `getLocale()` cannot see would silently render the default. In the browser
  `location.pathname`'s first segment below Vite's `base`
  (`browserPathname` in `@k8ordo/contracts`) is the locale, read as `text()`
  is called. That agrees with the server's HTML only where the HTML was
  rendered for the same URL. A document drawn for another one (`404.html`,
  a shell) is hydrated with `hydratingPathnameSlot` on `globalThis` naming
  the pathname it was drawn for, in the table's terms, which
  `browserPathname` reads in place of `location` until the engine deletes
  it and renders the page again at the URL
  (`packages/framework-engine/src/runtime/hydrating-pathname.ts`). The
  engine cannot import this package, so both bundle `@k8ordo/contracts`,
  where the slot, `acceptLocale` and `browserPathname` are written once. Do not add a provider or a hook; do
  not pass the locale as a prop.
- **Under Next.js the locale is plugged in, per React module graph.**
  Next.js keeps no `AsyncLocalStorage` of ours, renders a layout and its
  page side by side, and during a soft navigation's render its `location`
  still names the page being left. So `src/next/` hands `@k8ordo/contracts`
  a source with `plugLocaleSource`, keyed by the `use` of the graph it runs
  in (RSC, SSR and the browser share one `globalThis` on a server): in RSC
  the root layout's `[locale]` from `next/root-params`, through `use()`
  in a render and through the request's `accept()` cell after an `await`
  (`cacheSignal()` is `null` outside a render, where the source names
  nothing and `locales.run` decides); in SSR `LocaleProvider`'s context;
  in the browser the locale `LocaleScope` last rendered, written during its
  render because `text()` is called outside one too (an event handler, a
  `() => text(…)` a form calls). `use()` after an
  `await` is React's `TypeError`, rethrown with the
  `@k8ordo/i18n/next:` name. `LocaleProvider` is the one provider this
  package has, and it only hands a value down: keep it the only one.
- **The last set to define itself is the one `text()` reads.**
  `defineLocales` registers `{ default, is }` on `globalThis` (last wins, so
  a dev server re-evaluating `i18n.ts` under HMR is what `text()` sees next)
  so `text()` can tell an unknown segment (`/fr/…` on a 404 page) from a
  locale, and can return the default's variant when nothing names one. An
  application has one set; a test that defines others re-defines the one
  `text()` reads. Before any set registers, `text()` throws, naming the module that
  has to run: there is nothing to tell a locale from a path by and no
  default to fall back on, and picking a variant would be a wrong language
  rendered without a word. `currentLocale()` in `@k8ordo/contracts`
  answers `null` there instead, for a library such as `@k8ordo/ui` that
  renders in applications with no set at all; this package exports no
  `currentLocale` of its own (`locales.getLocale()` is the application's).
  `text()`'s error names where to import the set, on the side it is
  missing from (browser or server). `@k8ordo/framework`'s three entries (browser, RSC, SSR)
  import `src/i18n.ts` (`virtual:k8ordo/locales`) before any route file, so
  under the framework the throw means there is no `src/i18n.ts`; a test or
  a Storybook preview imports it itself.
- **Refuse where it is read, name what is missing.** `text()` called where
  no set is defined throws, and so does a call lacking the named locale,
  listing the variants present. An empty
  set, a tag that is not BCP 47, a default outside the list, a time zone
  `Intl.DateTimeFormat` refuses (or a missing one, which it would quietly
  replace with the runtime's own), and a `dir` other than `ltr` / `rtl`
  still throw from `defineLocales` — that one runs once.
- **A locale's time zone and direction are declared, never derived.** The
  runtime's time zone is the server's on one side and the visitor's on the
  other, so anything formatted in it disagrees across hydration; and
  `Intl.Locale#getTextInfo` is not Baseline. Do not default either.
- **No grammar.** A variant is text or an element; interpolation is a
  template literal over the component's own values; plurals and formats are
  `Intl`. The set's `dateTimeFormat` / `numberFormat` /
  `relativeTimeFormat` / `pluralRules` / `listFormat` only pick the locale
  (and, for a date, its `timeZone`), cache, and return the `Intl` object
  itself. Do not wrap their output, add placeholder syntax, ICU parsing, a
  format-string language, or a `formatters` option.
- **A date is written only in its locale's time zone.**
  `LocaleDateTimeFormatOptions` refuses `timeZone`, and `dateTimeFormat`
  spreads the options before the locale's zone so a forced one loses. This is
  the whole reason the helper exists; do not add an escape hatch.
- **Negotiation is per requested tag, in order** — exact, then the first
  supported locale speaking the same language, then the default (RFC 4647
  lookup shape). The test `['en-US', 'ja']` → `'en'` is the guard. A tag
  that is not BCP 47 is skipped, and so is a `null` or `undefined` entry —
  a choice not made yet — so a caller puts a value it may not have in front
  of the list as it is rather than filtering it out.
  `negotiateRequest` is the same `negotiate` over `chosen` followed by
  `parseAcceptLanguage`'s list — never a rule of its own.
- **The package reads no cookie.** Where the visitor's choice is kept — a
  cookie of whatever name and encoding, a `@k8ordo/state` cookie state, a
  profile — is the application's; `negotiateRequest` takes the value it read
  as `chosen` and the browser puts the same value in front of
  `navigator.languages`, so both sides order the list one way. Do not bring
  back a cookie name option or a `Cookie` header parser: it fixed the
  cookie's format (a raw tag), which no other tool of the family writes.
  `negotiateRequest` reads only `request.headers`, so a `Request` and
  `{ headers: requestHeaders() }` under the framework both fit.
- **`delocalize` says `null`, never the default.** It reports what a
  pathname spells and nothing else. The fallback is `getLocale()`'s, and
  that is what the docs have the root layout's `<html lang dir>` read: the
  locale the declarations accepted, which is the one every `text()` under it
  reads, a 404 included. Do not document a second way to write
  `<html lang>` from the pathname; on a 404 whose `not-found.tsx` sits above
  `[locale]` the two disagree.
- **`localize` replaces a leading locale segment, and only one of the
  set's.** The pathname `usePathname` returns goes in as it is; a first
  segment the set does not have (`/fr/…`) is kept, since it may be a page.

## Layout

```
src/
  locales.ts          defineLocales(): the set; negotiate; localize/delocalize;
                      the params declaration for [locale] (@k8ordo/field);
                      getLocale / run
  text.ts             text(): the current locale's variant of one text
  next/               @k8ordo/i18n/next: server.tsx (react-server: accept,
                      LocaleProvider, the RSC source), client.tsx ('use client':
                      LocaleScope, the SSR and browser sources), index.ts (any
                      other condition: refuses by name)
  register.ts         Register (the one interface) and RegisteredLocale
  format.ts           the set's Intl members (dateTimeFormat, …), cached
  accept-language.ts  the Accept-Language header → preference list (internal; negotiateRequest's)
  testing.ts          resetLocales() (./testing): the set and the storage forgotten
  index.ts
```

## Conventions

- `type`, not `interface` — except `Register`, which exists to be merged
  (`declare module '@k8ordo/i18n' { interface Register { locale: … } }`).
  Augmentations in tests need the same `oxlint-disable-next-line
  typescript/consistent-type-definitions` the state package uses, or
  `vp check --fix` rewrites them into a `type` and breaks the merge.
- `params` is built with `field` from `@k8ordo/field`, a required
  peer (never bundled, unlike `@k8ordo/contracts`, so an application that
  declares its own values loads one copy of it); it is typed as the
  builders type it (an object whose `locale` is a required enum, with no
  `messages`), which the router's `ParamsDeclarationFor` accepts — a wide
  `ObjectData` would not, since that refuses a param's `messages` by type.
- Tests read the declaration with `read(locales.params, …)` from
  `@k8ordo/field`, and stand in for the framework with `acceptLocale` from
  `@k8ordo/contracts`, inside `locales.run` so the `enterWith` does not leak
  into later tests.
- Tests of `/next` on the server run in the `rsc` project, under the
  `react-server` condition, and render with React's Flight
  (`@vitejs/plugin-rsc`'s vendored `react-server-dom`). There is no bundler
  there to swap a `'use client'` module for a reference, so the test does it
  by hand (`./client`, and `@k8ordo/contracts`' `tree-pathname` and
  `request-seed-context`, every `'use client'` module of its index), and mocks
  `next/root-params` and `next/navigation`. Next.js itself is covered by
  `examples/nextjs`.
- Tests state a guarantee in their name, English; comments and commits are
  Japanese except docs/ and this file.
