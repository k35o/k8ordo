# Agent guide — packages/i18n

`@k8ordo/i18n` owns the locale axis of an application: the one locale set, negotiation, the locale URL segment, the current locale on either side of the network, `text()` held to the set by type, `Intl` objects for the current locale, and the Next.js App Router entry. Its API and behaviour are documented in [`docs/`](docs/GUIDE.md), shipped in the package; this file holds what the code cannot say. The family's shared rules are in the root [`CLAUDE.md`](../../CLAUDE.md).

It does not own routes and the pathname after the locale (`@k8ordo/router`), reading `[locale]` and generating `Register` (`@k8ordo/framework`), field declarations (`@k8ordo/field`), where the visitor's choice is stored (the application), or the built-in words of `@k8ordo/ui` and `@k8ordo/form` (their own dictionaries). No package requires it.

## Commands

```bash
pnpm test        # unit (node) + rsc (node, react-server) + browser (chromium, firefox, webkit)
pnpm build
pnpm typecheck
pnpm check       # check:write to auto-fix
```

## Why it is built this way

- **`text()` reads the locale where it is called, and keeps nothing.** It is a plain function of its variants, with no registry, cache or closure handed back, and takes no set argument: the set is found through `globalThis`. Being called during the render is what makes it follow the request on a server and the URL in the browser. A call at module scope runs once and keeps the locale current as the module loaded. It cannot be refused at run time, since an application with one locale and no `[locale]` reads the default the same way, so "call it inside a function" is the docs' rule and `@k8ordo/lint`'s `k8ordo/no-module-level-text`, never a throw.
- **One call is one piece of text.** A variant is a string or one React element (`V extends string | ReactElement`). An object gathering a component's words, or a function of values, is refused by type, so the values in a text are the component's own variables. Do not add a second form (a `texts()` over an object, a curried `text(variants)(…)`, a `Message` type to pass around): one way to write a text is the point.
- **The last set defined is the one `text()` reads.** `defineLocales` registers `{ default, is }` on `globalThis`, last wins, so an HMR re-evaluation of `src/i18n.ts` is seen next. `text()` needs the set to tell a locale from a path segment and to have a default.
- **No set means a throw for `text()`, `null` for a library.** `text()` throws rather than picking a variant, which would be a wrong language with no word. Contracts' `currentLocale()` answers `null` instead, so `@k8ordo/ui` and `@k8ordo/form` fall back to Japanese. The error names where to import the set, on the side it is missing from.
- **The locale is read, never carried.** On a server it lives in `AsyncLocalStorage` reached through `process.getBuiltinModule`, so the same build loads in a browser; the store is on `globalThis` because RSC and SSR are two module graphs in one process. A server without it throws rather than silently rendering the default.
- **In the browser, the URL is the locale.** Switching locale is a navigation, so there is no client state to sync, and `run` is refused. The hydrating-pathname override exists because a document rendered for another URL (`404.html`, a fallback shell) has to hydrate with the text it was written with.
- **`timeZone` is declared, `dir` derived.** The runtime's zone differs between server and browser; a tag's direction is the same everywhere, read once by `Intl.Locale#getTextInfo`. A key the settings do not take is refused by type and at run time, so a `dir` left over from 4.x is not silently dropped. `dateTimeFormat` refuses `timeZone` and spreads the options before the locale's zone; that is the whole reason it exists.
- **No grammar.** The formatters pick the locale and zone, cache, and return the `Intl` object; interpolation is a template literal over the component's own values.
- **Negotiation goes tag by tag, in order** (RFC 4647 lookup). Searching all exact matches first would make `['en-US', 'ja']` pick `ja` over a supported `en`. `negotiateRequest` is `negotiate` over `[chosen, ...Accept-Language]`, never a rule of its own.
- **It reads no cookie.** A cookie-name option fixed a cookie format no other member writes, and was removed.
- **`delocalize` says `null`, never the default**, and `localize` replaces only a set locale's segment, since another first segment may be a page.
- **The unregistered `Register` is a reason-string type**, not `never` (which would let any `text()` call pass) or `string` (which would check nothing).
- **Under Next.js, a locale source is plugged per React graph.** Next keeps none of our `AsyncLocalStorage`, renders a layout and its page side by side, and lags `location` during a soft navigation. The RSC source uses `use(rootParams.locale())`, which React forbids after an `await`, hence `accept()`. `LocaleProvider` exists only because a Next layout cannot otherwise reach the page's Client Components.
- **The `default` condition of `/next` refuses by name**, so a Client Component cannot import a Server Component API silently.
- **`@k8ordo/contracts` is bundled; `@k8ordo/field` is a peer**, so the application loads one copy of field. `params` keeps the builders' exact type, because the router's params declaration type refuses a wide `ObjectData`.

## Tests

- Tests import `@k8ordo/contracts` and `@k8ordo/field` from their `dist/`; build them first on a fresh checkout.
- `register.test.ts` runs the real `tsc` on a temporary project, because the tests' own `Register` augmentation applies to the whole compilation.
- A test augmentation needs `// oxlint-disable-next-line typescript/consistent-type-definitions`, or `vp check --fix` turns the interface into a type and breaks the merge.
- Sets are last-wins and global: a test file that defines other sets defines the one `text()` reads again in `beforeEach`. Stand in for the framework with contracts' `acceptLocale` inside `locales.run`, so `enterWith` does not leak into later tests.
- Browser tests switch locale with `history.replaceState` and stub a base with `vi.stubEnv('BASE_URL', '/docs/')`.
- The rsc tests replace `'use client'` modules by hand and mock `next/root-params` and `next/navigation`; Next.js itself is covered by `examples/nextjs`.
- Test names state a guarantee, in English. Comments and commits are Japanese, except `docs/` and this file.
