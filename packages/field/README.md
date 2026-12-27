# @k8ordo/field

The vocabulary the `@k8ordo/*` packages declare a value in: its kind, its constraints, its default and the words a form shows.

Declare a value once with `field`, and every package that takes a declaration reads it by the same rules. A page state salvages `?page=abc` to its default, a form built from the same declaration refuses it with the same flag the browser would set, and the types follow from the declaration without `as const`. The same declaration validates JSON, as a [Standard Schema](https://standardschema.dev) too, and is what `@k8ordo/ui/catalog` declares its props in.

Like every [k8ordo](https://ordo.k8o.me) package it uses only what has reached Baseline newly available, and ships no polyfills. It imports nothing, not even React.

- Documentation: https://ordo.k8o.me/field
- Reference: [docs/GUIDE.md](docs/GUIDE.md), shipped inside this package

## Installation

```bash
pnpm add @k8ordo/field
```

It is installed beside the package that takes the declarations, such as `pnpm add @k8ordo/state @k8ordo/field`.

## Peer Dependencies

<!-- peers -->

| Package      | Version | Required | Needed for                    |
| ------------ | ------- | -------- | ----------------------------- |
| `typescript` | ≥7.0.0  | optional | the shipped type declarations |

<!-- /peers -->

## Quick Start

```ts
import { field, readText } from '@k8ordo/field';
import type { ValuesOf } from '@k8ordo/field';

export const filter = {
  q: field.string({ maxLength: 100 }),
  page: field.integer({ min: 1, default: 1 }),
  sort: field.enum(['new', 'old'], { default: 'new' }),
};

export type Filter = ValuesOf<typeof filter>;
// { q: string; page: number; sort: 'new' | 'old' }

readText(filter.page, 'abc');
// { value: 1, issues: [{ path: [], flag: 'badInput', field: … }] }
```

Hand `filter` to `definePageState('list', { url: filter })`, `defineForm({ fields: … })` or a route's `params`, and each reads it as `readText` does.

A library that takes a [Standard Schema](https://standardschema.dev) — a tool of the MCP TypeScript SDK or the AI SDK, a validator of Hono — is handed the same declaration, JSON Schema included. There a value is JSON, and a key that is neither `optional` nor has a `default` has to be sent:

```ts
import { toStandardSchema } from '@k8ordo/field/standard';

const inputSchema = toStandardSchema(field.object(filter));
```

## AI Agent Documentation

The docs ship inside the package, so an agent reads the version you installed. Point your agent at them from your project's `CLAUDE.md` or `AGENTS.md`:

```markdown
Declare values with `@k8ordo/field`. Before declaring or changing a field,
read `node_modules/@k8ordo/field/docs/GUIDE.md`.
```

| What                 | Where                                          |
| -------------------- | ---------------------------------------------- |
| Guide (entry point)  | `node_modules/@k8ordo/field/docs/GUIDE.md`     |
| Docs index for LLMs  | `docs/llms.txt` · https://ordo.k8o.me/llms.txt |
| Reference on the web | https://ordo.k8o.me/field/reference            |

## License

MIT License - see [LICENSE](https://github.com/k35o/k8ordo/blob/main/LICENSE) for details.
