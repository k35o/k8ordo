# parseForm

Reading a submission on the server into typed data, or into a `FormState` with the words for each refusal.

## `parseForm`

```ts
import { parseForm } from '@k8ordo/form/server';

function parseForm<Definition extends FormDefinition>(
  definition: Definition,
  formData: FormData,
): ParseResult<ValuesOf<Definition['fields']>>;

type ParseResult<Output> =
  | { success: true; data: Output; state: FormState }
  | { success: false; data?: undefined; state: FormState };
```

### Returns

On success, `data` typed by the declarations. On failure, a `state` to return from the action.

```ts
type FormState = {
  errors?: Record<string, string>;
  values?: Record<string, string | string[]>;
  rows?: Record<string, number>;
  formError?: string;
  token?: string;
};
```

### Behavior

- It lays the submission out by name, then checks it with `@k8ordo/field`'s `readText`, which checks as the browser does.
- `errors` is keyed by control name: `title`, `address.city`, `items[1].name`, or `items` for a list's count. The first message per name wins, and a broken rule wins over the field's own refusal. The words are the ones `prepareForm` derived, so the server and the browser say the same thing.
- `values` echoes every text entry, so the returned page keeps what was typed. Passwords and files are left out.
- Rows are counted from the highest index submitted, capped at the list's `max` or 1000.
- `token` is new on every parse, so two identical failures still read as two.
- It never sets `formError`. Set it yourself, or add your own errors: `{ ...parsed.state, errors: { ...parsed.state.errors, title: 'Taken' } }`.
- A check of your own in the action never runs in the browser, so its words show only after a submission. To ask while the form is being filled in, pass [`checks`](use-form.md#checks) to `useForm`.
- `FormState` has no success flag. Extend it: `type ContactState = FormState & { accepted?: true }`.

### Errors

A declared field missing from the submission throws an `Error`: `parseForm: the submission has no entry for these fields: eventUrl. Render each one, with the name from its props.`. It names five fields at most, then `… and 2 more`. A boolean, an enum and a checkbox group may be absent, since they submit nothing when left alone. When a refusal needs words in a locale with none, the "no words" `TypeError` of [prepareForm](prepare-form.md) is thrown from here too.

### Example

```ts
'use server';

export async function submitTalk(
  _previous: FormState,
  formData: FormData,
): Promise<FormState> {
  const parsed = parseForm(talkForm, formData);
  if (!parsed.success) return parsed.state;
  if (await titleTaken(parsed.data.title)) {
    return {
      ...parsed.state,
      errors: { title: 'A talk with this title exists' },
    };
  }
  await saveTalk(parsed.data);
  redirect('/talks');
}
```

## Types

| Type             | What it is                                 |
| ---------------- | ------------------------------------------ |
| `ParseResult<O>` | What `parseForm` returns.                  |
| `FormState`      | What a Server Action returns to `useForm`. |
