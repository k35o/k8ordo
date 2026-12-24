# Environment

The environment variables an application reads, declared once in `src/env.ts`.

## `src/env.ts`

```ts title="src/env.ts"
import { field } from '@k8ordo/field';

export const server = field.object({
  DATABASE_URL: field.url({ required: true }),
  CACHE_SECONDS: field.integer({ min: 0, default: 60 }),
});

export const client = field.object({
  VITE_COUNTER_LABEL: field.string({ default: 'count' }),
});
```

It exports `server`, `client`, or both, each a `field.object({ … })` from `@k8ordo/field`.

- A name that starts with Vite's `envPrefix` (`VITE_` by default) is public and belongs in `client`. Every other name belongs in `server`.
- Each field is a kind one string spells. A list, an object, a `record`, a `union`, an `either`, an `unknown`, a `password`, a `file`, a `nullable`, an `optional`, a `present` and a field with `messages` are refused.
- An unset variable, and an empty one except for text, takes the field's `default`, is refused by `required`, or is left `undefined`.
- Messages never quote a value.

## `env`

```ts
import { env } from '@k8ordo/framework/env';

const pool = createPool(env.DATABASE_URL);
```

What the `server` declaration read: typed values, with defaults applied. Read-only.

### Behavior

- It is readable from code the handler runs: a page, a layout, a `route.ts`, a Server Action, a guard, and the top level of a module the route table imports.
- A server build reads `process.env` once as the handler loads, and `node dist/server.js` exits on a problem. `vite dev` and a static build read `.env` files too.
- Under `vite dev` a problem answers every request with a `500` naming it, and `vite dev` restarts when `src/env.ts` changes.

### Errors

- `@k8ordo/framework/env: it holds the server's environment, and a module the browser loads cannot read it — this is one, and imports it:` followed by the files, and `pass what a client component needs as a prop, or declare a public variable in the client declaration src/env.ts exports and read it as import.meta.env`
- `env: read where the request handler has not loaded src/env.ts — read it from code the handler runs, as a page, a layout, a route.ts or a Server Action is`
- `env: it holds nothing, since src/env.ts exports no server declaration — declare there the variables the server reads`
- `src/env.ts: the environment does not satisfy the server declaration:` followed by one line per variable, such as `  DATABASE_URL: is missing`
- `src/env.ts: the server declaration declares what it cannot read:` followed by one line per field, such as `  VITE_ID: starts with envPrefix (VITE_), which makes it public — declare it in client and read it as import.meta.env.VITE_ID`

## `import.meta.env`

The `client` declaration's values reach the browser through Vite's `import.meta.env`, typed by the declaration: a `field.integer()` is a number there. An undeclared public variable is a type error.

```tsx
'use client';

export function Counter() {
  return <button type="button">{import.meta.env.VITE_COUNTER_LABEL}</button>;
}
```

## Types

`.k8ordo/register.gen.ts` types `env` from `server`, and `ImportMetaEnv` from `client`. Without it, `env` is a type error that says `@k8ordo/framework/env: no server declaration is registered; export server from src/env.ts, generate .k8ordo/ and include it in tsconfig`.

| Type       | Description                                     |
| ---------- | ----------------------------------------------- |
| `Env`      | The type of `env`.                              |
| `Register` | Augmented by the generated file. Never by hand. |
