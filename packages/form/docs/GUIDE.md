# @k8ordo/form

A form's fields are declared once, and the HTML constraint attributes, the
words for each refusal, and the server's reading of a submission all come from
that declaration. The DOM holds the values; React state holds only what the
DOM cannot express.

Like every k8ordo package it assumes React 19 and Server Components, uses only
what has reached Baseline newly available, and ships no polyfills or legacy
fallbacks.

## What it does not own

- **The kinds of value.** `@k8ordo/field` declares them and reads them. This
  package derives a control and words from a declaration, and lays a
  FormData out for `read`.
- **The values as the person types.** The DOM holds them: there is no store,
  no `watch()` and no controlled input. A value another component has to
  follow as it changes is that component's state, or a `@k8ordo/state`
  definition's.
- **The look of a field.** `prepareForm` derives attributes and words, and
  something else draws them: `@k8ordo/ui`'s fields take them as they are
  ([Working with @k8ordo/ui](#working-with-k8ordoui)), and so does plain
  markup.
- **Sending and what comes after.** A `<form action>` submits — a Server
  Action, or a GET to the page. This package neither fetches nor
  serializes, and saving, redirecting or telling the person it worked is the
  action's ([Telling the person it worked](#telling-the-person-it-worked)).
- **The locale.** Which locale is current is `@k8ordo/i18n`'s; a form only
  owns its words in it ([Words](#words)).

## The shape of it

```
server    prepareForm(talkForm)  →  { fields: { title: { input, messages, secret }, … },
                                     arrays, rules }   plain data
            ↓ props
client    useForm(prepared, { state })  →  form.fields: attributes to spread, message to show
            ↓ submit
server    parseForm(talkForm, formData)  →  typed data, or per-field errors
```

`talkForm` is one `defineForm({ fields, rules })`, and both server calls take
only that definition. `prepareForm` runs on the server, in the render of the
Server Component that hands its result to the form. Its result is JSON, so it
crosses the RSC boundary as props. The words are read when it runs — the
built-in ones in the current locale ([Words](#words)), and a field's or a
rule's [function message](#a-message-that-follows-the-request) — so a call in
the render words them for the request being answered. Do not hoist it to
module scope: that runs once, before any request, and every visitor would get
the words of whichever locale was current then. Deriving is a walk over the
declaration, cheap enough to repeat on every render.

## Writing a form

```ts
// src/lib/talk-form.ts
import { field } from '@k8ordo/field';
import { defineForm } from '@k8ordo/form';

export const talkForm = defineForm({
  fields: {
    title: field.string({ required: true, maxLength: 120 }),
    eventUrl: field.url({ required: true }),
    attendees: field.integer({ required: true, min: 1 }),
  },
});
```

`field`, from `@k8ordo/field` (this package exports none), builds each
declaration, and `defineForm` takes them together with the form's
[rules](#checks-html-has-no-attribute-for). A declaration is plain, frozen
data, and a builder refuses one that contradicts itself where it is written
— `@k8ordo/field`'s guide lists every kind and option. A form takes every
kind and option, `password`, `file`, `required` and `messages` included,
with one exception: a `boolean` that defaults to `true`. An unchecked box
submits nothing, which reads as the default, so such a field could never be
sent as `false`; it is a type error where written literally, and
`defineForm` throws naming the field
(`defineForm: field "open" is a boolean that defaults to true — …`), as it
does for a shape no control can submit ([below](#nested-objects-and-repeated-rows)).

Each kind derives the control that submits what it reads:

| Field                                                | `props`                                                                                                  |
| ---------------------------------------------------- | -------------------------------------------------------------------------------------------------------- |
| `field.string()`                                     | no `type`: a plain text input, the browser's default                                                     |
| `field.email()` / `field.url()` / `field.tel()`      | `type="email"` / `type="url"` / `type="tel"`                                                             |
| `field.password()`                                   | `type="password"`, never echoed ([below](#what-it-guarantees))                                           |
| `field.number()` / `field.integer()`                 | `type="number"` with `min` and `max`; `step` as declared, else `1` for an integer and `any` for a number |
| `field.boolean()`                                    | `type="checkbox"` with `value="true"` ([Checkboxes](#checkboxes))                                        |
| `field.enum([…])`                                    | no `type`: spread it onto a `<select>`, not a radio ([Radio groups](#radio-groups))                      |
| `field.date()` / `field.time()` / `field.datetime()` | `type="date"` / `type="time"` / `type="datetime-local"`, with `min` and `max`                            |
| `field.file()`                                       | `type="file"`, with `accept` ([Files](#files))                                                           |
| `field.list(field.enum([…]))`                        | no `type`: one checkbox per option ([Checkbox groups](#checkbox-groups))                                 |
| `field.list(…)` of anything else                     | repeated rows, `items[0].name` ([Nested objects and repeated rows](#nested-objects-and-repeated-rows))   |
| `field.object({…})`                                  | a control per field, named `address.city`                                                                |

The text kinds carry `minLength`, `maxLength` and `pattern` as declared, and
`required: true` puts `required` on every control but a checkbox group's.

`parseForm` hands back the values typed from the declaration:

| Field                                                   | Value                                                                 |
| ------------------------------------------------------- | --------------------------------------------------------------------- |
| `string`, `email`, `url`, `tel`, `password`             | a `string`, `''` when left empty; `required` refuses `''`             |
| `number`, `integer`, `enum`, `date`, `time`, `datetime` | the value, or `undefined` when left empty — never with `required`     |
| `boolean`                                               | `true` when checked, `false` when not; `required` refuses `false`     |
| `file`                                                  | a `File`, or `undefined` when none was chosen — never with `required` |
| `list`                                                  | an array: the checked options, or one item per row                    |
| `object`                                                | an object of its fields' values                                       |

Dates and times stay the strings their controls submit: `'YYYY-MM-DD'`,
`'HH:MM'`, and `'YYYY-MM-DDTHH:MM'`. An empty numeric control is not 0 — it
reads as nothing entered. A `default` on a number, a choice, a date or a time
is what that control reads as when it is left empty —
`field.integer({ default: 1 })` reads a blank as `1`, and its type has no
`undefined` — not a value the control is rendered with.

`form.fields` types each field's `props` by the control its kind derives, so a
spread reaches a component that takes only what that control has:

| Field                                              | `props` type         |
| -------------------------------------------------- | -------------------- |
| `number`, `integer`                                | `NumberInput`        |
| `boolean`                                          | `CheckboxInput`      |
| `file`                                             | `FileInput`          |
| `list` of `enum`                                   | `CheckboxGroupInput` |
| the text kinds, `enum`, `date`, `time`, `datetime` | `FieldInput`         |

`NumberInput` has numeric `min` and `max` and always a `step`;
`CheckboxInput` always has `value: 'true'`; `FileInput` has no
`defaultValue`, since no browser lets a value be put back into a file
control.

```tsx
// src/routes/talks/new/page.tsx — Server Component
export default function Page() {
  return <TalkForm action={createTalk} prepared={prepareForm(talkForm)} />;
}
```

`useForm` takes the whole result — fields, arrays and rules travel together.

```tsx
// src/components/talk-form.tsx
'use client';

import type { PreparedForm, FormState } from '@k8ordo/form';

import type { talkForm } from '../lib/talk-form';

type TalkFormProps = {
  action: (state: FormState, formData: FormData) => Promise<FormState>;
  prepared: PreparedForm<typeof talkForm>;
};

export const TalkForm = ({ action, prepared }: TalkFormProps) => {
  const [state, formAction] = useActionState(action, {});
  const form = useForm(prepared, { state });
  const { title } = form.fields;

  return (
    <form {...form.props} action={formAction}>
      <input {...title.props} />
      {title.error !== undefined && <p>{title.error}</p>}
    </form>
  );
};
```

`PreparedForm<typeof talkForm>` is the type `prepareForm(talkForm)` returns, so
the prop is typed from the declaration itself: the shape of `form.fields`
and the type of each field's `props` follow it. The import is
type-only — the client works from what `prepareForm` derived, never from the
definition. `UseFormReturn<typeof talkForm>` names what `useForm` returns, for
a hook that takes the whole form. A component that draws one field takes that
field's `FieldView`:

```tsx
const TitleInput = ({ field }: { field: FieldView }) => (
  <input {...field.props} />
);

<TitleInput field={form.fields.title} />;
```

Code generic over the form — a wrapper that owns the `<form>` element, say —
takes the definition as a type parameter: `<Definition extends
FormDefinition>`, then `PreparedForm<Definition>` and
`UseFormReturn<Definition>`. `FormDefinition` is exported from
`@k8ordo/form`.

`form.props` attaches to the `<form>` and nowhere else. There is no per-field
registration to forget. Its `onSubmit` checks the form
([below](#what-it-guarantees)) — an `onSubmit` of your own written after the
spread replaces it, so call `form.props.onSubmit(event)` from yours — and it
also hears the form being reset — by a reset
button, by `form.reset()`, or by React itself after every form action, whatever
it returned — and forgets what it knew about the old values: the messages,
which server errors were still current, the rows that were added, and
`isDirty`.

A form with no action behind it — a GET filter, say — calls `useForm(prepared)`
and leaves the state out. It is still checked on submit, so a filter that
breaks its declaration never reaches the URL. A filter over a page state's URL
takes that state's declaration as its fields
([A filter over a page state's URL](#a-filter-over-a-page-states-url)).

```ts
// src/lib/actions.ts
'use server';

import { href } from '@k8ordo/framework';
import { redirect } from '@k8ordo/framework/server';

export async function createTalk(_prev: FormState, formData: FormData) {
  const parsed = parseForm(talkForm, formData);
  if (!parsed.success) return parsed.state;

  await insertTalk(parsed.data); // typed
  redirect(href('/talks'));
}
```

When a new state arrives, focus moves to the first failure on the page, so the
failure is announced where it happened. That is the first failed field in
document order — not the first key of `state.errors`, which follows the
declaration — or a message no field owns, when it comes before every failed
field: the form-level message below, or an array's own
([Nested objects and repeated rows](#nested-objects-and-repeated-rows)). A
server error stays on its field until the person edits that field, and a
message the browser raises takes precedence over it. Responses are told apart
by their content plus `state.token`, which `parseForm` sets on every parse — a
state built by hand needs a fresh `token` too, or a second identical failure
reads as the same response, and focus does not move.

`state.formError` is a failure no field owns. The declaration has no check on
the submission as a whole, so `parseForm` never sets it; a Server Action does,
for what only it can find out
([Telling the person it worked](#telling-the-person-it-worked)). No control can
take focus for it, so `form.formError` hands over the message and the props
for the element that shows it — an `id` and `tabIndex={-1}`, which lets the
script focus it without adding it to the Tab order. Without them the message
is drawn but never focused, and a screen reader says nothing about it. Put it
above the fields, the way an error summary is placed: it then takes focus even
when fields failed too, the person hears what went wrong with the submission
as a whole first, and Tab moves on through the fields.

```tsx
<form {...form.props} action={formAction}>
  {form.formError.message !== undefined && (
    <p {...form.formError.props}>{form.formError.message}</p>
  )}
  {/* … */}
</form>
```

Focus carries the message rather than a live region because focus moves on
every response: a live region already holding the same text announces nothing
when the same failure comes back.

## Telling the person it worked

When the action does not redirect, say so on the page, from the state the
action returns. `FormState` has no success flag of its own; extend it with
one, and keep handing the Server Action to `useActionState` as it is:

```ts
// src/lib/actions.ts
'use server';

export type ContactState = FormState & { accepted?: true };

export async function sendContact(
  _prev: ContactState,
  formData: FormData,
): Promise<ContactState> {
  const parsed = parseForm(contactForm, formData);
  if (!parsed.success) return parsed.state;

  const delivered = await deliver(parsed.data);
  if (!delivered) {
    return { ...parsed.state, formError: '送信できませんでした' };
  }
  return { accepted: true };
}
```

```tsx
const [state, formAction] = useActionState(sendContact, {});
const form = useForm(prepared, { state });

<form {...form.props} action={formAction}>
  {state.accepted === true && <p role="status">送信しました</p>}
  {/* … */}
</form>;
```

The message is part of the page the action's result renders, so it shows
without JavaScript too, and React's reset after the action empties the
fields. A failure found after the declaration passed — the mail server is
down, the slot was taken — goes back as `{ ...parsed.state, formError }`: the
submitted values and the `token` stay, so the fields keep what was typed and
focus moves to the form-level message. With `@k8ordo/ui`, an inline
`<Alert message="…" tone="success" />` draws the success the same way.

A toast is the other choice, and it needs JavaScript: it is opened from a
client function that wraps the action and reads its result. Handing that
wrapper to `useActionState` makes the form's action a client function, so
without JavaScript the form has nothing to submit to. Choose it only when the
page already needs JavaScript to work.

```tsx
const { open } = useToast(); // @k8ordo/ui
const [state, formAction] = useActionState(
  async (previous: ContactState, formData: FormData) => {
    const next = await sendContact(previous, formData);
    if (next.accepted === true) open('success', '送信しました');
    return next;
  },
  {},
);
```

## What it guarantees

**The wording cannot drift.** A refusal's words are chosen in one place — the
field's own `messages`, else the built-in words in the current locale
([Words](#words)) — and `prepareForm` and `parseForm` both choose them there,
so the message the server returns for a field is the one the browser's check
showed for it.

**The server reads what the browser checks.** `parseForm` lays the FormData
out by the declaration and checks each value the way the browser's constraint
validation checks the control it derived: a number only in HTML's
floating-point spelling (`0x10` and `Infinity` are `badInput`), a whole number
for an `integer` and a multiple of `step` counted from `min`, an email address
by HTML's own pattern, a URL by `URL.canParse`, a `pattern` against the whole
value with the `v` flag, a length in UTF-16 code units, a date or a time by
its input type's format and its `min` and `max`, an enum by its values. Each
refusal is named by the `ValidityState` flag the browser sets for the same
mistake, so a submission that skipped the browser's checks — sent with
`formNoValidate`, or forged — gets the same verdict, in the same words.

**`required` means the same thing on both sides.** A form submits something
different for each kind of control left alone: `''` for a text field, an
empty string for a number, a date or a `<select>` on a `value=""`
placeholder, an unnamed zero-byte File for an unfilled file input, and
nothing at all for an unchecked checkbox, a radio group with nothing selected
or a checkbox group with nothing checked. `parseForm` reads them as the
browser does: empty text is a value, and everything else is nothing entered —
not 0, not an upload, not a choice. `required` refuses exactly that, on both
sides, and on a `boolean` — a consent box — it refuses a box left unchecked.

**A shape no control can submit fails where it is defined.** `defineForm`
throws with the field's name instead of deriving a form that would silently
misparse what the person typed — and a `boolean` that defaults to `true` is
a type error before that, since `@k8ordo/field` marks it:

```
defineForm: field "grid" is a list of lists, which no form can submit
defineForm: field "tags" is a list inside a repeated row, which no form can submit
defineForm: field "a.b" has a name with . [ or ], which a control name cannot carry
defineForm: field "open" is a boolean that defaults to true — an unchecked box submits nothing, which reads as the default, so false could never be sent
```

A checkbox group inside a row is not a list inside a row in this sense: its
boxes share one name, so it is a field of the row.

**A missing name is loud.** If the declaration has a field that never arrived
in the FormData, `parseForm` throws instead of reporting it as a validation
failure:

```
parseForm: the submission has no entry for these fields: title. Render each one, with the name from its props.
```

Forgetting to spread `props` is a wiring mistake, not something the person
filling in the form did. The page the server rendered carries every control
the declaration has, so a name missing from what it submitted means the page
never rendered that control, and the mistake is refused by name, as every
mistake in the code is. Read as the field's default instead, a forgotten
spread would save the default without a word. A page left open across a
deploy that added a field submits without it too; the throw sends that
person to the error page, and reloading brings the form with the new field,
which no message on a control the old page does not have could do. The exceptions are the controls that submit no entry
at all when left alone — a state the person can reach: an unchecked checkbox
reads as `false`, a radio group with nothing selected as no choice (refused
only by `required`), and a checkbox group with nothing checked as `[]`. A
forgotten spread on one of those is not caught either.

**A failing submission stops in the browser, with JavaScript or without.**
`noValidate` is applied from JavaScript on mount, never rendered into the
markup, so with scripts disabled or not yet loaded the browser's own checks
stay on. Once the hook is live it runs the same check on every submit, in the
declaration's words: every field, the ones nobody touched included, and the
cross-field [rules](#checks-html-has-no-attribute-for). A failure stops the submission, shows each failed field's message, and
moves focus to the first failed field on the page. When that field is one the
hook has no message for — a control outside the declaration, say a `required`
consent box the server never reads — the browser reports it with its own
bubble (`reportValidity()`), as it would without the hook. A submit button marked
`formNoValidate` skips the check, as it skips the browser's. The server stays
the arbiter: what passes still goes to it, and `parseForm` reads it again.

**A retry keeps what was submitted.** `parseForm` returns the submitted
values, and they render as the controls' defaults, which is also what React's
reset after the action restores. A `<select>` — `multiple` too — is no
exception, although React applies a select's `defaultValue` only when it
mounts: `useForm` writes each response's echo into the options'
`defaultSelected` itself, so the select needs no `key` to remount it.

**Secrets are never echoed.** A `field.password()` is typed `password` in the
markup, marked `secret` in what `prepareForm` derives, and left out of the
submitted values `parseForm` echoes in `state.values`, as a file is.

**`isDirty` costs one boolean.** `form.isDirty` compares each control — text,
checkbox, `<select>`, a `HiddenValue` — with the value it was rendered with,
read straight from the DOM; adding or removing a row counts too. It flips at
most twice, so it never becomes a per-keystroke re-render. A reset — React's
own after every form action included — is read from the DOM once it is
through, so it takes the flag back to `false` for everything the browser
restores. A `HiddenValue` is not among those: its value is the caller's
state, which React writes straight back, so a form holding an edited one
stays dirty until that state is reset too.

## Words

Every way a value can be refused has words: `valueMissing`, `typeMismatch`,
`badInput`, `tooShort`, `tooLong`, `patternMismatch`, `rangeUnderflow`,
`rangeOverflow` and `stepMismatch`, named after the browser's `ValidityState`
flags, and `tooFew` and `tooMany` for a list's count. `prepareForm` words the
ones a field's declaration can meet — `tooLong` only with a `maxLength`,
`rangeUnderflow` only with a `min` — and `parseForm` words the one it reports.

The built-in words come in English and Japanese and name the bound they
refuse (`Use 5 characters or fewer.`, `5文字以内で入力してください`). They are
read in the current locale: `@k8ordo/i18n`'s, when the application defines
its locales with it, and `ja` when it does not. `@k8ordo/form` reads that
locale without importing `@k8ordo/i18n`, so it is not a dependency. A regional
tag with no words of its own reads its language's (`en-US` reads `en`). An
English-only application defines a set of `en` alone with `@k8ordo/i18n`.

A field replaces any of them with `messages`, a string or a function:

```ts
message: field.string({
  required: true,
  maxLength: 255,
  messages: {
    valueMissing: 'お問い合わせの内容を入力してください',
    tooLong: '255文字を超えています',
  },
}),
```

A list words its count the same way (`messages: { tooFew: '…' }`). A function
is called where the words are reported — by `prepareForm` as it derives, by
`parseForm` as it reads — so it can follow the request
([A message that follows the request](#a-message-that-follows-the-request)).

Another locale, or a built-in one with some words replaced, is registered with
`registerMessages(locale, dictionary)` from `@k8ordo/form/i18n`. A dictionary
(`Messages`, from the same entry) has a function per flag, called with the
declaration that refused the value, for the bound it names
(`field.maxLength`, `field.min`); `en` and `ja` are exported there to start
from:

```ts
// src/lib/locales.ts
import { en, registerMessages } from '@k8ordo/form/i18n';

registerMessages('en', { ...en, valueMissing: () => 'Required.' });
```

Call it in a module both the server and the browser import — next to
`@k8ordo/i18n`'s `defineLocales` when the application has one. A registered
dictionary wins over a built-in one, and the last registration for a locale
wins. The locale is one of the set `@k8ordo/i18n`'s `Register` declares
(`RegisteredLocale`), so registering words for a locale the application
does not serve is a type error. A tag that is not BCP 47 is refused
(`registerMessages: "not a tag" is not a BCP 47 language tag`), and a locale
with no words, registered or built in, fails the first time a word is needed:

```
prepareForm: no words for "fr" — register them with registerMessages("fr", …) from '@k8ordo/form/i18n'
```

A registration outlives the test that made it. `resetMessages()` from
`@k8ordo/form/testing` forgets every dictionary registered, so the next test
starts from the built-in words.

## Nested objects and repeated rows

A `field.object()` nests its fields, and a nested field is addressed by its
dotted path, which is also the `name` the browser submits.

```tsx
const city = form.fields.address.city; // name="address.city"
```

A list of anything but an enum is a repeated group: its node in
`form.fields` holds the rows. React state holds only the identity of each
row — the values stay in the DOM, so adding or removing a row never copies
anything into React.

```ts
items: field.list(
  field.object({
    name: field.string({ required: true }),
    quantity: field.integer({ required: true, min: 1 }),
  }),
  { min: 1, max: 10 },
),
```

```tsx
const { items } = form.fields;

{
  items.rows.map((row) => (
    <div key={row.key}>
      <input {...row.fields.name.props} /> {/* name="items[0].name" */}
      {items.canRemove && (
        <button onClick={row.remove} type="button">
          削除
        </button>
      )}
    </div>
  ));
}
{
  items.canAdd && (
    <button onClick={items.add} type="button">
      追加
    </button>
  );
}
```

`canAdd` and `canRemove` come from the list's `min` and `max`, so the buttons
disappear at exactly the bounds the server enforces. For a list of a single
kind (`field.list(field.url())`) the item has a single unnamed field:
`row.field`, named `links[0]`.

`items.error` is the server's message about the list itself — too few or too
many rows for its `min` and `max`, worded as its `tooFew` and `tooMany` —
which no row's field carries, so no control can take focus for it. Like
`form.formError`, it comes with the props for the element that shows it:
`items.errorProps`, an `id` and `tabIndex={-1}`. Without them a submit that
failed only on the list moves focus nowhere, and a screen reader says nothing
about it. Put it above the rows: it then takes focus even when a row failed
too, and Tab moves on into the rows. Below them, the first failed row takes
focus instead.

```tsx
<form {...form.props} action={formAction}>
  {items.error !== undefined && <p {...items.errorProps}>{items.error}</p>}
  {items.rows.map((row) => (
    <div key={row.key}>{/* … */}</div>
  ))}
</form>
```

`row.index` is the row's current position.

`parseForm` reports how many rows arrived in `state.rows`, so a retry without
JavaScript rebuilds the same number of rows. Row counts are read from the
submitted names but never trusted beyond the list's `max` (or a hard
ceiling), so a forged index cannot make the server allocate.

A row holds objects and checkbox groups, but not a list of rows: a list inside
a row, or a list of lists, has no unambiguous name. The types let it through,
and `defineForm` throws on it ([What it guarantees](#what-it-guarantees)).

## Radio groups

Do not spread an enum's `props` onto a hand-written radio: once the form has
a choice to show — the echo of a submission, or the `values` it started
from — `props` holds it as `defaultValue`, which collides with each radio's
own `value` and restores no selection. Take `name` and `required` from it
and restore the choice per option (`@k8ordo/ui`'s
`Radio` and `RadioCard` take the spread instead — see
[Working with @k8ordo/ui](#working-with-k8ordoui)):

```tsx
const { plan } = form.fields;

<input
  defaultChecked={plan.props.defaultValue === option}
  name={plan.props.name}
  required={plan.props.required}
  type="radio"
  value={option}
/>;
```

## Checkboxes

A `field.boolean()` derives a checkbox whose `value` is `true`, so a checked
box submits `true` — the same string `@k8ordo/state` writes into a URL for
`true` — and an unchecked one submits nothing, which reads as `false`.
`required: true` makes it a box that must be checked, such as a consent box.

A hand-written box keeps the spread `value`. The browser's default, `on`, is
not a boolean, and `parseForm` refuses it as `typeMismatch`. `CheckboxInput`
always carries that `value`, and a box inside repeated rows is typed the same
way in `row.fields`.

## A filter over a page state's URL

A GET form that writes a page state's URL takes that state's url declaration
as its fields. A declaration is plain data, so the form reads the state's:

```ts
// src/lib/product-list.ts
import { field } from '@k8ordo/field';
import { defineForm } from '@k8ordo/form';
import { definePageState } from '@k8ordo/state';

export const listState = definePageState('product-list', {
  url: {
    q: field.string(),
    page: field.integer({ min: 1, default: 1 }),
    inStock: field.boolean(),
    tags: field.list(field.enum(['sale', 'new'])),
  },
});

export const listForm = defineForm({ fields: listState.url });
```

`prepareForm(listForm, { values })` derives the controls, starting from the
values the page's request holds — `listState.parseUrl(search)` on the
server — and `useForm(prepared)` wires them with no state:

```tsx
// the page, a Server Component
<Filters
  prepared={prepareForm(listForm, { values: listState.parseUrl(search) })}
/>;

// src/components/filters.tsx
const form = useForm(prepared);

<form method="get" {...form.props}>
  <input {...form.fields.q.props} type="search" />
  <input {...form.fields.inStock.props} />
</form>;
```

A link that moves the search renders the page again with new values, and
`useForm` puts the form back to them — the text typed and not yet submitted
included — so the controls never show a search the URL no longer holds. A
render with the same values leaves the form alone. The form submits the names and spellings the state reads back:
a text param as typed, a checked box as `true`, a checkbox group as a repeated
param, and a blank number as an empty param, which reads as its `default`. A
url field's `messages` are the words the form shows for it, and one without
speaks the built-in words. A state takes a `boolean` that defaults to `true`,
which this form refuses, as above.

## Checkbox groups

A list of an enum is a fixed option set the person picks several of — one
name shared by every box, not repeated rows. It derives as a single field:

```tsx
// tags: field.list(field.enum(['a', 'b', 'c']), { min: 2 })
const { tags } = form.fields;

{
  ['a', 'b', 'c'].map((option) => (
    <input
      defaultChecked={tags.props.defaultValue?.includes(option)}
      key={option}
      name={tags.props.name}
      type="checkbox"
      value={option}
    />
  ));
}
```

`parseForm` reads every checked box under the shared name — none checked is
`[]`, never a wiring error. The `min` cannot become an HTML attribute (on a
group, `required` would mean "check every box"), so `prepareForm` derives the
list's `min` and `max` as `minChecked` and `maxChecked`
[rules](#checks-html-has-no-attribute-for) the browser runs on the group,
worded as the list's `tooFew` and `tooMany`; `parseForm` checks the same count
and reports it in the same words. `tags.required` is `true` while `min` asks
for at least one box, for the label's required marker; `tags.props` carries
no `required`. Inside repeated rows a group has no fixed name for a rule to
target, so its count runs on the server only.

After a submission `tags.props.defaultValue` holds what was checked as an
array — `['a']` for one box, `[]` for none — typed `string[]`
(`CheckboxGroupInput`). A component that takes the checked options as its
`defaultValue` — a `<select multiple>`, or `@k8ordo/ui`'s `CheckboxGroup`,
`CheckboxCard` and `Autocomplete` — takes the spread as it is. A hand-written
box takes the `name` and reads `defaultChecked` from the array, as above: a
spread would put the whole array on every box. The same holds for a group
inside repeated rows, which `row.fields` types as `CheckboxGroupInput` too.

## Files

`field.file()` derives `type="file"`, with its `accept` on the control.
`accept` only decides what the file picker offers first — the person can still
pick any file — and neither the browser nor `parseForm` checks the type, so
check the `File` in the Server Action when it matters. An unfilled file input
still submits — an unnamed, zero-byte File — so it reads as nothing chosen,
and `required` keeps meaning what it says.

A file is never echoed into `state.values`, because no browser lets a value be
put back into a file control.

## Names are checked at compile time

`form.fields` is typed from the declaration, so a typo in a field's name is a
build error rather than something you find by clicking. A name the type
cannot check — on a form whose declaration is a wide `Record` — throws when
it is read (`useForm: the form has no field 'titel'`) instead of handing
back `undefined`. Rules are typed against the same paths.

```tsx
form.fields.titel; // error: not a field of the form
form.fields.address.city; // an object's fields nest under it
form.fields.items.rows; // a list of rows is the node that holds them
form.fields.tags.props; // a checkbox group is one field
row.fields.nmae; // error: not a field of the row
defineForm({ fields, rules: [sameAs('confrim', 'password', '…')] }); // error: typo
```

A row's `row.fields` holds the item's fields, typed by kind the way
`form.fields` is: in a row of a string and an integer,
`row.fields.name.props` is a `FieldInput` and `row.fields.quantity.props` a
`NumberInput`. The row of a list of a single kind is one unnamed field,
`row.field`.

A component that draws a whole row takes its `RowView`, named by the form's
definition and the list's path, the way `PreparedForm` is named by the
definition. What `row.fields` holds follows from those two, so `RowView`
without them is a type error. `ArrayView` and `DerivedArray` are named the
same way.

```tsx
import type { RowView } from '@k8ordo/form';

import type { orderForm } from '../lib/order-form';

const ItemRow = ({ row }: { row: RowView<typeof orderForm, 'items'> }) => (
  <input {...row.fields.quantity.props} />
);

{
  form.fields.items.rows.map((row) => <ItemRow key={row.key} row={row} />);
}
```

## Checks HTML has no attribute for

Password confirmation, "required only when" — neither maps to a constraint
attribute, and a function cannot cross to the client. Declare them as the
form's `rules`, next to its fields:

```ts
export const signup = defineForm({
  fields: {
    password: field.password({ required: true, minLength: 8 }),
    confirm: field.password({ required: true }),
  },
  rules: [sameAs('confirm', 'password', 'パスワードが一致しません')],
});
```

`prepareForm(signup)` and `parseForm(signup, formData)` read them with the
fields. The rules are plain data, so they travel with the fields, and **both
sides run the same evaluator**: the browser against the live form, the server
against the submission. There is no second implementation to drift from the
first.

On the client a breach is applied with `setCustomValidity`, so it is
indistinguishable from a built-in check — `:user-invalid` matches and the
message arrives through the same path as every other one. A broken rule's
message wins over the field's own refusal, and when several rules break the
same field, the one declared first wins — on both sides.

Available: `sameAs(field, other, message)` and
`requiredWhen(field, when, equals, message)` —
`requiredWhen('reason', 'status', 'rejected', '…')` requires `reason` while
`status` is `'rejected'`. How many boxes of a checkbox group may be checked
is not a rule to declare: it is the list's `min` and `max`, which
`prepareForm` turns into rules of its own, after the declared ones
([Checkbox groups](#checkbox-groups)). Anything else is code in the Server
Action, once `parseForm` has succeeded: return
`{ ...parsed.state, errors: { slug: '…' } }` to put a message on a field, or
`formError` for the submission as a whole. The submitted values and the fresh
`token` stay, so focus moves to the message.

### A message that follows the request

`message` takes a function as well as a string, as a field's `messages` do: it
is called when the rule is reported, not where the rule is declared.
`prepareForm` calls it as it derives the fields — the client cannot run a
function sent from the server, so the rules cross already worded — and
`parseForm` calls it when the rule breaks. A definition at module scope
therefore reports in whichever locale is current in the request that reads
it:

```ts
// src/lib/signup-form.ts
import { text } from '@k8ordo/i18n';

export const signup = defineForm({
  fields: {
    password: field.password({ required: true, minLength: 8 }),
    confirm: field.password({ required: true }),
    plan: field.enum(['personal', 'business'], { required: true }),
    company: field.string(),
  },
  rules: [
    sameAs('confirm', 'password', () =>
      text({ ja: 'パスワードが一致しません', en: 'The passwords differ' }),
    ),
    requiredWhen('company', 'plan', 'business', () =>
      text({ ja: '会社名を入力してください', en: 'Enter the company name' }),
    ),
  ],
});
```

The definition stays at module scope; `prepareForm(signup)` is called in the
render, as everywhere, so the rules come out worded for that request. The
built-in words follow the request on their own ([Words](#words)).

## Asking the server about one field

Whether a name is already taken is something only the server knows. Give the
field a check in `useForm`'s `checks`, shaped as the declaration — `{ slug:
checkSlugAvailable }`, or `{ address: { zip: checkZip } }` for a nested
field — and the form asks when the field is left, keeps the newest answer
when replies arrive out of order, and applies the result with
`setCustomValidity` — so the answer shows up through the same path as every
other message. The form's own `onBlur` asks, so the field's `props` carry
nothing for it. A field inside repeated rows takes no check. Leaving the field while it still holds the
value the last answer was about does not ask again — a blur while a check is
still in flight does — and emptying the field and leaving it clears the last
answer.

A check receives the field's value and resolves to the message to show, or
to `undefined` when the value is fine; its type is `FieldCheck`. A rejected promise applies no verdict
either way; the server still checks the submission, and what it rejected with
goes to `reportError`, which reports it the way an uncaught error is.

`field.isChecking` is `true` while the answer is out, for a submit button
that waits for it. The check is the field's, so the form shows its answer
when it lands, with nothing else to wire.

```tsx
const form = useForm(prepared, {
  checks: { slug: checkSlugAvailable }, // a Server Action
});
const { slug } = form.fields;

<input {...slug.props} />;
<button disabled={slug.isChecking} type="submit">
  保存
</button>;
```

Anything else that changes a control's validity outside an event —
`setCustomValidity` on a control of the application's own — calls
`form.revalidate(control)`, which reads the validity again and shows what it
says, as leaving the control does.

## Components that submit nothing

A rich text editor or a third-party combobox renders no `<input name>`, so
FormData never sees it. Park its value in a hidden input rather than pulling it
into React state and pushing it back out at submit:

```tsx
<Editor onChange={setBody} value={body} />
<HiddenValue {...form.fields.body.hidden} value={body} />
```

The name is the field's: `field.hidden` carries the name the field submits
under, so a path the definition lacks is a type error rather than an entry
`parseForm` never reads. The value is an ordinary form entry, so it goes out with the rest of the
FormData and needs no submit-time code. `HiddenValue` is a component rather
than a props helper because React updates a controlled value without any DOM
event — the component announces each change with one, so cross-field rules and
`isDirty` hear it like any keystroke.

## Multi-step forms

Keep every step mounted and hide the ones you are not on. The values stay in
the DOM, so moving between steps costs nothing and losing a step is impossible.
Hide steps only once hydrated — a step hidden in the server's HTML is out of
reach without JavaScript — and, once hydrated, render the submit button only on
the last step: Enter in a text field can click the form's first submit button
even when it is hidden, which would send the whole form from an earlier step.

```tsx
const subscribe = () => () => {};
const hydrated = useSyncExternalStore(subscribe, () => true, () => false);

<fieldset hidden={hydrated && step !== 0} ref={stepOne}>
  {/* … */}
</fieldset>
<fieldset hidden={hydrated && step !== 1}>
  {/* … */}
  {(!hydrated || step === 1) && <button type="submit">送信</button>}
</fieldset>
```

Validate one step before advancing by checking only the controls inside that
step's container — the hidden steps are not filled in yet, so checking the
whole form would always fail:

```tsx
const stepIsValid = [
  ...(stepOne.current?.querySelectorAll('input, select, textarea') ?? []),
].every((control) => (control as HTMLInputElement).checkValidity());
```

After a failed submit, `useForm` moves focus to the first failed field on the
page, but a control inside a hidden step cannot take focus. When a new state
arrives, switch during render to the earliest step holding a key of
`state.errors`, so the field is visible by the time focus moves. The check on
submit covers the hidden steps too, and stops the submission for a failure
there without being able to show it — checking each step before advancing is
what keeps the earlier steps from failing at the end.

Without JavaScript this degrades to one long form that submits in a single
request — which is the correct behaviour, not a broken one.

## What it does not do yet

- Several files in one control. `field.list(field.file())` derives repeated
  single-file rows rather than one `multiple` input, and `parseForm` reads one
  file per name.
- Checking a file's type or size. `accept` is a hint to the file picker, and
  no option bounds the size; check the `File` in the Server Action.
- Rules on fields inside repeated rows. Rule field names are typed against the
  form's field paths, and a row's fields are not among them.
- Input masking. Rewriting `el.value` on input works with the DOM as the source
  of truth, but managing the caret is a separate problem from wiring a form.

## Working with @k8ordo/ui

`@k8ordo/form` does not depend on `@k8ordo/ui`; the fields in `@k8ordo/ui`
take what `prepareForm` derives as it is. Spread the field's `props` after
`FormControl`'s. `FormControl` gets only what it uses — the label, the
error, `required` — and generates the `id` and `aria-*` links itself. A
non-empty `error` is what marks the field invalid, so `invalid` is not passed.

```tsx
const { title } = form.fields;

<FormControl
  errorText={title.error}
  label="タイトル"
  required={title.required}
  renderInput={(props) => <TextField {...props} {...title.props} />}
/>;
```

Nothing in `props` has to be taken out first. `prepareForm` writes only
attributes the native element takes — no `type` for a plain text input, `min`
and `max` as numbers on a number — so `TextField` renders the date and time
types as well as the text ones, `PasswordInput` keeps its show/hide toggle
under a spread `type`, a plain string spreads onto `Textarea` as it is, and
`NumberField` and `Slider` take `step="any"` and the echoed `defaultValue`,
which is a string whichever field it belongs to.
Uncontrolled fields keep their value in the DOM, so a reset — React's after
each action included — restores the echo, `isDirty` reads them, and a value a
component changes in code — a stepper, a chosen option, a removed file —
arrives as an `input` event, the way typing does.

| Field                                                                  | Component                                       | What to pass besides the two spreads                                               |
| ---------------------------------------------------------------------- | ----------------------------------------------- | ---------------------------------------------------------------------------------- |
| `field.string()`                                                       | `TextField`, `Textarea`                         | —                                                                                  |
| `field.email()`, `field.url()`, `field.tel()`, the date and time kinds | `TextField`                                     | —                                                                                  |
| `field.password()`                                                     | `PasswordInput`                                 | —                                                                                  |
| `field.number()`, `field.integer()`                                    | `NumberField`, `Slider`                         | —                                                                                  |
| `field.enum([…])`                                                      | `Select`, `Radio`, `RadioCard`                  | `options`; `labelAs="group"` on `FormControl` for radios                           |
| `field.boolean()`                                                      | `Checkbox`, `Switch`                            | `label` and `errorText`; no `FormControl`, so only the field's `props`             |
| `field.list(field.enum([…]))`                                          | `CheckboxGroup`, `CheckboxCard`, `Autocomplete` | `options`; `labelAs="group"` on `FormControl` for boxes                            |
| `field.file()`                                                         | `FileField.Root`                                | a `FileField.Trigger` and `FileField.ItemList`; `labelAs="group"` on `FormControl` |

**A group takes its name from `FormControl`.** `Radio`, `RadioCard`,
`CheckboxGroup` and `CheckboxCard` are a group each, so `labelAs="group"`
draws the label as the heading the group reads its name from, the required
mark included. On a checkbox group, `required={tags.required}` shows only as
that mark: `FormControl` passes it on, and `CheckboxGroup` and `CheckboxCard`
write it to no element — a `<fieldset>` takes no `required`, and a box with
one would have to be checked itself — while the count rule does the checking.
`FileField` takes `'group'` as well: what a person presses is its trigger, a
button that reads its name from the heading and cannot take `required`, so
the mark there is what says a file is required. `Autocomplete` keeps the
default, a `<label>` for its text input.

**Radios take the spread.** The advice under [Radio groups](#radio-groups) is
about a hand-written `<input type="radio">`. `Radio` and `RadioCard` read an
enum's `props` the other way round: `defaultValue` is the selected option and
`required` reaches every radio.

**A single box draws its own message.** `Checkbox` and `Switch` carry their
own label, so they are not wrapped in `FormControl`. `errorText` draws the
field's error under the box and describes the input with it:

```tsx
const { agree } = form.fields;

<Checkbox {...agree.props} errorText={agree.error} label="規約に同意する" />;
```

The spread `value` lands on `Checkbox`'s and `Switch`'s `value`, the string a
checked box submits, so the box submits `true`
([Checkboxes](#checkboxes)).

**A `Select` needs a `placeholder` for `required` to mean anything.** A
`<select>` without an empty option always has a choice selected; `placeholder`
puts one first, with the value `''`, which `parseForm` reads as no choice — a
required enum reports it as missing, an optional one reads as `undefined`.

**A checkbox group echoes as an array.** `props.defaultValue` is what was
checked, so the group components take the spread with nothing added:

```tsx
const { tags } = form.fields;

<FormControl
  errorText={tags.error}
  label="タグ"
  labelAs="group"
  renderInput={(props) => (
    <CheckboxCard {...props} {...tags.props} options={options} />
  )}
/>;
```

A group's count reaches `Autocomplete` as well as the checkboxes: it submits
through a hidden `<select multiple>` that is present even with nothing
selected, so the rule has an element to mark, and focus sent to it after a
failure goes on to the text input.

**`NumberField` keeps the value in range.** It renders `type="text"` so it
can format and step the value, and the browser does not check `min` and `max`
on a text input. `NumberField` clamps the value into range instead, when the
field is left and when Enter is pressed in it, so a form submitted with Enter
sends the clamped value and no range message is ever shown. An `integer` and
a declared `step` set the precision the field rounds to; a `number` with no
`step` derives `step="any"`, which is not rounded. Without JavaScript nothing
checks the range before the server does, and the server answers with the
field's `rangeUnderflow` or `rangeOverflow` words; a `TextField` given the
derived `type="number"` keeps the browser's own check.

**A `Textarea` has no `pattern`.** A `pattern` on a field drawn as a
`Textarea` reaches the markup, but a `<textarea>` ignores it: the check runs
on the server only.

**`FileField`** submits what `FileField.ItemList` shows: removing a file there
removes it from the input, and a reset empties the list with it.

The form-level message fits `Alert`, which passes `id` and `tabIndex` through
to its element. Its `role="alert"` means a screen reader may read the message
twice — once when it appears, once when focus lands on it — the same trade an
error summary with an alert role makes.

```tsx
{
  form.formError.message !== undefined && (
    <Alert
      {...form.formError.props}
      message={form.formError.message}
      tone="error"
    />
  );
}
```
