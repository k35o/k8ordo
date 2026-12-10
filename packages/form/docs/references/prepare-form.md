# prepareForm

Preparing a form on the server: its attributes, words, rules and starting values, as plain data a Client Component takes as a prop and hands to `useForm`.

## `prepareForm`

```ts
import { prepareForm } from '@k8ordo/form/server';

function prepareForm<Definition extends FormDefinition>(
  definition: Definition,
  options?: {
    readonly values?: Readonly<Partial<ValuesOf<Definition['fields']>>>;
  },
): PreparedForm<Definition>;
```

### Parameters

| Name             | Type                      | Description                                                     |
| ---------------- | ------------------------- | --------------------------------------------------------------- |
| `definition`     | `FormDefinition`          | What `defineForm` returned.                                     |
| `options.values` | the form's values, partly | The values the form starts from, such as a record being edited. |

### Returns

`{ fields, arrays, rules, initial? }`: plain, serializable data, keyed by control name (`address.city`) and by list path. Each field has its `input`, the attributes `form.fields` hands out as `props` (see [Fields](fields.md)), its `messages`, the words for each refusal it can get, and `secret`, which is `true` for a password. Pass the whole result to `useForm`.

### Behavior

- It reads the words when it runs, in the current locale, and calls function messages then. Call it in the render, per request, never at module scope.
- `values` are spelled the way a submission echoes them. A value equal to the field's default is still written; an empty value, `false` and `[]` leave the control empty.
- A list starts with as many rows as its `values` hold.
- When `values` change between renders, `useForm` resets the form to them, dropping unsent typing. The same values leave the form alone.
- Without `values`, the result has no `initial`.

### Errors

All are `TypeError`s:

- `prepareForm: values hold "password", a password field, which a page never carries a value back into`, for a password or a file.
- `prepareForm: values hold "abc" for "age", which field.integer() cannot spell`, for a value of the wrong kind.
- `prepareForm: values hold an object for "items", a list of rows`, for rows given something other than an array.
- `prepareForm: no words for "fr" — register them with registerMessages("fr", …) from '@k8ordo/form/i18n'`, when a field needs words in a locale with none.

### Example

```tsx
export default async function Page({ params }) {
  const talk = await getTalk(params.id);
  const prepared = prepareForm(talkForm, { values: talk });
  return <TalkForm prepared={prepared} />;
}
```

Name the Client Component's prop `prepared`, or anything but `fields`, so it does not read like `form.fields`.

## A GET filter over a page state

A page state's `url` declaration is a form's fields as it is:

```ts
export const listForm = defineForm({ fields: listState.url });
```

Render `prepareForm(listForm, { values: listState.parseUrl(search) })`, spread `form.props` onto `<form method="get">`, and call `useForm(prepared)` with no state. The form submits the spellings the state reads back, so `parseForm` and `parseUrl` agree on the same query.

## Types

| Type                                                                            | What it is                                                                         |
| ------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------- |
| `PreparedForm<D>`                                                               | What `prepareForm` returns, named by the definition.                               |
| `DerivedField`                                                                  | One field: `input`, `messages`, `secret` and, for a group, its counts.             |
| `DerivedArray<D, P>`                                                            | One list of rows, named by the definition and the list's path.                     |
| `FieldInput`, `NumberInput`, `CheckboxInput`, `FileInput`, `CheckboxGroupInput` | The attributes of each kind: a field's `input` here, its `props` in `form.fields`. |
