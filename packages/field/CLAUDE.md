# Agent guide — packages/field

`@k8ordo/field` owns the vocabulary a value is declared in: its kind, its constraints, its default, whether it is required, and the words a form shows for a refusal. Its API and behaviour are documented in [`docs/`](docs/GUIDE.md), shipped in the package; this file holds what the code cannot say. The family's shared rules are in the root [`CLAUDE.md`](../../CLAUDE.md).

It is neither a concern package nor the foundation; it sits below both, and imports nothing. It does not own where a value lives (`@k8ordo/state`, `@k8ordo/form`, `@k8ordo/framework`), what a place refuses (each consumer, by type and by name), showing a refusal to a visitor (`@k8ordo/form`), checks across fields (`@k8ordo/form`'s rules) or asynchronous checks (the application).

## Commands

```bash
pnpm test        # node only
pnpm typecheck   # checks the expectTypeOf and @ts-expect-error assertions, which pnpm test does not
pnpm build
pnpm check       # check:write to auto-fix
```

## Why it is built this way

- **A declaration is frozen plain data made by a builder.** It carries `~kind`, and a phantom `~types` for the value type, as Standard Schema's `types` does. Being data, a declaration handed to one package is read by another (a form reads a state's url declaration), and nothing compares identities, so two copies of the package in one bundle still agree. The unusual `~kind` keeps a hand-written `{ type: … }` out by type; a hand-written `{ '~kind': … }` still type-checks, which is why the docs say never to write one.
- **One builder holds every kind and option; each consumer refuses what its place cannot hold.** The return types keep `required: true`, `messages` and a boolean's `default: true` as marks, only when they are literals, so state can ask for `required?: never` and form for `default?: false`. An entry point per consumer would export the same builder under different types.
- **The marks are spelled inline (`Omit`, object literals), not through unexported aliases**, so a consumer's emitted `.d.ts` names only exported types.
- **Every builder has `const` type parameters**, so enum values and defaults are literals without `as const`.
- **The type refuses what it can; `define` refuses the rest by name.** The default is checked by reading it through the declaration itself, so the default and the reader can never disagree.
- **`read` and `readText` never throw; they return `{ value, issues }`.** One reader serves a salvaging place (state takes `value`) and a refusing place (form, params and env look at `issues`). An object is read only by property access on its declared keys, so the framework's env `Proxy` is read without being listed.
- **Where a value comes from decides how it is read; the declaration stays one.** `read` takes a JSON value by type, since `'2'` passing as a number would surprise an API's or a tool's caller; `readText` spells a place's strings into the kind first. Both run one `readAt` with the source passed down, so the checks and the flags cannot drift. Two functions rather than an option, because every caller knows its source and a flag would be a second spelling at each call site.
- **`null` is absent to `read`.** A model writes an omitted prop as `null`, and JSON has no `undefined`. A `nullable` is checked before absence, so `null` is a value there without changing this. An `optional` refuses it: absence is what it is for, and it is spelled one way. In a list, though, a `null` item is refused at its index: an array of JSON has no empty control to skip.
- **`nullable` is a kind that wraps, not an option.** An option would sit beside `required` and `default` on every kind and need a meaning with each. As a wrapper it holds any kind, objects and lists too, and is the one that says what an absent value is, so the declaration inside may carry neither (refused by type, through the `default` mark). Inside, `''` is a value like any other: text is exempt from its constraints only because `''` is how a place spells "nothing entered", and a wrapped one has another way to say that.
- **`optional` wraps `nullable`, never the reverse.** Both orders would read alike to a caller, so only the one whose parts all mean something is allowed: a `nullable` refuses the absence an `optional` inside it would be for. A list takes no optional item for the same reason.
- **`present` says a value has to be there, and `required` that it has to be filled in.** `required` is the attribute's: a control left empty submits `''`, so it refuses that too. A third wrapper rather than an option, because what an absent value is belongs to the wrapper: the three are refused inside each other, and none leaves two spellings of one meaning. It wraps only the kinds whose absent value reads as an empty one; for the others `required: true` already says it.
- **A `record` is a list with keys**, read by the same loop: what is refused is left out, and `min` is how one that has to hold something is asked for. Its empty value is `{}`, so it needs no `required`, as a list does not. It takes no `default` and no `messages` until a place that would use them takes a record.
- **What a record reads is built with `Object.fromEntries`**, which defines each key. An assignment would hand a `__proto__` key to the prototype.
- **A `union` is told apart by a key, and names it once.** The variants are a record by the key's value, not a list of objects that each declare the key: two of one name, one without the key and one whose key is not a literal cannot be written. A union without a key is not offered, since a value that fits no variant could not be told what is wrong with it.
- **The key of a union is read as a required `enum` of the variants' names** (`tagOf`), so a missing and an unknown one have the flags, the words and the JSON Schema an `enum` already has, and the variant is looked up only by a name it owns.
- **An `unknown` takes `null` as a value**, unlike every kind that is not wrapped: `null` stands for an absence only where the declaration says what a value looks like. So no wrapper has anything to add to it, and each refuses it. `required` is how an absent one is refused.
- **A wrapper's issue names the declaration inside.** `explain` and a form's words are about a kind, and no reader of an issue then has to know wrappers.
- **The `default` mark says that there is one, never which.** Written with the type parameter, the mark was a place TypeScript inferred `Default` from the type an `object` or a `list` asks for, and a declaration without a default lost the `undefined` in its value.
- **No place that holds strings takes a wrapper, and no state does.** `readText` still reads one, since it never throws, but no string is `null`, and what a URL or an empty control says is absence. An environment variable could tell `''` from unset; it takes no `present` until an application needs the two told apart. State reads an absent value as its default and must have one. Both refuse by type and name, so either can start taking them without breaking a declaration.
- **The flags are `ValidityState`'s names**, plus `tooFew` and `tooMany`, so a form shows one message for a refusal on either side.
- **The checks copy the browser's:** HTML's floating-point spelling instead of `Number()`, which accepts `'0x10'` and `' 1 '`; HTML's e-mail definition; `URL.canParse`; `pattern` as `^(?:…)$` with the `v` flag; lengths in UTF-16 code units; `step` from `min`.
- **An unsafe integer is `rangeOverflow` or `rangeUnderflow`, not a flag of its own.** The flags are the browser's, and an integer without a bound has one all the same: the last number that is not shared with a neighbour. `stepMismatch` says "not a whole number", which `2 ** 53` is. The implied bound is computed where it is read (`boundsOf`), not written into the declaration: a `min` there would move where `step` counts from and put attributes on every number input.
- **Numbers are values of `enum`, not a kind of their own.** A place that holds strings can spell them, so a form, a URL and a param take one with nothing added. An enum is of one type because `1` and `'1'` are the same string there. A number is matched by the string `String` writes, as an option's `value` is, not by what a number input would spell.
- **To `readText`, `''` is absence for every kind but text**, because a form submits an empty control as `''`. An empty `File` is absence, because that is what an empty file input submits. To `read`, `''` is a value.
- **Dates and times stay strings.** There are no transforms: a value is what the input types submit and what JSON keeps.
- **`write` returns `null` rather than throwing**, so the caller names its own API in the error.
- **`write` leaves out the kind's empty value, never the default.** The empty value is the one `fallbackOf` gives without a default, so a place without one reads back what was written. Leaving the default out is a place's rule — state's URL and fragment do it — and a form's starting values must still show a value equal to the default.
- **`explain` leaves the value out**, since an environment variable may be a secret.
- **Standard Schema is an entry of its own, `./standard`, and a function that wraps.** A declaration that carried `~standard` would hold functions, and could no longer cross the server–client boundary as data. The entry reads the main one's modules, never the reverse, so an application that hands a declaration to no other library ships none of it.
- **The JSON Schema leans one way on each side.** `input` tells a caller what to send, so it should take nothing `validate` refuses; `output` is checked against what `validate` returned (the MCP client refuses a tool's result that fails it), so it must refuse nothing `validate` returned. Where a keyword is not exact, that decides whether it is written: `format: 'email'` and `'uri'` refuse values `read` takes, so the input alone has them.
- **A constraint without a keyword goes in `description`**, not dropped and not thrown on: the reader of a tool's schema is a model, which reads it. A kind without one (`file`) throws. The declaration's own `description` goes ahead of it, and is joined in one place (`schemaOf`), around whatever the kind wrote: an `anyOf` keeps its constraint on the branch it holds for.
- **A declaration's `description` is a string, never a function as a word of `messages` may be.** It is for the reader of a JSON Schema, not for the visitor, so it follows no locale, and no member shows it on a page.
- **`null` is left out of the input's type and schema** although `validate` takes it: it is a spelling of absence, and offering it would read as a value.
- **`required` in the JSON Schema is read off `read(child, undefined)`**, so it cannot drift from the reader.
- **The targets are the two that are asked for:** the MCP SDK calls `input` and `output` with `draft-2020-12`, the AI SDK `input` with `draft-07`. Each call builds a new object, because the AI SDK writes `additionalProperties` into the one it gets.
- **The types of the standard are written here, not imported from `@standard-schema/spec`**, which the standard allows. The emitted `.d.ts` would otherwise make that package a dependency.
- **It imports nothing.** Every member declares with it, so any dependency would be a cycle. `pnpm check:principles` refuses an `@k8ordo/*` import here.
- **It is not `@k8ordo/contracts`.** Contracts are promises between combined packages and are bundled; field is a published required peer, because an application imports `field` itself.
- **A compiled pattern is cached per declaration in a `WeakMap`**, which is safe because declarations are frozen.

## Tests

- Type-level guarantees are checked by `pnpm typecheck` and `pnpm check`, not `pnpm test`: `vite.config.ts` has no `test.typecheck`, so a broken type assertion passes `vp test`.
- Consumers resolve this package through `exports`, which means `dist/`. After changing `src/`, run `pnpm build` here before the tests of state, form, framework and the rest, or they read the old build.
- A behaviour change here ripples into state's, form's and the framework's error texts and salvage rules; their tests are the integration check.
- `standard.test.ts` runs each kind's JSON Schema with a small evaluator of the keywords the entry writes, against `validate`, and lists the values the two disagree on (`wider`, `narrower`). A keyword the evaluator does not know throws: teach it there when the entry writes a new one.
- Test names state a guarantee, in English. Comments and commits are Japanese, except `docs/` and this file.
