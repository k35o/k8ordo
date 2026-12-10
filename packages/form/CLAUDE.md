# Agent guide — packages/form

`@k8ordo/form` owns what is particular to a form, given `@k8ordo/field` declarations: the control and constraint attributes each declaration derives, the words for each refusal, how a `FormData` is laid out before it is read, the browser-side wiring, and the round trip through a Server Action. Its API and behaviour are documented in [`docs/`](docs/GUIDE.md), shipped in the package; this file holds what the code cannot say. The family's shared rules are in the root [`CLAUDE.md`](../../CLAUDE.md).

It does not own the kinds of value and how a value is read (`@k8ordo/field`), the values as they are typed (the DOM), the look of a field (`@k8ordo/ui`), saving and redirecting (the Server Action, the framework), the current locale (`@k8ordo/i18n`, an optional peer imported as a type only), or the URL of a GET filter (`@k8ordo/state`).

## Commands

```bash
pnpm test        # unit (node) + browser (chromium, firefox, webkit)
pnpm typecheck   # the only run that enforces paths.test.ts and every @ts-expect-error
pnpm build
pnpm check       # check:write to auto-fix
```

## Why it is built this way

- **Values live in the DOM; React holds only what the DOM cannot say**: client messages, edited names, row keys, one dirty flag, the baseline row counts and the fields being checked. That is the test for any new feature: a `watch()` that re-renders per keystroke fails it.
- **`prepareForm` returns plain data**, so it crosses the RSC boundary as props, and function messages are called on the server as it derives.
- **One place picks the words.** `messageFor` serves `prepareForm` and `parseForm`, so the server's words for a field are the browser's.
- **The checks live in `@k8ordo/field`'s `read`; `parseForm` only lays the data out.** A check added here would refuse what the browser let through. `inputOf` and `flagsOf` must agree with `read`, so a new option or kind in field changes both.
- **One rule evaluator on both sides** (`breachOf`). Rules are data and cross with the fields, so there is no second implementation to drift.
- **A shape no control can submit throws by name** (a list in a row, a list of lists, a key with `.`, `[` or `]`, a boolean defaulting to true); it would otherwise lose input silently.
- **A missing name throws instead of reading as the default**, since a forgotten spread would otherwise save the default without a word. Controls that submit nothing when left alone are exempt.
- **Rows are capped at 1000 or the list's `max`**, since anyone can post `items[99999999]`. Holes are not compacted, which would shift later rows' errors.
- **`noValidate` is set from the ref, never rendered**, so without JavaScript the browser's checks stay on. `reportValidity()` covers a failing control the hook has no words for.
- **Focus moves to the first failure in document order**, the only way a screen-reader user learns where the submit failed; `state.errors` order is declaration order, not page order. Error elements are found by id, because alert components pass attributes through but not refs.
- **A result is identified by content plus `token`**, since callers write `useForm(prepared, { state: {} })` and two identical failures must read as two. Client notes are replaced during the render that brings the result.
- **Row keys are kept while the count is unchanged**, so a failed submit does not remount rows and lose focus.
- **The select echo goes into `option.defaultSelected`** in a layout effect: React applies a select's `defaultValue` only at mount, and its post-action reset then follows the written defaults.
- **Starting values are spelled with the default stripped**, because `write` gives nothing for a value equal to the default but a control must still show it. When they change, the form resets, so unsent typing the URL no longer holds is dropped.
- **Reset re-reads dirtiness a task later**, because the `reset` event fires before the browser restores the controls.
- **`HiddenValue` is a component** that dispatches `input`, since React updates a controlled value without a DOM event; its baseline is kept in `data-initial`.
- **Rule messages are tracked as owned**, so a clean rule pass never erases an async check's answer in the same validity slot. A check's answer reaches the hook through `evaluate`, never a synthetic `focusout`.
- **`reportError` is called inside the async function, not `.catch(reportError)`**: WebKit reports `Script error.` when neither the stack nor the error has a script location.
- **A checkbox group's count becomes rules, not attributes**: on a box, `required` means that box.
- **Dictionaries live on `globalThis`**, because RSC and SSR are two module graphs in one process.

## Tests

- `@k8ordo/field`, `@k8ordo/i18n`, `@k8ordo/state` and `@k8ordo/contracts` resolve to their `dist/`; build them first on a fresh checkout.
- The type tests run only under `pnpm typecheck`. `src/test-locales.d.ts` registers `ja`, `en` and `fr` for the whole compilation.
- Tests that register words or locales reset with `resetLocales()` and `resetMessages()` in `afterEach`.
- A test that expects `reportValidity()` calls `preventDefault()` on `invalid`: Firefox's bubble outlives the field and steals later tests' input. The async-check tests sit last, since their answers land outside `act()`. The group-count submit test calls `form.requestSubmit()`, because the blur message moves the button.
- Test names state a guarantee, in English. Comments and commits are Japanese, except `docs/` and this file.
