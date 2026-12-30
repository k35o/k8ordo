# The environment and the locale set

## The environment is read against `src/env.ts`, once, where its values are known.

`src/env.ts` exports `server` and `client`,
`field.object({ … })` declarations (`@k8ordo/field`) told apart
by Vite's `envPrefix`. `runtime/env-schema.ts`'s `readEnv` refuses an
export that is not one (`src/env.ts: it exports client, which is not
a declaration — …`), then, before reading anything, every declared name of
the other side, every `list` or `object` field (a variable holds one
string), every `password` or `file` (a form's controls) and every field
with `messages` (a refusal is worded for the log, in English), together
under `src/env.ts: the <side> declaration
declares what it cannot read:`. Then it reads the declaration with
`readText` over a Proxy that hides the other side's names (Object's own
members aside) and never lists the environment — Deno refuses a listing
without full `--allow-env`; `readText` touches only the declared keys. Unset
(and, but for text, empty) is absent: `default`, else refused by
`required`, else the kind's empty value (`undefined` for most). Each
issue is worded by `@k8ordo/field`'s `explain`, which never holds the
value (`  DATABASE_URL: is missing`), under `src/env.ts: the environment does
not satisfy the <side> declaration:`. A declaration only
produces strings, finite numbers, booleans and `undefined`, so there is
no check for an asynchronous reader, a non-object output, a message
quoting the value, or a client value JSON cannot write. The public
side is Vite's: the `config` hook (`plugin/env.ts`'s `publicEnv`)
imports `src/env.ts` with Vite's `runnerImport` when it exports `client`,
reads `loadEnv(mode, envDir, envPrefix)` through that declaration, and
returns `define['import.meta.env.NAME']` for each name it declares (one
read as `undefined` is defined as `undefined`) — Vite merges an
application's define over its own env in dev and in a build, so the
value replaces the string everywhere. The refusal is kept, not thrown (`clientProblem`):
`buildStart` throws it in a build, `vite dev` logs it and answers every
request with it, and `k8ordo generate`, which resolves the config and
builds nothing, never says it. The server side is read in the RSC graph,
as the handler loads: `entry.rsc.tsx` imports `envProblem` from
`virtual:k8ordo/env` first among its imports, whose module imports
`settleEnv` from `runtime/env-store.ts` by the runtime directory's path
(the module `@k8ordo/framework/env`, `runtime/env.ts`, reads from) and
`server` from `src/env.ts`, and settles them — so a module the table
imports may read `env` at its top level. Its source is `process.env` in
a server build; under `vite dev` and a static build, which run the
handler in this process, it is `loadEnv(mode, envDir, '')` handed over
through `envSourcesSlot` (`@k8ordo/contracts`) on `globalThis`, keyed
by root (`publishEnvSource` in `configResolved`), never written into
code, and `process.env` where that is absent (a static build's handler
imported by a test). Outside `vite dev` a problem throws as the handler
loads — a static build stops, `node dist/server.js` exits — and under it
`settleEnv` hands the problem back and `respond` answers every request
with a `500` saying it. `env` is a Proxy over what `settleEnv` kept: it
throws before the handler read the environment, with no `server`
declaration (`env: it holds nothing, since src/env.ts exports no server declaration
— …`), and under `vite dev` while a problem stands, and refuses writes.
`resolveId` refuses `@k8ordo/framework/env` in every environment but
`rsc` — the browser's, and the SSR render of client components, which
runs where the handler never read it — at once under `vite dev` and by
name in one error at the engine's `buildApp` (`post`, ahead of the
modes' own). The generator types both sides (`envModuleOf` reads the
exports by syntax): `register.gen.ts` augments `@k8ordo/framework/env`'s
`Register` with `env: Produced<typeof server>` (`Produced` reads the
declaration's `'~types'`, so an export that is not `field.object` is a
type error there, as is a field that is not a `Variable`: a kind one
string spells, but `password`, and without the `messages` mark), and Vite's global `ImportMetaEnv` with what `client`
reads and `ViteTypeOptions` with `strictImportMetaEnv`, whenever either
is exported; a `src/env.ts` exporting neither is warned about (`… export
the declarations as server and client`). `vite dev` restarts on any change to
`src/env.ts`, as Vite does on a `.env` file, since the defines are
config. `runtime/env-schema.test.ts` and `runtime/env.test.ts` hold the
reading, `plugin/env.test.ts` the defines, and `runtime/env-handler.test.ts`
builds `fixtures/env/` in both modes and serves it under `vite dev`.

## Every environment loads `src/i18n.ts` before the application.

A
locale set registers itself as it is evaluated, and `@k8ordo/i18n`'s
`text()` needs one registered where it is called
(`packages/i18n/CLAUDE.md`), so all three entries — `entry.browser.tsx`,
`entry.rsc.tsx` and `entry.ssr.tsx` — import `virtual:k8ordo/locales`:
the file when the root has one, an empty module when not. In the RSC
entry it sits above `virtual:k8ordo/routes`, whose layouts are static
imports and would otherwise run first. The RSC and SSR environments are
separate module graphs, so each evaluates the file; both register on the
same `globalThis`. A route file that never imports the set still finds it,
on either side.
