# Cookie state

State kept in a cookie that the browser writes and the server reads, so a preference renders on the server without the default showing first.

## `defineCookieState`

```ts
function defineCookieState<const Fields extends StoredFields>(
  key: string,
  options: { fields: Fields; version?: number; migrate?: Migrate<Fields> },
): CookieState<Fields>;
```

Declares state kept in the cookie `k8ordo-state.<key>`.

### Parameters

| Name              | Type           | Description                                                                        |
| ----------------- | -------------- | ---------------------------------------------------------------------------------- |
| `key`             | `string`       | Names the store and the cookie. Use letters, digits and ``!#$%&'*+-.^_`\|~``.      |
| `options.fields`  | `StoredFields` | The fields the state holds.                                                        |
| `options.version` | `number`       | As in [storage state](storage-state.md#versions). Give it together with `migrate`. |
| `options.migrate` | `function`     | As in [storage state](storage-state.md#versions).                                  |

### Returns

A `CookieState`: `key`, `fields`, `cookieName` (`k8ordo-state.<key>`), and the server functions `parseCookies` and `cookie` below.

### Behavior

- The browser writes the cookie with the Cookie Store API, as `Path=/`, `SameSite=Lax` and a lifetime of 400 days renewed on every write. `Lax` keeps the cookie on the first request that arrives from another site. The API always adds `Secure`.
- The cookie is read from `document.cookie`, through the fields. Corrupt JSON reads as the defaults, and a field an older version wrote as that field's default.
- An update shows on the next render. Writes go out one at a time, and each re-reads the cookie and lays its update over it, so two quick updates never undo each other.
- A `change` event, from another tab or from a `Set-Cookie` response, reads the cookie again. While the state's own write is in flight, the event waits until the write ends.
- On the server and while hydrating, the state reads the request's cookie when it is seeded (see [Server rendering](server-rendering.md)), so the first render already shows the visitor's value. Without a seed it renders the defaults and shows the cookie after hydration.
- The browser writes the cookie, so it is never `HttpOnly`. Keep secrets out of it.

### Errors

- `defineCookieState: "<key>" cannot name a cookie — use letters, digits and !#$%&'*+-.^_`|~` (`TypeError`, when the definition is created).
- The `version` and `migrate` errors of [`defineLocalState`](storage-state.md#errors), with `defineCookieState:` in front.
- A field the place cannot hold: see [Fields](fields.md#errors).

An update's handle rejects with the error `cookieStore.set()` gives, such as a `TypeError` for a cookie over 4,096 bytes. The value stays on screen.

### Example

```ts title="src/state.ts"
import { field } from '@k8ordo/field';
import { defineCookieState } from '@k8ordo/state';

export const sidebarState = defineCookieState('sidebar', {
  fields: { collapsed: field.boolean() },
});
```

## `parseCookies`

```ts
parseCookies(cookies: { get(name: string): string | undefined }): Values;
```

Reads the state out of a request's cookies, the way the browser reads it. Use it in a Server Component, a guard, a route handler or a Server Action.

### Parameters

| Name      | Type     | Description                                                                                                                                       |
| --------- | -------- | ------------------------------------------------------------------------------------------------------------------------------------------------- |
| `cookies` | `object` | Anything whose `get(name)` returns a cookie's decoded value: `@k8ordo/framework`'s `cookies()`, a `Map`, or a wrapper over Next.js's `cookies()`. |

### Returns

The state's values. An absent or corrupt cookie gives the defaults.

### Behavior

- A cookie from an older version goes through `migrate`. The server never writes it back.
- When `migrate` throws, it gives the defaults and logs the error with `console.error`.

### Example

```ts
const { collapsed } = sidebarState.parseCookies(cookies());
```

Over Next.js's `cookies()`:

```ts
const store = await cookies();
const { collapsed } = sidebarState.parseCookies({
  get: (name) => store.get(name)?.value,
});
```

## `cookie`

```ts
cookie(
  patch: Partial<Values>,
  current: { get(name: string): string | undefined },
): readonly [name: string, value: string, options: CookieOptions];
```

Returns the arguments a server's cookie API takes to write the state, for a Server Action or a route handler.

### Parameters

| Name      | Type     | Description                                               |
| --------- | -------- | --------------------------------------------------------- |
| `patch`   | `object` | The values to change.                                     |
| `current` | `object` | The request's cookies, read as `parseCookies` reads them. |

### Returns

`[cookieName, value, { path: '/', sameSite: 'lax', maxAge: 34560000, httpOnly: false }]`. The value is JSON, left for the server's API to encode. `httpOnly` is `false` because the browser has to read the cookie back.

### Behavior

The patch is laid over the values the request's cookie holds, and the result is read through the fields, so the fields the patch leaves out keep the visitor's values.

### Errors

- `cookie: "<key>" has no field "<field>"` (`TypeError`), for a key the state does not have.
- `cookie: the migrate of "<key>" threw on the cookie k8ordo-state.<key>, which is left as it is rather than written over`, when `migrate` cannot read the cookie.

### Example

```ts title="src/lib/actions.ts"
'use server';

import { cookies } from '@k8ordo/framework/server';

import { sidebarState } from '../state';

export async function collapseSidebar() {
  cookies().set(...sidebarState.cookie({ collapsed: true }, cookies()));
}
```

## Types

| Type                  | What it is                             |
| --------------------- | -------------------------------------- |
| `CookieState<Fields>` | What `defineCookieState` returns.      |
| `FieldValues<Fields>` | The values of a cookie state's fields. |
