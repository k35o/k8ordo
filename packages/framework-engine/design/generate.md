# Generating the route table

## The filesystem stays at the edge.

`parseRouteTree` is a pure function
over a list of paths, so the grammar's rules are what get tested, never the
disk. Anything that reads directories is a thin wrapper around it, and
says what it could not read rather than reading it as nothing: a missing
`src/routes/` is named (`scanRoutes`), and a route file that cannot be
read or a `package.json` that is not JSON is thrown — taken for empty,
each built a site with every URL a 404, or a `Register` silently short.

## `routes/` has no private names.

Every directory is a URL segment, a
`_`-prefixed one included, and every file is a route file or an error;
components, data and helpers live outside `routes/`. Only `.`-prefixed
names are skipped, because the system and editors leave them behind
(`.DS_Store`, swap files) and a build must not fail over one.

## Every problem is reported, not just the first.

Parsing collects
`Problem[]` and returns them with a best-effort tree; the plugin decides how
to present them. A build that fails should name everything wrong at once.

## One structure, two consumers.

`buildTable` builds the route table
generically over what a route file resolves to — identifiers when emitting
source, real components when a test hands the result to the router's own
`defineRoutes`. That is why the integration test can prove the emitted table
matches correctly without evaluating generated text.

## One generation, three callers.

`buildStart`, `watchChange` and the
plugin's `api.generate()` (`EngineApi`) all run `generate()` from
`generate/write.ts` with the options `configResolved` read. `buildStart`
awaits the api itself, so a build and `@k8ordo/framework`'s
`k8ordo generate`, which resolves the config and calls the api without
building, write the same files and refuse a broken `routes/` with the
same message, every problem in it.

## The generated table is ordinary source.

It uses the router's public API
and the route file types of `runtime/route-files.ts` — through
`@k8ordo/framework/generated`, so the generated files never name the
router — and would be identical to what someone wrote by hand from the
same directories — reviewable in a diff, with no private hooks into the
router. It writes no type of its own beyond `Loaded` and `Checked`, so a
route file's type is declared once. `register.gen.ts` augments two
interfaces on that entry: `RouterRegister`, the router's `Register`
re-exported under that name, which the re-export carries through to the
router's own declaration (`routes`, and `params`, what a link takes), and
the framework's own `Register` (`search`, `pathsParams`, `boundParams`),
which only the framework's types read. `fixtures/build.ts` aliases
`@k8ordo/framework/generated` to `@k8ordo/router`, since this package
cannot depend on the one that bundles it; the build reads only
`defineRoutes` from it, the rest being types.

## The locale set's `Register` is generated from `src/i18n.ts`.

`localeSetOf` (`generate/write.ts`) looks for it only in an application
whose `package.json` lists `@k8ordo/i18n` and from whose root the package
resolves: the manifest, because a package installed for another's sake
can be hoisted into an application that never uses it — whose own
`locales` would then make every locale `never`; the resolution, because the augmentation
names the package and TypeScript refuses one it cannot find. When
`src/i18n.ts` exports `locales`, read with `exportsOf` as a route file's
exports are (nothing is imported; a type-only export and `export *` do
not count; the file is parsed as `.ts`, not TSX), `register.gen.ts`
imports `locales` type-only from it, extensionless like the table's
imports, and augments `@k8ordo/i18n`'s `Register` with
`locale: LocaleOf<typeof locales>`. When the file is there without that
export, nothing is generated for i18n and `generate` returns a warning
the plugin logs once, since every message would otherwise fail to
compile with an error that names the missing `Register`, not the export. An application with no `src/i18n.ts` gets
neither and writes the augmentation by hand, as one outside the framework
does. `watchChange` regenerates on every change to `<root>/src/i18n.ts`
(Vite already watches the root) and leaves the route table's modules
alone then, since only the type-only `register.gen.ts` can change. A
hand-written augmentation left in an application still compiles:
TypeScript accepts a property declared twice with one type.

## `[locale]` is declared by the locale set.

When `src/i18n.ts` exports
`locales` (the same `localeSetOf`), `beliefs` (`generate/emit.ts`) puts
`LOCALE_DECLARATION` among a `[locale]` directory's declarations, as if
its layout exported `locales.params`, ahead of the layout's own; the
table imports `locales` from the module (`i18n_locales`) and reads it as
`i18n_locale_params`. So every page, not-found, shell and `paths.ts`
below the directory reads it as a layout's declaration is read — the
directory's own `paths.ts` excepted, since it is asked for the value —
and `/fr/…` is a pathname the patterns below do not answer, with no
route file writing it. Without the set `[locale]` is an ordinary
parameter. `register.gen.ts` adds `boundParams: { locale }` to the
framework's `Register` then, which `src/links.ts`' `href` (the framework's,
`./links`) reads: the router's `bindParams` over `currentLocale()` from
`@k8ordo/contracts`, so a link to a `/:locale/…` pattern takes no locale.
`generate/emit.test.ts` holds the stacks and the register.

## Declaration order is load-bearing.

`not-found.tsx` is emitted last in
its branch because the router matches in declaration order; every route the
app actually declared has to out-rank the catch-all. Literal directories are
emitted before parameters, and a parameter before a rest parameter, for the
same reason — a directory tree has no
order of its own, and the alphabet would put `[slug]` before `about`.

## A `[...name]` directory is a rest parameter, and the last directory of its path.

`kind: 'rest'`, key `/:name+` — the router's one-or-more — so
it answers one segment or more below its parent and never the parent's own
URL. Not "catch-all" in the code or the docs: that word is taken by a
not-found's `/*`. The grammar refuses a directory below one (a route group
included), a second one under the same parent, a name an ancestor took, and
the files that would mean nothing there: `not-found.tsx` (nothing is below
it), and `fallback.tsx` and `paths.ts` (a build into files writes none of
it). There is no optional form: `[[...name]]` is a malformed `[name]`.
`rank` orders it after a `[name]` beside it and before a not-found, since
it also takes the one segment `[name]` takes. The handler needs nothing of
its own: the router hands the param over as its segments, each decoded, and
`Match['params']` is the type everything between the match and the route
file carries (the declarations, a guard, a shell's known params) — a
`params` reads the array with `field.list(…)`, one refused segment
refusing the pattern, and may replace it. A `redirect.ts`
target moves one with the same spelling, `:name+`, every segment as the URL
spelled it; `:name` there has no value. Mode-free here: what refuses it
under `'static'` is `@k8ordo/framework`, through `restDirOf`.
`grammar/tree.test.ts` holds the grammar, `generate/emit.integration.test.ts`
the order, and `runtime/rest.test.ts` the built handler.

## Shadowing is checked only on a grammatical tree.

`unreachableRoutes`
builds URLPatterns from directory names, and a name the grammar rejected is
not a pattern — running it on a broken tree throws instead of reporting. So
a build with grammar problems names all of those at once, and shadowing on
the next run.

## A `params` export is found by parsing, read before render.

It is a `field.object({ … })` declaration, built with `@k8ordo/field`.
`generate/write.ts` reads each page/layout and asks Vite's parser
(`parseSync`, oxc) for the module's exports — an import would evaluate
the page before anything is compiled, and a regex over the text mistook a
code sample for the export and missed a destructured one; `emit.ts`
imports a layout's beside the layout, checks each against
`ParamsDeclarationFor<pattern>` (`Checked` in `ParamsChecks`, since a page's is
a type off the module it reads), lists per page pattern the declarations
along its stack in `paramDeclarations` — a function of the page's module, which
reads the page's own off it — and types the page by them (`ParamDeclarations`).
The handler's `find` walks `routes.matchAll`, every pattern that fits, and
for each in turn reads the page (or `route.ts`) and reads the stack
through `runtime/params.ts`'s `parseParams`: outer first, each
declaration `readText` over the strings the pathname carried (never the
previous one's value), what it read laid over them, so the later one's
value stands for a param two declare. Any issue is a pattern that did not
match, and the catch-all answers under 404; a rest param is read by a
`field.list(…)`, and one refused segment refuses it. A route file exporting
anything but a `~kind: 'object'` declaration throws `params: a route
file exports <kind> as params, which takes field.object({ … }) from
'@k8ordo/field'`, and one whose param is a `password` or a `file` (a list's
item included) or carries `messages` throws `params: param "<name>"
…` — the generated table's type check (`ParamsDeclarationFor`, which refuses
the same) does not stop `vite dev`. There is nothing asynchronous to wait on and no transform: a
declaration is data.
A catch-all is never refused: the declarations of the layouts above its
not-found (`catchAllDeclarations`, apart from `paramDeclarations` because the router
types pages and links by those) are read through `parseCatchAllParams` for
the locale they accept, and the not-found renders in their context when
all accept, in none when one refuses. It and every layout receive strings.
Each pattern's declarations are read in an async context of their own
(`AsyncResource.runInAsyncScope`), and the guards, the Server Action a
`POST` carries and the render all run inside the answering pattern's
(`enter`, `AsyncLocalStorage.snapshot()`). `parseParams` hands what each
declaration read to `acceptLocale` (`@k8ordo/contracts`), which makes a
`locale` the registered set has the current locale there with
`enterWith` — so an action posted from `/ja/…` reads `ja` in its
`text()` calls — and neither a refused pattern's locale nor any other reaches the
handler's caller, which under static mode is one context for every page.

## A `paths.ts` is a parameter's values, and only a build into files asks.

The grammar finds one as the `paths` slot and takes it only in a `[param]`
directory — anywhere else is a problem, in both modes — and
`pathsFiles(tree)` lists them, outermost first, each with its directory's
pattern. Under `'static'` the generated table lists `paths`, keyed by the
file, each a late `() => import()` (`load`) with the declarations of the
layouts in the directories above the file's (`declarations` — the shells'
rule: not a layout in its own directory, nor the page beside it, since
either may read the parameter being asked for), and checks every default
export against `Paths<pattern>` in a `PathsChecks` type; under `'server'`
it is `{}` and no paths.ts is compiled in. Under either mode the table
types what each receives by its directory's pattern in `PathsDeclarations`
(those layouts' `*_params`, imported with the table in both modes), which
the register writes into the framework's `Register` as `pathsParams` for
`Paths` to read, so a paths.ts type-checks the same under both modes.
Where sibling route groups put two paths.ts under one pattern, the entry
is the union of one tuple per distinct stack (`[typeof a_params] | []`),
and `ParsedParams` distributes over it, so `Paths` is the
union of what each receives.
`entry.rsc` exports `pathValues(file, above)`, which reads the spellings
the build wrote with those declarations (`parseParams`),
answers `null` without loading the file when one refuses, and otherwise
calls its default export with what they read and hands back whatever
it returned as `values`: the static build calls it from the built bundle,
and `vite dev` from the same entry through the RSC environment's runner,
so a paths.ts runs in the pages' module graph (the application's aliases,
`server-only` modules, the instances the pages read through), and what
counts as a value, and how a refusal is named, is the framework's to say
(`suppliedFrom`).

## A route file's props are checked in the generated table.

`routes.gen.ts`
emits `lazy(products_id_page) satisfies Page<'/products/:id'>` /
`locale_layout satisfies Layout<'/:locale'>` per file, so a mistyped param
name is a type error without any route file importing a helper — the
layout's pattern is the prefix every route below it shares. What the table
holds no value of (a page's `params`, a `route.ts`, a
`fallback.tsx`, a `paths.ts`) is checked as a type, `Checked<T, U>`. `tsc` reports it in
the generated file; `vite build` does not type-check, so the build itself
still passes.

## What the handler reads of the table is one type.

`routes.gen.ts` ends
with a default export of every map the handler reads, `satisfies
RoutesModule<never, never>`, and `virtual.d.ts` declares
`virtual:k8ordo/routes`'s default export as `RoutesModule`, so a map the
emitter renames or reshapes fails `tsc` in the generated file instead of
reaching the handler. The generated side checks with `never` because each
of its functions takes its own route file's module and each guard its own
pattern's params, which the handler's `Leaf` and `GuardCall` are wider
than. Only `routes` stays a named export, for `register.gen.ts` to read
its type.

## The table reads a page when a request reaches it, and imports the frame.

`page.tsx`, `not-found.tsx`, `route.ts`, `fallback.tsx` and `paths.ts`
are `() => import()` in `routes.gen.ts` (`isLate` in `emit.ts`); a page
and a not-found stand in the table as `lazy()` over it, `pageModules`,
`routeModules` and `fallbacks` list it per pattern, and `paths` per
file. Imported with the
table, a route file is in the RSC entry's chunk, and the RSC plugin
groups client components, and attaches a server component's CSS, by the
RSC chunk a module is in — so every page loaded every page's. Read late,
each page's are its own. A `layout.tsx`, `error.tsx` and `loading.tsx`
(the frame of every page below them) and a `guard.ts` and `redirect.ts`
(answered before anything renders) are imported. The handler renders the
module it read — the page through `watchPage`, a not-found in its stack's
leaf (`withNotFound`), a shell's fallback.tsx — and never leaves the
`lazy()` to the render, so a module that throws as it is read fails the
request: a `500` under a server, and under static mode, where the handler
logs what throws whole (its stack names the file) and answers it with
`renderFailed`, a build that stops naming the URL
(`runtime/page-throws.test.ts`). Top-level `await import()` in the table
would spare the handler all this and deadlock: a page's chunk imports the
RSC entry's chunk, which would be waiting for the page. `chunks.page.test.ts`
holds that each page's HTML and payload load only its own client
components and CSS, and that the Server Components' stylesheets stay
before the client components' across a navigation.
