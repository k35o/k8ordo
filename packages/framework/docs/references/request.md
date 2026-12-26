# Request

Server mode only. Reading the request, writing the response, guards and Server Actions, all from `@k8ordo/framework/server`.

A request runs in phases: a guard, then a `route.ts` or a Server Action, then the render. Every phase reads the request. Only a guard, a `route.ts` and a Server Action write the response: a page is a render. Every function throws outside a request.

## `guard.ts`

```ts title="src/routes/members/guard.ts"
import type { Guard } from '@k8ordo/framework/server';
import { cookies } from '@k8ordo/framework/server';

const guard: Guard<'/members'> = () => {
  if (!cookies().has('session')) {
    return new Response('Sign in first.', { status: 401 });
  }
};

export default guard;
```

Runs before whatever answers below its directory.

### Behavior

- It runs after the params declarations matched, and before the Server Action and the render. Outer guards run first, one at a time; one that ends the request leaves the inner ones unrun.
- The root guard also runs for a URL nothing answers.
- A `redirect.ts` is answered before any guard.
- It ends the request by returning a `Response`, with `redirect()` (`303`), or with `notFound()` (the nearest not-found, under 404). Returning nothing lets the request through. There is no `next()`.
- A client navigation's payload request is handed to the guard as the page's own `GET`, at the page's URL. A `redirect()` answering it is sent as a payload naming the target, under `200`, with the cookies and headers written before it, and the client navigation follows it before its URL commits.
- `context` is `{ request, params }`, the params as strings.

### Errors

- `guard.ts: a guard ends the request with redirect() or notFound(), or by returning a Response, and returns nothing to let it through` (`TypeError`)

## `cookies`

```ts
function cookies(): Cookies;
```

The request's cookies, with the writes made earlier in the same request laid over them.

| Method                       | Description                                    |
| ---------------------------- | ---------------------------------------------- |
| `get(name)`                  | The value, or `undefined`.                     |
| `has(name)`                  | Whether the cookie is there.                   |
| `set(name, value, options?)` | Writes a `Set-Cookie` line. Not in the render. |
| `delete(name, scope?)`       | Expires the cookie. Not in the render.         |

### `CookieOptions`

| Option     | Default                                                                 |
| ---------- | ----------------------------------------------------------------------- |
| `path`     | `'/'`                                                                   |
| `domain`   | none                                                                    |
| `maxAge`   | none. Seconds; `0` expires it now.                                      |
| `expires`  | none                                                                    |
| `httpOnly` | `true`                                                                  |
| `secure`   | `true`, except over plain `http` to `localhost`, `127.0.0.1` or `[::1]` |
| `sameSite` | `'lax'`. `'none'` must be `secure`.                                     |

### Behavior

- A guard's write is what a Server Action and the render read.
- Setting a cookie twice at the same name, path and domain sends one line, the last.
- Values are written with `encodeURIComponent` and read with `decodeURIComponent` where they decode.
- A `@k8ordo/state` cookie state reads them with `def.parseCookies(cookies())`.

### Errors

- `cookies().set: a page is a render, and a render does not write the response — set the cookie "theme" from a guard.ts, a route.ts or a Server Action` (and `delete`)
- ``cookies().set: "a b" cannot be a cookie name — use letters, digits and !#$%&'*+-.^_`|~`` (`TypeError`)
- `cookies().set: a cookie with sameSite "none" has to be secure` (`TypeError`)
- `cookies() needs a request — call it while one is answered: from a guard.ts, a route.ts, a Server Action, or a layout or page`

## `requestHeaders`

```ts
function requestHeaders(): Headers;
```

The request's headers as they arrived, in any phase.

## `responseHeaders`

```ts
function responseHeaders(): Headers;
```

Headers added to whatever answers the request. A header the answer already carries is replaced.

### Errors

- `responseHeaders() belongs to what answers the request, and a page is a render — call it from a guard.ts, a route.ts or a Server Action`
- `responseHeaders(): the Content-Security-Policy is the framework's — add sources to it with framework({ csp }) in vite.config.ts`

## `redirect`

```ts
function redirect(to: string): never;
```

Ends the request with a redirect. The lines after it never run, and the cookies and headers written before it go out with it.

- `to` is a URL sent as given. Build it with `href()`, or `withBase()` for a path outside the table. `@k8ordo/lint`'s `router` preset reports a path written here as a string.
- From a guard or a `route.ts`, the answer is `303`. A guard answering a client navigation's payload request sends a payload naming the target instead, and the navigation follows it.
- From a Server Action, a form posted without JavaScript gets `303`, and the client runtime navigates for one it posted.

### Errors

- `redirect: it ends what answers the request, and a page is a render — redirect from a guard.ts, a route.ts or a Server Action, or answer the URL with a redirect.ts (it was asked for /login)`

## `waitUntil`

```ts
function waitUntil(promise: Promise<unknown>): void;
```

Keeps the host running until `promise` settles, after the answer is sent. It runs nothing: the work has already started.

- Allowed in every phase, the render included.
- A rejection is logged once, as `k8ordo: waitUntil() of GET /path failed`. The host never sees it.
- `serve` and `node dist/server.js` wait for it before they stop. On Vercel it needs `@vercel/functions` installed. With no host, as under `vite dev`, nothing more happens.

## `nonce`

The nonce this answer's inline scripts carry. See [CSP](csp.md).

## `cached`

```ts
function cached<Args extends readonly CacheArgument[], Value>(
  load: (...args: Args) => Value | Promise<Value>,
  options: { maxAge: number },
): Cached<Args, Value>;
```

Keeps what `load` answers and hands it to every request: the same arguments get the same answer until it is `maxAge` seconds old.

```ts title="src/lib/products.ts"
import { cached } from '@k8ordo/framework/server';

export const productOf = cached((id: number) => db.products.find(id), {
  maxAge: 60,
});
```

```ts title="src/lib/product-actions.ts"
'use server';

export async function renameProduct(id: number, formData: FormData) {
  await db.products.rename(id, String(formData.get('name')));
  productOf.forget(id);
}
```

- Call it at the top of a module. The answers live in the function it returns.
- `.forget(...args)` forgets the answer for those arguments, and `.forgetAll()` every one. Forget after the write, so the page an action renders again reads the new value.
- An argument is a string, a number, a bigint, a boolean, `null` or `undefined`.
- Everyone gets the same answer. Pass what differs between visitors, their locale and their id included, as an argument, and check who may read it outside.
- Every caller holds the same object: do not change what it answers.
- Calls made while an answer loads wait for that one load. A rejection is not kept.
- The answers are in the process's memory, the 1000 used last for each function. Another instance of the server has its own, and hears of no `forget` but its own: until `maxAge`, it may answer the value from before the write. Set `maxAge` to how long that is acceptable.
- A page's HTML is never kept: it carries the request's nonce. To load something once per request, use React's `cache`.

### Errors

- `cookies() belongs to one request, and what cached() keeps is handed to every visitor — read it before the call, and pass what it says as an argument` (and `requestHeaders()`, `responseHeaders()`, `nonce()`, `waitUntil()`, `the current locale`)
- `cached: argument 1 is an object, which says nothing to look an answer up by — pass the values it is told apart by, such as its id` (`TypeError`)
- `cached: maxAge is the seconds an answer is kept, a number above 0 — got 0` (`TypeError`)

## Server Actions

A `'use server'` module, kept in `src/lib/`.

```ts title="src/lib/talk-actions.ts"
'use server';

import { href } from '@k8ordo/framework';
import { redirect } from '@k8ordo/framework/server';

export async function createTalk(formData: FormData) {
  const talk = await saveTalk(formData);
  redirect(href('/talks/:id', { id: talk.id }));
}
```

- A `POST` whose `Origin` is not the request URL's host gets `403 cross-origin action` before anything runs. A proxy in front must pass the public host.
- A body longer than `framework({ actionBodyLimit })`, a mebibyte unless set, is answered `413 request body too large` before the action runs, and is not read past the limit. Raise it for a form that takes files, below what the host itself accepts. A `route.ts` reads its own body, and limits it itself.
- What answers an action other than a page — the `403` and `413` above, a guard's `Response` — rejects the call in the browser: `framework: a Server Action was answered 413, with no payload`.
- An action runs in the posted page's context: its params declarations, and the locale `[locale]` accepted.
- An action uses the same request API as a guard. Calling it renders the page again, and both come back in one round trip.
- Without JavaScript the form posts as a document, and the page is rendered again, or `303` after `redirect()`. `useActionState` keeps its state either way.
- Keep secrets in `*.server.ts` modules that `import 'server-only'`. A client module importing one fails the build.

## The state seed

Under a server, every page carries the request's search and its cookies named `k8ordo-state.*`, so `@k8ordo/state`'s page and cookie states render the visitor's values from the first render. No other cookie is sent to the browser.

## Types

| Type                  | Description                                                     |
| --------------------- | --------------------------------------------------------------- |
| `Guard<P>`            | `(context: GuardContext<P>) => Response \| void \| Promise<…>`. |
| `GuardContext<P>`     | `{ request, params }`, the params as strings.                   |
| `Cookies`             | `{ get, has, set, delete }`.                                    |
| `CookieOptions`       | The options of `set`.                                           |
| `CookieScope`         | `{ path?, domain? }`, for `delete`.                             |
| `HandlerContext`      | `{ waitUntil? }`, the handler's second argument.                |
| `Cached<Args, Value>` | The function `cached` returns, with `forget` and `forgetAll`.   |
| `CachedOptions`       | `{ maxAge }`.                                                   |
| `CacheArgument`       | What an argument of a cached function may be.                   |
