# @k8ordo/form

Declare a form's fields once: the HTML constraint attributes, the words for
each refusal, and the server's reading of a submission come from that
declaration — the client side is derived, never written, so there is no second
copy of a constraint to drift. Works with JavaScript disabled or not yet
loaded.

Like every [k8ordo](https://ordo.k8o.me) package it assumes React 19 and Server
Components, uses only what has reached Baseline newly available, and ships no
polyfills or legacy fallbacks.

- **Documentation**: https://ordo.k8o.me/form
- **Design guide**: [docs/GUIDE.md](docs/GUIDE.md) — shipped inside this package

## Installation

```bash
npm install @k8ordo/form
# or
pnpm add @k8ordo/form
```

## Peer Dependencies

<!-- peers -->

| Package         | Version | Required | Needed for                                                         |
| --------------- | ------- | -------- | ------------------------------------------------------------------ |
| `@k8ordo/field` | ^5.0.0  | yes      | the declarations of a form's fields                                |
| `@k8ordo/i18n`  | ^5.0.0  | optional | the words a form shows in the current locale (Japanese without it) |
| `react`         | ≥19.3.0 | yes      | `useForm` and Server Actions                                       |
| `react-dom`     | ≥19.3.0 | yes      | rendering                                                          |
| `typescript`    | ≥7.0.0  | optional | the shipped type declarations                                      |
| `@types/react`  | ≥19.3.0 | optional | the shipped type declarations                                      |

<!-- /peers -->

The definition is read on the server, and what the client needs crosses the
RSC boundary as plain data. The client entry is ~2.8 kB gzipped.

## Quick Start

One definition drives everything — the attributes, the words, and the
server's reading of a submission:

```ts
// src/lib/talk-form.ts
import { field } from '@k8ordo/field';
import { defineForm } from '@k8ordo/form';

export const talkForm = defineForm({
  fields: {
    title: field.string({
      required: true,
      maxLength: 120,
      messages: { valueMissing: 'タイトルを入力してください' },
    }),
    eventUrl: field.url({ required: true }),
  },
});
```

```tsx
// src/routes/talks/new/page.tsx — Server Component
import { prepareForm } from '@k8ordo/form/server';

export default function Page() {
  // derived in the render, so its words follow the request; plain data
  return <TalkForm action={createTalk} prepared={prepareForm(talkForm)} />;
}
```

```tsx
// src/components/talk-form.tsx
'use client';
import { useForm } from '@k8ordo/form';
import type { PreparedForm, FormState } from '@k8ordo/form';

import type { talkForm } from '../lib/talk-form'; // type-only

type TalkFormProps = {
  action: (state: FormState, formData: FormData) => Promise<FormState>;
  prepared: PreparedForm<typeof talkForm>; // what prepareForm(talkForm) returns
};

export const TalkForm = ({ action, prepared }: TalkFormProps) => {
  const [state, formAction] = useActionState(action, {});
  const form = useForm(prepared, { state });
  const { title } = form.fields;

  return (
    <form {...form.props} action={formAction}>
      <input {...title.props} />
      {title.error && <p>{title.error}</p>}
      <button type="submit">送信</button>
    </form>
  );
};
```

```ts
// src/lib/actions.ts
'use server';
import { parseForm } from '@k8ordo/form/server';
import { href } from '@k8ordo/framework';
import { redirect } from '@k8ordo/framework/server';

export async function createTalk(_prev: FormState, formData: FormData) {
  const parsed = parseForm(talkForm, formData);
  if (!parsed.success) return parsed.state;
  await insertTalk(parsed.data); // typed
  redirect(href('/talks'));
}
```

The [design guide](docs/GUIDE.md) covers the rest: every field kind and the
control it derives, nested objects and repeated rows, checkbox groups, a GET
filter over a `@k8ordo/state` URL, cross-field rules typed against the form's
paths, async per-field checks, components that render no input of their own,
and what the package guarantees (the server reads a submission with the
browser's own checks, native validation kept without JavaScript, secrets never
echoed).

Every refusal has built-in words in English and Japanese, read in the current
locale of `@k8ordo/i18n` when the application uses it and in Japanese
otherwise; an English-only application defines a set of `en` alone. A field's `messages` replace any of them, and `registerMessages`
from `@k8ordo/form/i18n` adds a locale.

## AI Agent Documentation

The docs ship **inside the package**, so an agent always reads the exact
version you installed — there is no snapshot to copy or re-sync on upgrade.

Point your agent at them once by pasting this into your project's `CLAUDE.md` /
`AGENTS.md`:

```markdown
Use `@k8ordo/form` for forms. Before writing or changing a form, read
`node_modules/@k8ordo/form/docs/GUIDE.md`. One `defineForm({ fields, rules })`,
its fields built with `field` from `@k8ordo/field`, is the single source: derive with
`prepareForm(form)` on the server, wire with `useForm(prepared, { state })` on the
client, read with `parseForm(form, formData)` in the Server Action. Never
duplicate a constraint in JSX that the declaration already states.
```

What each surface gives an agent:

| Surface                    | Where                                          |
| -------------------------- | ---------------------------------------------- |
| Design guide (entry point) | `node_modules/@k8ordo/form/docs/GUIDE.md`      |
| Docs index for LLMs        | `docs/llms.txt` · https://ordo.k8o.me/llms.txt |
| Markdown twin on the web   | https://ordo.k8o.me/form/docs/GUIDE.md         |

## License

MIT License - see [LICENSE](https://github.com/k35o/k8ordo/blob/main/LICENSE) for details.
