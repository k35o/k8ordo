# @k8ordo/state

State that lives in the URL, a history entry, the fragment, Web Storage, a cookie or memory, read and written in React the way `useState` is.

Declare a state once, with where it lives and the fields it holds, and `useAppState` returns `[value, update]`. A stale URL, a value an older version saved or a corrupt cookie reads as the defaults instead of breaking the render, and a cookie state renders on the server with the visitor's value.

Like every [k8ordo](https://ordo.k8o.me) package it assumes React 19 and Server Components, uses only what has reached Baseline newly available, and ships no polyfills.

- Documentation: https://ordo.k8o.me/state
- Reference: [docs/GUIDE.md](docs/GUIDE.md), shipped inside this package

## Installation

```bash
pnpm add @k8ordo/state @k8ordo/field
```

## Peer Dependencies

<!-- peers -->

| Package          | Version | Required | Needed for                                                             |
| ---------------- | ------- | -------- | ---------------------------------------------------------------------- |
| `@k8ordo/field`  | ^5.0.0  | yes      | the declarations of every place's fields                               |
| `react`          | ≥19.3.0 | yes      | `useAppState`                                                          |
| `@k8ordo/router` | ^5.0.0  | optional | page state that stays with the page on screen while the next one loads |
| `typescript`     | ≥7.0.0  | optional | the shipped type declarations                                          |
| `@types/react`   | ≥19.3.0 | optional | the shipped type declarations                                          |

<!-- /peers -->

## Quick Start

```ts
// src/state.ts
import { field } from '@k8ordo/field';
import { definePageState } from '@k8ordo/state';

export const listState = definePageState('list', {
  url: {
    q: field.string(),
    page: field.integer({ min: 1, default: 1 }),
  },
});
```

```tsx
// src/components/pager.tsx
'use client';

import { useAppState } from '@k8ordo/state';

import { listState } from '../state';

export function Pager() {
  const [{ page }, update] = useAppState(listState, ['page']);
  return <button onClick={() => update({ page: page + 1 })}>Next</button>;
}
```

A write to the URL is a navigation, so run it under `@k8ordo/framework` or `@k8ordo/router`. Local, session, cookie and memory state work under any React 19 application.

## AI Agent Documentation

The docs ship inside the package, so an agent reads the version you installed. Point your agent at them from your project's `CLAUDE.md` or `AGENTS.md`:

```markdown
Use `@k8ordo/state` for state kept in the URL, a history entry, Web Storage,
a cookie or shared memory. Before adding or changing state, read
`node_modules/@k8ordo/state/docs/GUIDE.md`.
```

| What                 | Where                                          |
| -------------------- | ---------------------------------------------- |
| Guide (entry point)  | `node_modules/@k8ordo/state/docs/GUIDE.md`     |
| Docs index for LLMs  | `docs/llms.txt` · https://ordo.k8o.me/llms.txt |
| Reference on the web | https://ordo.k8o.me/state/reference            |

## License

MIT License - see [LICENSE](https://github.com/k35o/k8ordo/blob/main/LICENSE) for details.
