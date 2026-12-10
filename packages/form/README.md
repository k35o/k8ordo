# @k8ordo/form

React forms declared once: the inputs' attributes, the words for each refusal and the server's reading of a submission all come from one definition.

Declare the fields with `@k8ordo/field`. `prepareForm` derives the attributes and words on the server, `useForm` hands out every control shaped as the definition, shows the messages and stops a failing submit in the browser, and `parseForm` reads the submission in a Server Action with the same words. Without JavaScript the browser's own checks run and the returned page keeps what was typed.

Like every [k8ordo](https://ordo.k8o.me) package it assumes React 19 and Server Components, uses only what has reached Baseline newly available, and ships no polyfills.

- Documentation: https://ordo.k8o.me/form
- Reference: [docs/GUIDE.md](docs/GUIDE.md), shipped inside this package

## Installation

```bash
pnpm add @k8ordo/form @k8ordo/field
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

## Quick Start

```ts
// src/lib/talk-form.ts
import { field } from '@k8ordo/field';
import { defineForm } from '@k8ordo/form';

export const talkForm = defineForm({
  fields: {
    title: field.string({ required: true, maxLength: 80 }),
  },
});
```

```ts
// src/lib/talk-actions.ts
'use server';

import type { FormState } from '@k8ordo/form';
import { parseForm } from '@k8ordo/form/server';

import { talkForm } from './talk-form';

export async function submitTalk(_previous: FormState, formData: FormData) {
  const parsed = parseForm(talkForm, formData);
  if (!parsed.success) return parsed.state;
  await saveTalk(parsed.data);
  return {};
}
```

```tsx
// src/components/talk-form.tsx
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
  const { title } = form.fields;
  return (
    <form {...form.props} action={action}>
      <input {...title.props} />
      {title.error && <p>{title.error}</p>}
      <button type="submit">Send</button>
    </form>
  );
}
```

The page renders `<TalkForm prepared={prepareForm(talkForm)} />`, with `prepareForm` from `@k8ordo/form/server`.

## AI Agent Documentation

The docs ship inside the package, so an agent reads the version you installed. Point your agent at them from your project's `CLAUDE.md` or `AGENTS.md`:

```markdown
Build forms with `@k8ordo/form`. Before adding or changing a form, read
`node_modules/@k8ordo/form/docs/GUIDE.md`.
```

| What                 | Where                                          |
| -------------------- | ---------------------------------------------- |
| Guide (entry point)  | `node_modules/@k8ordo/form/docs/GUIDE.md`      |
| Docs index for LLMs  | `docs/llms.txt` · https://ordo.k8o.me/llms.txt |
| Reference on the web | https://ordo.k8o.me/form/reference             |

## License

MIT License - see [LICENSE](https://github.com/k35o/k8ordo/blob/main/LICENSE) for details.
