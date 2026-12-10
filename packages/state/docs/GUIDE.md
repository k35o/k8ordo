# @k8ordo/state

State that lives in the URL, a history entry, the fragment, Web Storage, a cookie or memory, read and written in React the way `useState` is. A state is declared once, with where it lives and the fields it holds, and `useAppState` returns `[value, update]` for it.

## Install

```bash
pnpm add @k8ordo/state @k8ordo/field
```

It needs React 19.3 or later. The fields are declared with `@k8ordo/field`.

A write to the URL is a navigation through the Navigation API, so something has to intercept same-document navigations: `@k8ordo/framework`, `@k8ordo/router`'s `<Router>`, or `mountPageUrl` in a test. Every other place needs nothing.

## Quick start

```ts title="src/state.ts"
import { field } from '@k8ordo/field';
import { definePageState } from '@k8ordo/state';

export const listState = definePageState('list', {
  url: {
    q: field.string(),
    page: field.integer({ min: 1, default: 1 }),
  },
});
```

```tsx title="src/components/pager.tsx"
'use client';

import { useAppState } from '@k8ordo/state';

import { listState } from '../state';

export function Pager() {
  const [{ page }, update] = useAppState(listState, ['page']);
  return <button onClick={() => update({ page: page + 1 })}>Next</button>;
}
```

On `/products?page=3`, `page` is `3`. On `/products?page=abc` it is the default, `1`. A click replaces the URL with `/products?page=4`.

## Places

| Definer              | Where the value lives                              | How long it lasts            | Read by the server |
| -------------------- | -------------------------------------------------- | ---------------------------- | ------------------ |
| `definePageState`    | the search params, the history entry, the fragment | as long as the history entry | the search params  |
| `defineLocalState`   | `localStorage`                                     | until cleared, in every tab  | no                 |
| `defineSessionState` | `sessionStorage`                                   | until the tab closes         | no                 |
| `defineCookieState`  | a cookie                                           | 400 days, in every tab       | yes                |
| `defineMemoryState`  | JavaScript memory                                  | until the page reloads       | no                 |

## Rules

- A state has one definition. Declare it in a module that both the server and the browser import, and pass values, never the definition, from a Server Component to a Client Component.
- Values from outside are read once, through the fields. A stale URL, a row an older version stored or a corrupt cookie reads as the defaults, field by field, and never makes a render throw.
- A mistake in the code is refused by name: a field a place cannot hold, a `version` without `migrate`, a key the state does not have. The error starts with the API that refused it.
- There is no provider. Each definition has one store, created the first time a component reads it.
- A key is a global name within its place. Two definitions of the same place and key share one store, and the second one's fields are ignored, because a module evaluated again by HMR registers its key again.

## What it does not own

- Declaring fields: `@k8ordo/field`.
- The pathname, the base path and intercepting navigations: `@k8ordo/router` or `@k8ordo/framework`.
- Showing a visitor why a value was refused: a GET form whose fields are a page state's `url` declaration (`@k8ordo/form`).
- Secrets: the browser writes a cookie state, so it is never `HttpOnly`.
- Getting the request on the server: hand it to `StateSeed`, or let `@k8ordo/framework` do it.

## Reference

- [Page state](references/page-state.md): `definePageState`, `parseUrl` and `href`
- [Storage state](references/storage-state.md): `defineLocalState`, `defineSessionState`, `inlineRead`, and `version` with `migrate`
- [Cookie state](references/cookie-state.md): `defineCookieState`, `parseCookies` and `cookie`
- [Memory state](references/memory-state.md): `defineMemoryState`
- [useAppState](references/use-app-state.md): the hook, `update` and the handle it returns
- [Server rendering](references/server-rendering.md): `StateSeed`, `@k8ordo/framework` and Next.js
- [Fields](references/fields.md): what each place accepts, and the errors for what it refuses
- [Testing](references/testing.md): `mountPageUrl` and `resetState`
