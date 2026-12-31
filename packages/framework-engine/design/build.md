# The build

## The host is named once.

`FRAMEWORK` (`src/host.ts`) is the package
the application installed — the only name resolvable from the project root
once the engine is bundled — so the generated files' banner and
`.gitignore`, the optimizer's `include` entries, and any message that tells
a person what to install say `@k8ordo/framework`, never this package.
`EngineHost.mode` (`'static' | 'server'`) is what differs between the two
modes, and reaches the runtime as `import.meta.env.K8ORDO_MODE`.
`EngineOptions.headers` reaches it the same way, as
`import.meta.env.K8ORDO_HEADERS`: the handler's entry exports it as
`headers`, for whatever serves the build's files, and under `'server'`
adds each to an answer that has no header of that name (`withDeclared`).

## React's plugin comes with the engine, and only `reactCompiler` reaches it.

`engine()` returns `@vitejs/plugin-react` beside the RSC plugin, so
an application never adds one and Fast Refresh is wired either way.
`EngineOptions.reactCompiler` turns on the plugin's `compiler` (React
Compiler in Rust, `oxc-transform-react`), and none of the plugin's own
options pass through: they are `@experimental`, typed `any` unless
`oxc-transform-react` is installed, and would bring Vite's types into the
`./server` declarations, which share `EngineOptions`'s chunk (`host.ts`).
The plugin compiles only the environments whose consumer is the client,
so Server Components and the HTML render of client components stay as
written; `@k8ordo/framework`'s `refusals.test.ts` reads that from a
build's source maps. `oxc-transform-react` is `@k8ordo/framework`'s
optional peer, not this package's.

## An `.mdx` module gets the RSC plugin's CSS wrapper too.

The RSC
plugin wraps the exported components of a module that imports CSS so the
page links it, and only for a file named `.js`, `.jsx`, `.ts` or `.tsx`;
the test is in the plugin, with no option to widen it. An `.mdx` an
application's plugin compiled is passed over, and its CSS reached a page
only where every import of it carried `?vite-rsc-css-export=default`.
`plugin/mdx-css.ts` runs the plugin's own `transformRscCssExport`
(`@vitejs/plugin-rsc/plugin`) on a compiled `.md`/`.mdx` that imports CSS
statically, under the plugin's own rule for which exports to wrap, and
leaves an id carrying the query to the plugin. It sits before `rsc()` in
the array: the wrapper calls `import.meta.viteRsc.loadCss()`, which a
later transform of the plugin replaces. `runtime/mdx-css.test.ts` builds
`fixtures/mdx-css/` with a stand-in compiler emitting what an MDX compiler
does (a default `function MDXContent`, the file's imports kept).

## An application is built for the browsers that ship what Baseline has newly available, unless it names its own.

Vite's default is the widely
available set it fixed at a release (Chrome 111, Safari 16.4), for which
Lightning CSS rewrites `light-dark()` into variables resolved where a
token is declared — a `data-color-scheme` below the root no longer
changes what it holds — and `:dir(rtl)` into `:lang()` selectors, which
no longer follow `dir`. `newlyAvailableTargets` (`@k8ordo/contracts`, which
`@k8ordo/ui/css-target` reads too) asks
`baseline-browser-mapping` for the versions as browserslist's `baseline
newly available` does (widely available 30 months from now), and the
plugin sets them only where the
application set nothing, since a `config` hook's return overrides what
the application wrote: the top-level `build.cssTarget` (when neither
`build.target` nor `build.cssTarget` is set), `css.lightningcss.targets`,
and the client environment's `build.target`. The CSS target is top-level
because the RSC plugin sets `builder.sharedConfigBuild`, under which every
environment's CSS is minified with the top-level config;
`css.lightningcss.targets` is the other pass, the transform, when
`css.transformer` is `'lightningcss'`. `rsc` and `ssr` keep Vite's own
target: a server reads that code, and the browsers' versions would leave
syntax it cannot parse. `core.test.ts` resolves configs that set each of
them; `plugin/css-targets.test.ts` builds `fixtures/css-targets/` under
`transformer: 'lightningcss'` and reads `light-dark()` and `:dir()` back
as written.

## The client build puts what every page loads in two chunks.

The
client environment's `codeSplitting` has two groups: `index`, what the
entry loads statically (Rolldown's `$initial` tag, priority 2), which keeps
the entry chunk's name; and `frame`, the RSC plugin's client-reference
group modules of the RSC entry's own chunk (priority 1) — the client
components of every layout, error and loading file, which the table
imports, and the framework's boundaries. Every page loads both, so a
module either shares with a page is put there rather than split into a
file every page then loads as well (Rolldown splits a module reached from
two different sets of entries into a chunk of its own). The frame group
names only the group modules and lets Rolldown add what they import as it
does once the tree is shaken: a closure walked over `importedIds` goes
through a module that only lists exports and pulls in what pages alone
use. Which group modules are the frame's is read in the client build's
`buildEnd` (`frameGroupsOf`), off the RSC plugin's manager (experimental,
as `server-actions.ts` says): the RSC bundle's entry chunk's module ids,
and each reference's `groupChunkId`, which the client build sets as it
loads the reference groups, before it splits anything. Vite merges an
application's `codeSplitting` with this one, so an application's group
wins only with a priority above 2, its `manualChunks` is ignored, and
`false` is overridden — `references/framework.md` says so.
`runtime/chunks.page.test.ts` holds that a module the frame shares with a page
lands in the frame's file, and that a page's part of a module listing
exports for both stays in the page's file; `examples/static-basic`'s
`build.test.ts` that the entry imports no file of its own; and
`runtime/ssr-deps.page.test.ts` splits React off at priority 3.

## The browser entry has no top-level await.

A chunk of client components
imports what it shares with the entry from the entry's chunk, and so waits
for the entry to finish evaluating; an entry awaiting those components in
its evaluation would never finish. `entry.browser.tsx` does its waiting in
`start()`, called and not awaited.

## The `rsc` and `ssr` entries are `.js` ES modules in either mode.

They
are pinned to `[name].js`, and `buildApp` writes `package.json`
(`type: module`) in the directory the two outputs share, refusing one
that holds the application, for the names the framework imports them by
whatever the application's `type`; why, and what tests it, is in
`packages/framework/CLAUDE.md`.

## Everything inside is in the table's terms; Vite's `base` is at the edges.

The handler takes the base off the request (`withoutBase` from
`@k8ordo/contracts`; a URL outside it is a plain `404`) before anything else reads
the pathname, so payload paths, redirects, the match and `pathname` never
see it; a `redirect.ts` target gets it back in front (`locationOf`), while
`redirect(to)` from a guard, a route.ts or a Server Action is a URL and is
sent as given. The client
claims only same-origin URLs under the base, and `renderedHere`
(`runtime/mount.tsx`) compares the payload's `pathname` with `location`
minus the base. `entry.rsc` exports
`base` (`import.meta.env.BASE_URL` as built) for `serve`, and the plugin
refuses a base that is not a path from the root (`'./'`, another origin),
under which no URL says which page it is.

## The fonts are cut as their stylesheet is resolved.

`src/fonts.ts` is loaded in Node (`runnerImport`), and `fonts()` cuts
its fonts when `virtual:k8ordo/fonts.css` is resolved, not in
`buildStart`: every plugin's `buildStart` is over by then, so a file one
of them writes is read for its characters. The stylesheet and the files
are real files in `.k8ordo/fonts/`, replaced by a rename, because `vite
dev` and a Storybook may cut the same fonts at once; a `.key` beside
each says what it was cut from. `?no-inline` keeps a small file out of
the CSS, where a preload of it would be a second copy. A cut goes
through `subset-font` twice: narrowing a weight axis rewrites the
average character width, by which Safari and Firefox size an input with
no width, so it is put back between the two. The second pass, which
compresses the file, runs in a worker of its own: it takes seconds for a
cut of kanji, and WebAssembly holds the thread that calls it, so on the
build's own thread the cuts would wait for each other and every other
plugin for them. A character is in the last cut that names it and in no
other: a browser looks through overlapping `@font-face` rules from the
last, so a copy in an earlier file is weight nothing reads. The RSC
entry renders the stylesheet and the preloads beside every tree, not in
the root layout, so an application's `<html>` is its own.

## An image is asked for where it is imported.

`?img` gives the attributes of an `<img>`, not a component: an
application's own component decides `sizes`, `loading` and what is
around it. The files are made in Node as the module is loaded, never per
request, so both modes and every host serve them as assets. The three
environments load the same module, so one image is made once per plugin
(`making`), and once per content under `.k8ordo/images/`. The list kept
there names no file outside it: the same content can move, or be in two
places, and each import is served from its own. An AVIF is
served as it is, so it is encoded at the narrower widths alone. Its type
is `images.gen.d.ts`, the one generated `.d.ts`: a wildcard module is
declared only from a script.

## The service worker is a build of its own, the same under `vite dev`.

The browser tells a new version by comparing the one file at an unchanging
URL, so a chunk shared with the pages would hide a change, and a hashed
name would register a second worker. A module graph served unbundled, as
dev serves the pages, is compared by its entry alone. The build takes the
application's aliases and defines but not its plugins, which hold
`framework()` itself. It is written in a `post` `buildApp`, after the
client build has emptied its directory and before the framework compresses
the files or copies them for Vercel. The registration calls
`createScriptURL` on its policy: taken off it, the method throws. Nothing
lists the build's files for it, since no application asked for one.

## The RSC plugin's own warning is dropped.

It imports every
`'use server'` module dynamically (`virtual:vite-rsc/server-references`),
so a Server Component importing an action warns
`INEFFECTIVE_DYNAMIC_IMPORT` on every build. The rsc environment's `onLog`
drops that warning when the plugin's module is the only dynamic importer.
The table's own `import()` of a route file that something else imports
statically warns the same way, and that one is kept: the file is back in
every page.
