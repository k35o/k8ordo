# @k8ordo/form

React forms declared once. From one definition of `@k8ordo/field` declarations come the inputs' attributes, the words for each refusal, the browser-side wiring and the server's reading of a submission, so the browser and the server refuse a value with the same words.

## Install

```bash
pnpm add @k8ordo/form @k8ordo/field
```

It needs React 19.3 or later. A form that posts needs Server Actions, under `@k8ordo/framework` in server mode or the Next.js App Router; a GET form needs nothing. With `@k8ordo/i18n`, the built-in words follow the current locale; without it, they are Japanese.

## Quick start

```ts title="src/lib/talk-form.ts"
import { field } from '@k8ordo/field';
import { defineForm } from '@k8ordo/form';

export const talkForm = defineForm({
  fields: {
    title: field.string({ required: true, maxLength: 80 }),
    email: field.email({ required: true }),
  },
});
```

```ts title="src/lib/talk-actions.ts"
'use server';

import type { FormState } from '@k8ordo/form';
import { parseForm } from '@k8ordo/form/server';

import { talkForm } from './talk-form';

export async function submitTalk(
  _previous: FormState,
  formData: FormData,
): Promise<FormState> {
  const parsed = parseForm(talkForm, formData);
  if (!parsed.success) return parsed.state;
  await saveTalk(parsed.data);
  return {};
}
```

```tsx title="src/components/talk-form.tsx"
'use client';

import { useForm } from '@k8ordo/form';
import type { PreparedForm } from '@k8ordo/form';
import { useActionState } from 'react';

import { submitTalk } from '../lib/talk-actions';
import type { talkForm } from '../lib/talk-form';

type Props = { prepared: PreparedForm<typeof talkForm> };

export function TalkForm({ prepared }: Props) {
  const [state, action] = useActionState(submitTalk, {});
  const form = useForm(prepared, { state });
  const { title, email } = form.fields;
  return (
    <form {...form.props} action={action}>
      <label>
        Title <input {...title.props} />
      </label>
      {title.error && <p>{title.error}</p>}
      <label>
        Email <input {...email.props} />
      </label>
      {email.error && <p>{email.error}</p>}
      <button type="submit">Send</button>
    </form>
  );
}
```

```tsx title="src/routes/talks/new/page.tsx"
import { prepareForm } from '@k8ordo/form/server';

import { TalkForm } from '../../../components/talk-form';
import { talkForm } from '../../../lib/talk-form';

export default function Page() {
  return <TalkForm prepared={prepareForm(talkForm)} />;
}
```

The title renders as `<input name="title" required maxlength="80">`. Sent empty, the submit stops in the browser with the words for a missing value (入力してください, or "Fill in this field." with `@k8ordo/i18n` on `en`) and focus on the field. A submission that skips the browser gets the same words back from `parseForm`. Without JavaScript, the browser's own check runs, and the returned page keeps what was typed.

## Parts

| API           | Entry                 | Runs                           | Gives                                                                    |
| ------------- | --------------------- | ------------------------------ | ------------------------------------------------------------------------ |
| `defineForm`  | `@k8ordo/form`        | a module both sides import     | the definition                                                           |
| `prepareForm` | `@k8ordo/form/server` | the server render, per request | attributes, words and rules, as plain data                               |
| `useForm`     | `@k8ordo/form`        | the browser                    | `form.fields` (props to spread, messages, rows), a stopped submit, focus |
| `parseForm`   | `@k8ordo/form/server` | the Server Action              | typed data, or a `state` with errors and what was typed                  |

## Rules

- A form has one definition, in a module without a directive. The client imports it as a type only.
- Call `prepareForm` in the render, per request, never at module scope: it reads the words in the current locale.
- Render every declared field, by spreading its `props`. A declared field missing from a submission is a wiring mistake, and `parseForm` throws.
- Never repeat a constraint in JSX. The attributes come from the declaration.
- A mistake in the code is refused by name: a shape no form can submit, an unknown field name, a missing field. A visitor's input comes back as words.
- The server decides. The browser's checks save a round trip, and `parseForm` reads the submission again.
- Values live in the DOM. There is no store and no controlled input; React holds only what the DOM cannot say.

## What it does not own

- The kinds of value, their constraints and how a value is read: `@k8ordo/field`.
- The look of a field: `@k8ordo/ui`'s fields take the spread as it is.
- Saving and redirecting: the Server Action, and `@k8ordo/framework`'s `redirect`.
- The current locale: `@k8ordo/i18n`.
- The URL of a GET filter: `@k8ordo/state`, whose `url` declaration becomes the form's fields.

## Reference

- [defineForm](references/define-form.md): the definition and the shapes it refuses
- [Fields](references/fields.md): the control each kind becomes, and how it reads when left empty
- [prepareForm](references/prepare-form.md): the derived attributes, words and starting values
- [useForm](references/use-form.md): the hook, `form.fields`, `checks`, `HiddenValue`
- [parseForm](references/parse-form.md): reading a submission, and the `FormState` a Server Action returns
- [Rules](references/rules.md): `sameAs`, `requiredWhen` and checkbox-group counts
- [Messages](references/messages.md): the built-in words and `registerMessages`
- [Testing](references/testing.md): `resetMessages`
