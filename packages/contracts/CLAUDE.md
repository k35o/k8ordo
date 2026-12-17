# Agent guide — packages/contracts

`@k8ordo/contracts` — what the `@k8ordo/*` packages agree on when they are
combined, written once. **Private**: it is never published. Every member
that keeps or reads one of these bundles it at pack time
(`deps.alwaysBundle` in its `vite.config.ts`); under `unbundle` the files
land in the member's `dist/contracts/dist/`, beside the modules that import
them. `@k8ordo/framework-engine` bundles it too, and `@k8ordo/framework`
copies the engine's `dist/contracts/` beside its `dist/runtime/`, which
imports it relatively. Nothing outside this repository can resolve the
name. The shared discipline (React 19 / RSC assumed, Baseline newly
available only) is in the repository root's [`CLAUDE.md`](../../CLAUDE.md).

## Commands

```bash
pnpm test          # unit (node)
pnpm build         # vp pack (each member bundles the result)
pnpm typecheck
pnpm check         # check:write to auto-fix
```

## The invariants

- **Every copy agrees, because each one is bundled.** A member carries its
  own copy of this package, and the RSC and SSR environments are two module
  graphs in one process, so a value two copies must share lives on
  `globalThis` under a registry symbol. `globals.ts` is the one list of
  those names (`Slot`), and `tree-pathname.ts` keeps the one React context
  there, as `request-seed-context.ts` keeps the other. A
  `Symbol.for('@k8ordo/…')` anywhere outside this package is a
  second spelling of a promise, and `pnpm check:principles` refuses it.
- **Only what two packages agree on, or a name on `globalThis`.** A
  promise between members: the context a tree's pathname is provided under
  (`TreePathname`: the router and the framework provide it, state and
  the router's `useMatch` read it), what a page's request seeds a state's first render with
  (`RequestSeed`, under `RequestSeedContext`: the framework provides it
  under server mode and state's `StateSeed` elsewhere, `useAppState` reads
  it; `stateCookies` keeps the cookies whose names start with
  `STATE_COOKIE_PREFIX`, the ones a cookie state writes, so no other cookie
  of the request is written into the page), how a pathname is compared and where Vite's base sits in it
  (`normalizePathname`, `withBase`, `withoutBase`: the router, state, the
  framework and `browserPathname`; the router re-exports `withBase` for a
  path outside its table), which navigations the router intercepts
  (`routerIntercepts`: the router, and state's `mountPageUrl`, which stands
  in for it in a test; a navigation carrying `DOCUMENT_HAND_OVER` as its
  `info` is one the router handed to the browser), whether a page change
  is loading before its URL commits (`startPageChange`, which the router
  calls, and `pageChangeLoading` and `subscribePageChange`, which state
  reads, so a page state writes nothing to the URL meanwhile), the brands
  on `notFound()` and on what a host's `load` answers instead of a page
  (`DETOUR_BRAND`; two copies of the router), and how the current locale is set and read: `acceptLocale` takes
  the `locale` a route's params declaration read as the current one on a
  server, if the registered set has it (`enterWith`, in whatever async
  context the caller runs — the framework's `parseParams` calls it in each
  pattern's own; nothing in the browser, where the URL is the locale; a
  throw on a server with no `AsyncLocalStorage`, named `locales.params:`
  after the API the application wrote), and `currentLocale`, `namedLocale`,
  `browserPathname` read it back (i18n's `getLocale()`, the framework's
  hydration, and the components' built-in wording). An environment that
  keeps the locale its own way plugs a source in with `plugLocaleSource`
  (`@k8ordo/i18n/next`), one per React module graph, keyed by that graph's
  `use` from `react` — the one object every copy in a graph sees, while RSC,
  SSR and the browser are separate graphs; a source that names nothing
  leaves the question to the URL and the storage. And the browsers an
  application is built for (`newlyAvailableTargets`: the versions
  browserslist's `baseline newly available` names, in Vite's two forms):
  the framework aims an application's build at them, and
  `@k8ordo/ui/css-target` hands them to an application built without the
  framework, so either way Lightning CSS leaves ui's `light-dark()`,
  `:dir()` and nesting as written. And the attribute that pins the colour
  scheme (`COLOR_SCHEME_ATTRIBUTE`): color-scheme writes it on `<html>`, and
  ui's stylesheet reads it. A stylesheet cannot import the name, so ui's
  `tokens-css` test sets the attribute by this constant and reads the
  colours back. Plus every name the family keeps on `globalThis`, even
  one only its owner reads (`uiMessagesSlot`, `formMessagesSlot`,
  `envSourcesSlot`), so the
  list is whole. Anything else stays in its package.
- **No type from a member.** This package is bundled into each member, so
  it imports none of them; where a slot holds a member's own type, the
  slot is a function the owner calls with it (`uiMessagesSlot<Messages>()`).
- **A change here is a change to every member that bundles it, in one
  release.** Every published member shares one version (the `versioning.fixed`
  group), so two copies that disagree are never installed side by side.

## Layout

```
src/
  globals.ts        Slot, and every name the family keeps on globalThis
  locale.ts         where the current locale is kept, how a route's locale becomes it (acceptLocale), and how it is read
  tree-pathname.ts  TreePathname, the pathname each tree was applied for ('use client')
  request-seed.ts   RequestSeed, STATE_COOKIE_PREFIX, stateCookies
  request-seed-context.ts  RequestSeedContext, the seed a tree renders first with ('use client')
  pathname.ts       normalizePathname, withBase, withoutBase
  navigation.ts     routerIntercepts, NavigationFacts, DOCUMENT_HAND_OVER
  page-change.ts    startPageChange, pageChangeLoading, subscribePageChange: a page change loading before its URL commits
  not-found.ts      NOT_FOUND_BRAND
  detour.ts         DETOUR_BRAND, the brand on redirectTo() and loadDocument()
  targets.ts        newlyAvailableTargets, Targets: the browsers Baseline has newly available, as Vite's targets
  color-scheme.ts   COLOR_SCHEME_ATTRIBUTE, the attribute that pins the colour scheme
  index.ts
```

## Conventions

- `type`, not `interface`; comments explain why the straightforward version
  was not used.
- Tests state a guarantee in their name, English; comments and commits are
  Japanese except this file.
