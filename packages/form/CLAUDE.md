# Agent guide — packages/form

`@k8ordo/form` — one definition, `defineForm({ fields, rules })` with its
fields built by `@k8ordo/field`'s `field`, drives the HTML constraint
attributes, the words for each refusal, and the server's reading of a
submission. The shared discipline
(React 19 / RSC assumed, Baseline newly available only, no polyfills) and how
a new package joins are in the repository root's [`CLAUDE.md`](../../CLAUDE.md).

User-facing documentation is in [`docs/GUIDE.md`](docs/GUIDE.md), shipped inside
the npm package.

## Commands

```bash
pnpm test          # unit tests (derive, parse, rules, paths, a state's url declaration as a form) and useForm in Chromium, Firefox and WebKit (Playwright)
pnpm build         # vp pack
pnpm typecheck
pnpm check         # check:write to auto-fix
```

## The one invariant

**Values live in the DOM. React state holds only what the DOM cannot express.**

Today that is exactly six things: which message to show for a field the
browser has judged invalid, which server errors are still current (the
`edited` set), the identity of each repeated row, one dirty flag read back
from the DOM, the row counts the server state rendered with (adding or
removing a row is measured against them), and which fields wait for a
`check`'s answer (the set `isChecking` reads). Anything that would mirror a
field's value into React state breaks the package.

This is also the test for a new feature. `isDirty` is fine because
`el.value !== el.defaultValue` reads the DOM and yields one boolean. Input
masking is fine because it rewrites `el.value` in place. A `watch()` that
re-renders on every keystroke is not.

## Layout

```
src/
  declared.ts         a definition's fields → controls and rows by name, and the shapes refused
  derive/
    input.ts          a declaration → input attributes, and the flags it can be refused for
    messages.ts       the words per flag: the field's own messages, else the locale's
    prepare-form.ts   prepareForm(): the server-side entry
  parse/
    parse-form.ts     FormData → structure → @k8ordo/field's read → typed errors
    paths.ts          `items[1].name` ↔ nested value / issue path
  rules/
    rules.ts          sameAs / requiredWhen, a group's derived count, and the one evaluator
    define-form.ts    defineForm(): fields plus rules typed against their paths
  i18n/
    en.ts, ja.ts      the built-in words, one function per flag
    current.ts        the current locale's words, registerMessages and resetMessages
    messages.ts       Messages: the dictionary type
    index.ts          the @k8ordo/form/i18n entry
  use-form.ts         useForm(): the client hook, and the form.fields tree it hands out
  views.ts            FieldView, the tree types and UseFormReturn: what useForm hands out, typed from the declaration
  hidden-value.tsx    HiddenValue: a value from a component with no input
  paths.ts            FieldInputsOf / ArrayInputsOf: paths and input types from the declaration's type
  types.ts            the serializable shapes that cross to the client
  index.ts            client entry: the hooks, defineForm and the rules
  server.ts           server entry: prepareForm and parseForm
  testing.ts          ./testing: resetMessages, so a test never empties a slot by its name
```

## Declarations come from `@k8ordo/field`

The kinds of value, their builders and their reading are written once, in
`@k8ordo/field`, which `@k8ordo/state` and `@k8ordo/framework` read too. This
package owns only what is particular to a form: the control a kind derives,
the words a visitor is shown, and the layout of a FormData.

- **A required peer, never bundled, and never re-exported.** The application
  imports `field` and the declaration types from `@k8ordo/field`; this
  package exports neither, so there is one way to write a declaration.
  `@k8ordo/contracts` stays private and bundled (`deps.alwaysBundle`).
- **A declaration is data, not identity.** A GET form's fields are a state's
  url declaration (`defineForm({ fields: listState.url })`), its `messages`
  included. Read a declaration by its `~kind`, never by `instanceof` or a
  reference.
- **What a form refuses of the vocabulary.** Everything `field` builds is
  a form's, but a `boolean` that defaults to `true`: an unchecked box submits
  nothing, which reads as the default. `FormFieldsDeclaration` refuses it by
  type (the `default: true` mark `@k8ordo/field` keeps on the builder's
  return type, through objects and lists), and `declaredOf` by name.
- **The checks live in `read`.** `parseForm` only lays the FormData out —
  names into nested objects and rows, a checkbox group's entries into an
  array, a missing name into a throw — and hands the result to `read` as one
  `field.object(definition.fields)`. `read` checks each value the way the
  browser's constraint validation checks the control `inputOf` derives, and
  names a refusal by its `ValidityState` flag. Do not add a check here: one
  the browser does not run on the derived control refuses what the client let
  through.
- **`derive/input.ts` has to agree with `read`.** `inputOf` is the attributes
  per kind and `flagsOf` the flags a kind can be refused for, which decide
  the words that cross to the client. A new option or kind in
  `@k8ordo/field` changes both.
- **A shape no control can submit is a throw, not a skip.** `declaredOf`
  refuses a list inside a row, a list of lists, and a key with `.`, `[` or
  `]`, by the field's name. Such a field would parse to silently discarded
  input, which is the one failure mode this package exists to rule out.
- **The locale comes through `@k8ordo/contracts`.** `currentLocale()` is
  `@k8ordo/i18n`'s current locale, read without importing `@k8ordo/i18n`, so
  it is not a peer. Registered dictionaries live in `formMessagesSlot` on
  `globalThis`, because RSC and SSR are two module graphs in one process.

## Conventions

- `type`, not `interface`; no `@ts-ignore`; no skipped tests.
- A verdict that lands outside an event — a `check`'s answer — reaches
  the hook through `evaluate`, as `revalidate(control)` does, never a dispatched event: a
  synthetic `focusout` re-enters the control's own `onBlur` and tells every
  blur listener of a blur that never happened.
- A throw or a `console.warn` starts with the API it comes from
  (`defineForm: …`, `prepareForm: …`, `parseForm: …`, `useForm: …`);
  `declaredOf` and the words are shared by `defineForm`, `prepareForm` and
  `parseForm`, so each takes the caller's name.
- Comments explain why the straightforward version was not used — not what the
  code does.
- Tests state a guarantee in their name ("refuses a shape no control can
  submit, naming the field"), not the function they call.
- Anything shipped in `docs/` is English; comments and commits are Japanese.
