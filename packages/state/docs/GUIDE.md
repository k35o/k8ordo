# @k8ordo/state

Declare state by where it lives. A definition names a place — the URL, the
history entry, localStorage, sessionStorage, a cookie, memory — and each
boundary place (URL, entry, Web Storage, cookie) declares its fields once,
with `@k8ordo/field`'s `field`; that declaration derives everything else: the
server-side read, canonical link building, salvage of stale data, and a
client subscription with exact per-key change detection. Memory never
crosses a boundary, so it is a typed box with no fields.

Like every k8ordo package it assumes React 19 and Server Components, uses only
what has reached Baseline newly available, and ships no polyfills or legacy
fallbacks. The Navigation API reached Baseline in January 2026; this package
treats it as simply present.

## The places

| definition                  | lives in            | survives                 | shared with           | server                                         |
| --------------------------- | ------------------- | ------------------------ | --------------------- | ---------------------------------------------- |
| `definePageState` — `url`   | searchParams        | back/forward, sharing    | anyone given the URL  | reads, where the router passes the search      |
| `definePageState` — `entry` | history entry state | back/forward, reload     | that tab's entry      | —                                              |
| `definePageState` — `hash`  | the URL's fragment  | back/forward, sharing    | anyone given the URL  | —                                              |
| `defineLocalState`          | localStorage        | until deleted            | every tab, one device | —                                              |
| `defineSessionState`        | sessionStorage      | reload, until tab closes | that tab              | —                                              |
| `defineCookieState`         | a cookie            | 400 days from last write | every tab, one device | reads, where the page receives request cookies |
| `defineMemoryState`         | the JS runtime      | until reload             | that tab              | —                                              |

`url` and `entry` are the two faces of one history entry — one visible and
shareable, one hidden — which is why they share a definition and update
atomically. `hash` is the rest of that entry's URL, and travels with them. Web Storage, cookies and memory are app-scope, not page-scope,
which is why they are their own kinds: the grouping difference is real, so
the API makes it visible. sessionStorage is localStorage's per-tab twin,
built the same way: it survives a reload of the tab — unlike memory — and
goes when the tab does, seen by no other tab — unlike localStorage. A
cookie and localStorage hold the same kind of thing — a preference of
whoever uses the device — and differ in who can read it: every request
carries the cookie, so the server renders the real value instead of the
default.

```ts
import { field } from '@k8ordo/field';
import {
  defineCookieState,
  defineLocalState,
  defineMemoryState,
  definePageState,
  defineSessionState,
} from '@k8ordo/state';

// Page state: colocate with the feature that owns it.
export const listState = definePageState('product-list', {
  url: {
    q: field.string(),
    page: field.integer({ min: 1, default: 1 }),
    inStock: field.boolean(),
    tags: field.list(field.enum(['sale', 'new'])),
  },
  entry: {
    expanded: field.list(field.string()),
  },
});

// App state: lives in a shared module.
export const prefs = defineLocalState('prefs', {
  fields: { view: field.enum(['grid', 'table'], { default: 'grid' }) },
});

// This tab's visit: kept through a reload, gone with the tab.
export const notices = defineSessionState('notices', {
  fields: { dismissed: field.list(field.string()) },
});

// A preference the server renders: every request carries it.
export const density = defineCookieState('density', {
  fields: {
    density: field.enum(['comfortable', 'compact'], { default: 'comfortable' }),
  },
});

// A typed shared box. No fields: these values never cross a boundary,
// so there is nothing to re-validate — the typed update is the only writer.
// Treat the values as immutable: replace fields through update(); a nested
// reference mutated in place bypasses change detection.
export const debugPanel = defineMemoryState('debug-panel', {
  initial: { open: false },
});
```

Fields appear exactly where data comes back across a boundary — URL strings
a user can edit, Web Storage or cookie JSON older code wrote, entry state a
session restore revived — and every field tolerates absence: an absent value
reads as the field's default, the `default` it declares or else its kind's
empty value — `''` for text, `false` for a boolean, `[]` for a list — and
`undefined` for a kind that has none, which its type then includes. A
definition exposes what it was given: a page state's `url`, `entry` and
`hash`, a local, session or cookie state's `fields`, so a prop that carries
the values is typed `ValuesOf<typeof listState.url>`.

The first argument is the state's identity: the Web Storage key (`k8ordo-state:<key>` in localStorage or
sessionStorage, exposed as the definition's `storageKey`), the cookie name (`k8ordo-state.<key>`, exposed as
`cookieName` — a cookie name is an HTTP token, so a cookie key is refused at
module load when it holds anything but letters, digits and ``!#$%&'*+-.^_`|~``),
the entry-state namespace, and the store-registry slot. Renaming it renames
the data — and the key must be app-unique per kind: two definitions of the
same kind sharing a key silently share one store (and, for local, session
and cookie state, one stored row). Different kinds never collide: a local and
a session definition under the same key are two places. The module system
cannot enforce this, so treat the key like a global name.

**Fields are `@k8ordo/field` declarations.** `field` is imported from
`@k8ordo/field` (this package exports none), and that package's guide lists
every kind, its options and how a value is read: the way an `<input>` of its
kind reads it, a date as its string, no transform, no union, no `null` and no
check across two fields. A state takes every kind but the two only a form's
controls hold, and none of a form's options:

- `field.password()` and `field.file()` are refused, in every place.
- `required` is refused: a state reads an absent value as its default and
  never refuses one.
- `messages` is taken in `url` only, where a GET form whose fields are the url
  declaration shows them (see GET forms with @k8ordo/form below). Anywhere
  else nothing shows a visitor a refusal, so it is refused.

Each is a type error where the declaration is written literally, and throws
when the definition is made, naming the place and the field:

```
definePageState: url field "secret" is a password, which a state never holds
```

**A declaration reads back what it writes.** `update()` reads the merged
values through the fields before anything is written: a value its field
refuses — `update({ page: 0 })` on `min: 1` — lands on its default, exactly
as `?page=0` would, and any value a field accepted reads back unchanged, in
the URL as in JSON or a history entry. A url value is written in the one
spelling it is read in, a list as repeated params (`?tags=sale&tags=new`).

**A place holds what it can spell.** A url field is one of the kinds above
that a string spells, or a list of one. An object has no URL spelling, and a
list with a `default` could never write `[]` — an absent param and an empty
list are the same URL — so both are refused when the definition is made,
naming the field:

```
definePageState: url field "tags" is a list with a default — an absent param and an empty list are the same URL, so its default is always []
```

`hash` is one field of a kind a string spells, never a list or an object.
Entry, local, session and cookie values keep their shape, so they hold every
kind, a `field.object()` and a list with a `default` included.

## The fragment — one value

A fragment is one string, so `hash` takes one field for one value, not an
object of fields, and that value is the field `hash` of the state:

```tsx
export const deckState = definePageState('deck', {
  url: { mode: field.enum(['view', 'present'], { default: 'view' }) },
  hash: field.integer({ min: 1, default: 1 }),
});

const [{ hash, mode }, update] = useAppState(deckState);
// /slides/intro#3        → hash === 3
update({ hash: 4 }); //    → /slides/intro#4
deckState.href(href('/slides/:slug', { slug: 'intro' }), { hash: 4 });
// '/slides/intro#4'
```

It follows the url slot's rules: one field of a kind a string spells, the
default is written as no fragment at all, `replace` is the default and
`{ history: 'push' }` adds an entry, and a run of writes is thinned out. The
value is percent-encoded on the way out, so any string is one value. What
differs:

- **A fragment the field refuses is not this state's.** The browser gives a
  fragment a meaning of its own — the element with that id — so `#main`
  under the field above reads as the default, `1`, and stays in the URL:
  writing the default changes nothing, and a write to `url` or `entry` keeps
  it. A visitor following an in-page link moves the value back to its
  default the same way. Only a value other than the default replaces it.
- **The name is taken.** A `url` or `entry` field named `hash` beside a
  `hash` slot is refused when the definition is made, and by the types.
- **The server never sees it.** A fragment is not sent, so the server render
  and the hydration render show the default, in every mode; there is no
  `parseHash`.
- **Setting a fragment needs no router.** It is a move within the document,
  which the browser makes on its own, without scrolling unless an element
  has that id. Going back to the default drops the fragment, and that is a
  navigation the platform loads a document for unless something intercepts
  it — `@k8ordo/router` does. A router that leaves every `hashChange` to the
  browser reloads the page there in WebKit, which flags that move too.

## When a stored shape changes

A localStorage row or a cookie outlives the code that wrote it. On its own, a
row written before the fields changed salvages field by field: every field
the declaration still accepts keeps its value and the rest land on their defaults — right for
an added field or a tightened constraint, wrong for a renamed field or a
changed meaning, which reset without a word. For those, give
`defineLocalState` or `defineCookieState` a `version` and a `migrate` beside
its `fields` — the two together, since one without the other is refused
(`defineLocalState: "prefs" has a version but no migrate`):

```ts
export const prefs = defineLocalState('prefs', {
  fields: {
    view: field.enum(['grid', 'table'], { default: 'grid' }),
    pageSize: field.integer({ min: 1, default: 20 }),
  },
  version: 1,
  // Rows from before the version stored { layout: 'list' | 'cards' }.
  migrate: (old) => ({
    view: old['layout'] === 'list' ? 'table' : 'grid',
    pageSize: old['pageSize'],
  }),
});
```

- **A versioned row is `[version, values]`.** A row with no version — written
  before the definition declared one — reads as version `0`, so a definition
  adopts a version when its shape first changes and migrates its existing
  rows from `0`. Raise the version on the next change and branch on
  `migrate`'s second argument, `fromVersion`.
- **Older rows are migrated, then read, then written back.** A row older than
  `version` goes through `migrate(old, fromVersion)` and then through the
  fields, field by field like any read: `migrate` returns the fields' keys
  (another key is a type error) with whatever values it has — hand old
  values over as they are, and the fields refuse what does not fit. The
  browser store writes the result back in the current version. The server's
  `parseCookies` migrates too but never writes (a page cannot answer with
  `Set-Cookie`); the browser writes back after hydration, and both read the
  same values, so nothing flashes.
- **A newer row is left alone.** A row a newer version wrote — a tab that
  loaded the next deploy first — is salvaged without `migrate` and never
  written back, so it stays the newer tab's.
- **A throwing `migrate` loses nothing, and says so.** It reads as nothing
  stored: the defaults show, and the error is reported — handed to
  `reportError` in the browser inside an error that names the key and the
  row (`useAppState: the migrate of "prefs" threw on the localStorage row
  k8ordo-state:prefs, …`, what `migrate` threw as its `cause`), so
  `window`'s `error` event and error monitoring see it, and logged with the
  key by `parseCookies` on the server. The row stays as it was for a fixed
  `migrate` to try again: an `update()` writes nothing over it and rejects
  its handle with an error of the same kind (`update: the migrate of …`), while the value it set stays in memory until the next load, and a
  server's `cookie()` throws instead of returning a value to write.
- **Adopting a version changes the row's shape.** A tab still running code
  from before reads `[version, values]` as nothing stored until it reloads.
- **`inlineRead()` hands out only the current version.** Neither the fields
  nor `migrate` can run before a module loads, so a row of any other version
  evaluates to `null` until a store has migrated it.
- **Without the option, nothing changes:** a row is the bare values object,
  salvaged field by field. `defineSessionState` takes no version — its rows
  go with the tab, and salvage covers the rare one kept open across a deploy.

## The shape of it

```
shared    definePageState / defineLocalState / defineSessionState
          defineCookieState / defineMemoryState — no 'use client'
            ↓ import                              ↓ import
server    listState.parseUrl(searchParams)     client    useAppState(def, ['q', 'page'])
          density.parseCookies(cookies())                → [state, update]
          listState.href('/products', {...})
          RSC, Server Action
```

A definition is pure data — declarations (or a memory state's initial values)
and pure functions. No store lives inside it, so a Server Component imports it
without creating server-side mutable state. The live store exists only in
the browser, created lazily by the first `useAppState`, keyed by the
definition's string key (which is what lets state survive HMR re-evaluation
of the definition module). There is no Provider: the stores mirror
browser-wide singletons — the URL, the history entry, Web Storage, the
cookie jar — so there is nothing to scope.

## Server — read, seed, and build links

`parseUrl` reads the url slot wherever a router hands a page its search, and
`StateSeed` hands the same search to the states rendered below it, so their
first render — the server's, and the browser's hydration of the HTML it
wrote — shows the request's values rather than the defaults. For example
Next.js:

```tsx
import { StateSeed } from '@k8ordo/state';

export default async function Page({ searchParams }: PageProps<'/products'>) {
  const search = await searchParams;
  const url = listState.parseUrl(search);
  //    ^ { q: string; page: number; inStock: boolean; tags: ('sale' | 'new')[] }
  //      typed, defaults applied

  const products = await fetchProducts(url);
  return (
    <StateSeed search={search}>
      <Filters />
      <ProductList products={products} />
      <a href={listState.href('/products', { ...url, page: url.page + 1 })}>
        next
      </a>
    </StateSeed>
  );
}
```

`Filters` calls `useAppState(listState)` and is handed nothing: every page
state below a `StateSeed` reads the search it was given. Render it in a
Server Component — the search crosses to the browser as a string, and
nothing else of the request does.

**Under `@k8ordo/framework`'s server mode the framework seeds every page
itself**: the request's search, and the cookies a cookie state wrote. The
application renders no `StateSeed` there, and a page reads the search on the
server only to fetch by it. **Such a page says what of the search it
reads.** A page
exports the url declaration it reads, and receives that slot, parsed, as
`search`:

```tsx
// src/routes/products/page.tsx
import type { PageProps } from '@k8ordo/framework';

import { listState } from '../../state';

export const search = listState.url;

export default async function ProductsPage({ search }: PageProps<'/products'>) {
  //                                          ^ { q: string; page: number; … }
  const products = await fetchProducts(search);
  return <ProductList products={products} />;
}
```

The framework reads it the way `parseUrl` does — defaults applied, a
refused field salvaged — and, because the page is rendered for the search it
was given, a navigation that moves the search loads that page again: a GET
form, a link, or a url `update()`. That load is a state change otherwise — no
scroll, no focus reset, nothing remounts — and `update().finished` settles
once the page is on screen with the new search. Going back or forward to
another search of the page loads it again too, and once it is on screen the
viewport returns to where that entry was left. The router's usual shortcut,
a same-pathname navigation that loads nothing, still holds for every page
that did not declare `search`, and for a search that did not move.

A page that does not export `search` is never handed the search, and neither
is a layout: the pathname axis is the router's. Its states still render the
request's values on the server, from the seed. Static mode refuses the
export and seeds nothing: a file is the same whatever the search holds, so
its url slot renders the defaults and the live URL takes over one render
after hydration. Building links is unaffected — `href` is pure and runs anywhere,
including in a Server Component.

`href` is pure: unspecified fields mean their default, and default values are
omitted from the query, so every link is canonical and as short as it can be.
What it is handed is the URL the router built, not a path of its own — see
[Links on the router's URL](#links-on-the-routers-url).

## Cookie state — preferences the server renders

localStorage never reaches the server, so a preference kept there renders its
default on the server and flips to the real value after hydration. A cookie
goes with every request, so where the request's cookies seed the render, a
cookie state renders its values from the first render and the default never
flashes. `@k8ordo/framework`'s server mode seeds them by itself; elsewhere
`StateSeed` does. Which preference belongs in a cookie,
which in local state and which in neither (the language) is set out once,
in `@k8ordo/framework`'s guide
(`node_modules/@k8ordo/framework/docs/GUIDE.md`, "Preferences").

```tsx
// app/layout.tsx — Next.js
import { StateSeed } from '@k8ordo/state';
import { cookies } from 'next/headers';
import type { ReactNode } from 'react';

export default async function RootLayout({
  children,
}: {
  children: ReactNode;
}) {
  return (
    <html lang="en">
      <body>
        <StateSeed cookies={await cookies()}>{children}</StateSeed>
      </body>
    </html>
  );
}
```

```tsx
// src/components/shell.tsx
'use client';
import { useAppState } from '@k8ordo/state';
import type { ReactNode } from 'react';

import { density } from '../state';

export function Shell({ children }: { children: ReactNode }) {
  const [values, update] = useAppState(density);
  // …
}
```

- **One cookie per definition.** The values are one cookie named
  `k8ordo-state.<key>` (`cookieName`), holding the percent-encoded JSON of the
  declared fields. `parseCookies(cookies)` takes anything whose `get(name)`
  returns a cookie's percent-decoded value — in `@k8ordo/framework`'s
  server mode, its `cookies()` — and salvages field by field like every other read: absent, corrupt
  or refused values land on their defaults. Next.js's `cookies()` gets a
  `{ name, value }` object, so hand it over as
  `density.parseCookies({ get: (name) => store.get(name)?.value })`, where
  `store` is `await cookies()`.
- **Seed once, high up.** A `StateSeed` seeds every state rendered below
  it, so one around the root layout's children covers every page, and a
  page's own `StateSeed search` adds the search to what the layout's seeded.
  It takes anything that lists the request's cookies as `getAll()` —
  Next.js's `await cookies()` as it is — and only the ones whose names start
  with `k8ordo-state.` go into the page: a session cookie stays on the
  server. In Next.js, `cookies()` renders the route per request, so a site
  that keeps other routes static wraps only the part that renders a cookie
  state.
- **Without the request, it is local state.** In static mode there is no
  request: the server render shows the defaults and hydration takes the
  cookie over, exactly as localStorage does.
- **The browser writes it with the Cookie Store API** (Baseline since Firefox
  140 shipped it in June 2025): `Path=/`, `SameSite=Lax`, `Max-Age` of 400
  days — the longest a browser keeps a cookie — renewed by every write, and
  `Secure`, which the API always sets, so the page must be on HTTPS —
  Chromium and Firefox also keep it on `http://localhost`, but Safari drops a
  `Secure` cookie there, so develop over HTTPS to see it persist in Safari.
  `Lax` rather than the API's default `Strict` is what makes the
  first request from a link on another site carry the cookie; under `Strict`
  the server would render the defaults exactly there. A read is synchronous
  (`document.cookie`), because a render cannot wait for the API's promise.
- **Tabs agree.** The API's `change` event reaches every open tab, and it
  reports a cookie a server response set as well as one a script wrote.
- **Keep it small.** Every byte rides every request, and a cookie over 4 KB
  (name and value together) is refused: the handle rejects with the API's
  `TypeError` while the rendered value stays, as with a full localStorage.

**Not a secret.** A cookie the browser writes can never be `HttpOnly`: any
script on the page reads and rewrites it, and a visitor can edit it as freely
as a URL. Keep sessions, tokens and anything else that must not leak or be
forged out of it — and on the server, treat what `parseCookies` returns as
input, which is why it is read through the fields before you see it.

**Cookies the server writes are a different tool.** A page is a render and
never writes the response; in server mode the framework's
`cookies()` writes cookies from the places that answer a request — `guard.ts`,
`route.ts` and Server Actions. That is where a session cookie belongs, as
`HttpOnly`, and this package never sees it. The same `cookies()` can also
write a cookie state, for a form that sets a preference without JavaScript,
say: `cookie(patch, current)` returns the name, the value and the options,
to spread into `set`.

```ts
// src/lib/actions.ts
'use server';
import { cookies } from '@k8ordo/framework/server';

import { density } from '../state';

export async function compact() {
  cookies().set(...density.cookie({ density: 'compact' }, cookies()));
}
```

- **It writes what `update()` would.** `patch` goes over the values the
  request's cookie holds — `current` is read the way `parseCookies` reads
  it — so a field the patch leaves out keeps what the visitor saved, and the
  result is read as the fields declare. A field the definition does not
  declare throws, as it does in `update()`. To go back to every default,
  delete the cookie: `cookies().delete(density.cookieName)`.
- **The options are the browser store's attributes.** `Path=/`,
  `SameSite=Lax`, a `Max-Age` of 400 days, and `httpOnly: false`: an
  `HttpOnly` cookie is one the browser store can no longer see. Open tabs
  take the new values in through the `change` event.
- **The value is the JSON, unencoded.** `cookies().set` percent-encodes it on
  its way out (so does Next.js's), which is the one encoding `parseCookies`
  expects undone. Writing a `Set-Cookie` header by hand, pass the value
  through `encodeURIComponent` yourself — once.
- **A cookie `migrate` cannot read is never written over.** `cookie()` throws,
  naming the key, with `migrate`'s error as its `cause` — the refusal a
  browser `update()` makes ([When a stored shape changes](#when-a-stored-shape-changes)).

Under Next.js, hand `current` over as `parseCookies` takes it:

```ts
const store = await cookies();
store.set(
  ...density.cookie(
    { density: 'compact' },
    {
      get: (name) => store.get(name)?.value,
    },
  ),
);
```

## Client — subscribe and update

```tsx
// src/components/filters.tsx
'use client';
import { useAppState } from '@k8ordo/state';

import { listState, prefs } from '../state';

export function Filters() {
  const [{ q, page, expanded }, update] = useAppState(listState);
  const [{ view }, updatePrefs] = useAppState(prefs, ['view']);

  return (
    <>
      <p>{q === '' ? 'all products' : `searching “${q}”`}</p>
      <button
        type="button"
        onClick={() => update({ page: page + 1 }, { history: 'push' })}
      >
        next page
      </button>
      <button type="button" onClick={() => updatePrefs({ view: 'table' })}>
        table view
      </button>
    </>
  );
}
```

The hook is the same for every kind. State is the flat merge of a page
definition's two slots — moving a field between `url` and `entry` changes the
definition and nothing at the call sites. A field is declared the same in
either slot, as long as a URL can hold it: an object, or a list with a
`default`, stays in `entry`.

## Updates

`update()` applies synchronously — the next render sees the new value — and
returns the Navigation API's own shape, an object holding two promises:

```ts
const { committed, finished } = update({ page: 2 });
// committed: the write is in its home
// finished:  whatever the router did after the write is done
```

Ignoring the handle is the normal case and trips no floating-promise lint.
Code that has to wait for the write awaits `finished`:

```tsx
const onNext = async () => {
  await update({ page: 2 }).finished;
  heading.current?.focus();
};
```

An async action — `startTransition(async …)`, `useTransition`'s included, or
`@k8ordo/ui`'s `Button` `action` — can await it the same way. Under
`@k8ordo/router` a url update issued while another page is still loading is a
page change, and a page change never joins the action, so `finished` settles
once that page is on screen rather than waiting for the action to end.

A navigation overtaken by a later one — another page state's write from the
same handler, say — rejects the handle with an `AbortError`; unawaited calls
never surface it. Updates with no navigation behind them return the same
shape: entry-only, local, session and no-change page handles settle once the
batch is flushed, cookie handles once the Cookie Store API has written it,
memory handles on the spot. A local, session or cookie write the browser
refuses — a full quota, blocked site data, a cookie over 4 KB — rejects the
handle with that error while the rendered value stays.

- **Patches are validated on the spot.** The merged state is read through
  the fields inside `update()` itself, url fields by the road a URL arrival
  takes: `update({ page: 0 })` on a `min: 1` field lands on the default
  exactly as `?page=0` would, and the echo never shows a value a field
  refuses. A value the URL cannot carry is refused there and then, before
  anything is written — the call throws rather than rejecting a handle nobody
  awaits:
  `update: url field "page" holds a string, which field.integer() cannot write to a URL`.
- **Routing is by what changed.** One patch may span both faces of a page
  state: a batch that changes a url field travels, with any entry changes, in
  a single `navigation.navigate()`, atomically. A batch that changes entry
  values but no url value uses `updateCurrentEntry()` — no navigation, works
  under any router — even when the patch names url fields. Local and session
  state are one `setItem` on their storage, cookie state one
  `cookieStore.set()`.
- **`replace` by default.** An update refines the current entry. Pass
  `{ history: 'push' }` only for updates the back button should undo — the
  option exists only on page state, the one kind with a navigation behind it,
  and takes effect only when a url or hash value changes: an entry-only write
  rewrites the current entry in place.
- **One handler, one write.** Several `update()` calls on a page, local,
  session or cookie state made synchronously in one event handler collapse
  into a single write — one navigation, entry update, storage write or cookie
  write — and share one handle; an `await` between two calls starts a new
  batch with its own write and handle. For page state, a batch that ends where
  it started neither navigates nor touches the entry; local, session and
  cookie state still write their row (creating one if none was stored).
  Memory has nothing to batch: each call applies on the spot and returns its
  own settled handle.
- **A run of url writes is thinned out.** A slider that updates a url field
  on every input would navigate on every input, and WebKit refuses a
  document's navigations past 200 in ten seconds, rejecting the rest with a
  `QuotaExceededError`. So a `replace` that changes a url value within 100 ms
  of the last url write waits for the rest of that time, and the updates made
  meanwhile join it: one navigation carries the latest values, and they all
  share its handle, whose `committed` settles when that navigation is in the
  URL. The value on screen never waits — every `update()` still applies
  synchronously. A `push` is an entry of its own and is never held back; it
  takes what was waiting with it. An update still waiting when the page is
  left — the URL's pathname moves — is not written, since it would land on
  the next page's URL, and its handle rejects with an `AbortError`. Entry,
  local, session, cookie and memory writes are not thinned; a hash write is a
  navigation and is.
- **Functional form.** `update((current) => ({ page: current.page + 1 }))`
  reads the batched state, not the committed one.
- **Shared ground stays shared.** A page state rewrites only its own params
  in the URL and only its own namespace in the entry state; params and state
  owned by other definitions — or by nobody — survive every write.

## Subscription granularity

The definition fixes the key set — its declared fields, or a memory state's
initial values — so change detection is exact, per key:

```tsx
useAppState(listState); // any declared field re-renders this
useAppState(listState, ['q']); // only q changes re-render this
useAppState(listState, []); // write-only: subscribe to nothing
```

A `page` change never re-renders a `['q']` subscriber. Inline key arrays are
normalized internally — no `useMemo` at the call site. When two pieces of
state update at very different rates, give them separate definitions; the
definition is the subscription boundary.

## Routers

Two operations depend on the router; everything else works under any router:

| operation                                                               | needs                                                                                               |
| ----------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------- |
| `href` links, GET forms                                                 | nothing — the router or the browser handles the click or the submission                             |
| updates that change only entry, local, session, cookie or memory values | nothing — no navigation is involved                                                                 |
| url `update()` on the client                                            | a router that intercepts the Navigation API                                                         |
| `parseUrl` on the server                                                | a router that hands the page its search (`@k8ordo/framework` in server mode: `export const search`) |

A url `update()` calls `navigation.navigate()`. Under `@k8ordo/router` —
including a page rendered by `@k8ordo/framework` — a
navigation that keeps the pathname is a state change and not a page change:
the router intercepts it without a load, nothing remounts, and scroll and
focus stay where they are. `finished` therefore resolves once that navigation
settles, with no fetch or render behind it, since `update()` already rendered
the new values. Back and forward to such an entry restore the position it
was left at, once the page has rendered that entry's values — unless the page showing exports `search` in
server mode and the search moved: then the page loads again, in place,
and `finished` waits for it to be on screen. On a router that does not intercept the Navigation API
(Next.js today), the same call is a full document load: use links and GET
forms for url changes there, which is this package's preferred grain anyway.
There is deliberately no history-API fallback.

**Turning a page keeps the position.** A navigation that keeps the pathname
moves neither the scroll position nor the focus — a fragment in the URL does
not scroll either — so a pager below a long list, a button calling `update()`
or a link to `?page=2` alike, leaves the reader at the bottom of the new
page. Move the focus to the results once `finished` settles: the scroll
follows the focus, and keyboard and screen-reader users hear where the new
page starts. `tabIndex={-1}` lets the heading take focus without entering
the tab order.

```tsx
const [{ page }, update] = useAppState(listState, ['page']);
const results = useRef<HTMLHeadingElement>(null);

const turn = async (next: number) => {
  await update({ page: next }, { history: 'push' }).finished;
  results.current?.focus();
};

<h2 ref={results} tabIndex={-1}>
  Results
</h2>;
// … the list …
<button type="button" onClick={() => void turn(page + 1)}>
  Next page
</button>;
```

A page state reads the URL of the page it renders in. Under
`@k8ordo/router` the URL commits before the next page arrives, and the page
being left stays on screen until it does: that page keeps the values its
URL had as it was left, and the next page renders with its own URL's from
its first render. A move that keeps the pathname is followed at once, and so
is the URL coming back to the page on screen. An `update()` called from the
page being left writes nothing — what it shows is no longer the URL's — and
its `finished` resolves at once. Under a router that does not say which page
a component renders in (Next.js, or a host of your own built on
`@k8ordo/router/host` that does not provide `TreePathname`), a page state
follows the URL.

Keystrokes do not belong in the URL. Let the DOM or local React state hold
the draft and call `update()` at commit points — submit, blur, pagination —
the same division `@k8ordo/form` draws.

## Links on the router's URL

`href(url, values?)` puts this state on a URL the router built:
`@k8ordo/router`'s `href()` (re-exported by `@k8ordo/framework`), a Next.js
`Route`, or `''` for the page itself.

```ts
import { href } from '@k8ordo/router';

listState.href(href('/products'), { q: 'lamp', page: 2 });
// '/products?q=lamp&page=2'
productState.href(href('/products/:id', { id }), { hash: 'reviews' });
// '/products/42#reviews'
listState.href('', { page: 2 });
// '?page=2' — the page itself
```

- **Only its own params move.** The params of the URL handed in that this
  definition does not declare stay, in their spelling, and this definition's
  params follow them in their canonical form — the rule a url `update()`
  follows (_Shared ground stays shared_).
- **The fragment is the hash slot's.** With a `hash` slot the fragment is the
  value's — none at the default — whatever the URL had; without one, the
  URL's own fragment stays.
- **Nothing is added to the path.** The pathname and a base are the router's:
  `@k8ordo/router`'s `href()` has put Vite's `base` in front already, so the
  result is the URL the browser needs. A router that adds no base leaves
  spelling one to the application, as it does for every other link.
- **The pattern is checked where the URL is built.** The router's `href()`
  checks the pattern and its params against the route table — a rest param,
  `href('/files/:path+', { path })`, included — before the URL reaches this
  package, which has nothing to register. `href` is typed as the URL it was
  given, or that URL followed by `?…` or `#…`, so a literal survives in the
  type: under Next.js, `listState.href('/products', values)` is still
  checked by typed routes where `<Link href>` takes it. When the URL handed
  in already carries this definition's params or a fragment, that type is an
  approximation: those params are rewritten, and the query goes in before
  the fragment.
- **The page itself is `''`.** `listState.href('', values)` is a link
  relative to the page, `?page=2`, which replaces the page's whole search the
  way the browser resolves it — for display, or for a link that keeps
  nothing else of the search.

## One way per URL

Each thing an application does with a URL has one spelling, the same under
`@k8ordo/router`, `@k8ordo/state` and `@k8ordo/framework`:

| to                                                          | write                                                                                 |
| ----------------------------------------------------------- | ------------------------------------------------------------------------------------- |
| link to a page                                              | `href(pattern, params)`                                                               |
| link to a page with its state                               | `def.href(href(pattern, params), values)`                                             |
| link to the page itself with other state                    | `def.href('', values)`                                                                |
| ask which page is showing                                   | `matchPath(pattern, pathname)` in a Server Component, `useMatch(pattern)` in a client |
| change the page from code                                   | `navigation.navigate(href(pattern, params))`, the link's own URL                      |
| change the state                                            | `update(values)`                                                                      |
| move a page for good                                        | `redirect.ts`, its `to` a table pattern (`@k8ordo/framework`)                         |
| redirect from a Server Action, a `guard.ts` or a `route.ts` | `redirect(href(pattern, params))` (`@k8ordo/framework/server`)                        |
| show the page on screen in another locale                   | `withBase(locales.localize(pathname, locale))`                                        |

The last row is the one URL built from a pathname rather than a pattern: the
page showing may be any page. Nothing else compares or combines `pathname` and
`href()` — `pathname` is in the table's terms and `href()` carries Vite's
`base`. In a `[locale]` application, import `href` only from the module that
binds the locale (`export const href = bindParams(…)`): the router's own
`href` has the same name and type-checks too.

## Reading before hydration

Some state has to be applied before the first paint: a theme class on
`<html>`, say, or a colour scheme the browser must not flash the default of.
`useAppState` runs after hydration, which is too late for that, and the
alternative — an inline script with the storage key and the JSON envelope
hard-coded in a string — drifts the moment either changes.

A local or session definition carries both halves: `storageKey` is the key
the store writes under, and `inlineRead()` returns a JavaScript _expression_
for an inline `<script>` that evaluates, in the browser, to the object stored
in its own storage area — localStorage or sessionStorage — or
`null` when nothing is stored, the JSON is corrupt, the value is not an object,
or storage cannot be read — and, for a versioned local state, when the row was
written by another version. The key is escaped for a script context, so any
key is safe to emit.

```tsx
<script>{`const s = ${themeState.inlineRead()}; if (s && s.mode === 'dark') document.documentElement.classList.add('dark');`}</script>
```

The fields are not read there — no module has loaded yet — so what comes back
is the raw row, not the salvaged state `useAppState` will show. Treat it as
untrusted: read only the fields you need, each with its own fallback, and let
the hydrated store be the source of truth from then on. The script changes
`<html>` before React hydrates it, so render that element with
`suppressHydrationWarning`.

Under `@k8ordo/framework`, render the script from a small `'use client'`
component that takes the page's nonce, rather than straight in the root
layout, whose `<script>` text would ride every page's payload; its
reference on Content Security Policy
(`node_modules/@k8ordo/framework/docs/references/csp.md`, "A script of the
application's that runs before the first paint") shows it under both
modes.

## What it guarantees

**Boundary data is input, not trusted state.** A URL param a user edited, a
Web Storage row or a cookie older code wrote, a restored entry state —
anything a field refuses falls back to that field's own default, field by
field, down into an object's fields. One broken value does not take the rest
down, and nothing throws at read time. A list collects repeated params and
keeps the items it accepts: `?tags=sale&tags=old&tags=new` on a list of
`'sale' | 'new'` reads `['sale', 'new']`, and a stored value that is not an
array reads as the list's default. A repeated param on a scalar field takes
the first value. No declaration spans two fields, so a combination of values
that each pass — a `from` date after its `to` — is read as it is: the
application corrects a combination it reads.

**Canonical URLs.** Serialization omits every field sitting at its default, so
the same state always produces the same, shortest URL — links, bookmarks and
caches agree. That holds for the URLs `href` and `update()` write, and only
for those: a GET form submits every named field (below), and the page does
not rewrite the URL it arrives at.

**Back means back.** Both faces of a page state live on the history entry via
the platform, not in a parallel store, so back/forward restore them together
with no library bookkeeping.

**Tabs agree.** localStorage state propagates across tabs through the
`storage` event, cookie state through the Cookie Store API's `change` event;
the same keyed subscription granularity applies. sessionStorage belongs to one
tab, so its `storage` event reaches only other frames of that tab.

**Blocked storage still renders.** A browser that blocks site data throws a
`SecurityError` on any read of `localStorage` or `sessionStorage`. Local and
session state render their defaults there, `update()` keeps a value in memory
until the next load, and each handle rejects with that error, since nothing
was stored. A `getItem` that throws on its own also renders the defaults;
after that, a `storage` event it cannot read leaves the values on screen, and
an `update()` rejects without writing, so the fields it could not read survive.

**SSR sees the request when something seeds it.** `@k8ordo/framework`'s
server mode seeds every page with the request's search and the cookies a
cookie state wrote; elsewhere a `StateSeed` in a Server Component does. The
server render and the hydration render then show the URL's and the cookie's
values, and nothing flashes. Without a seed — static mode, a page no
`StateSeed` covers — the url slot and a cookie state render their defaults,
and the live values take over on hydration.

Everything else — entry, local, session, memory — renders its defaults on the
server by construction: those places do not exist there.

## GET forms with @k8ordo/form

A search or filter form is a GET form, and its fields and its URL state are
the same declaration: `@k8ordo/form` reads a url declaration as a form's
fields — `defineForm({ fields: listState.url })`, then
`prepareForm(searchForm)` on the server — as its guide sets out
(`node_modules/@k8ordo/form/docs/GUIDE.md`).

A url field's `messages` are the words the form shows for its refusals;
the state itself never shows them. A boolean is read from `true` and `false`
only, so a checkbox whose `value` is `true` submits `inStock=true` — what
`update()` writes — and an unchecked one submits nothing, which reads as the
default; a form therefore refuses a boolean that defaults to `true`, which a
state takes. The form submits as GET,
which writes the URL with or without JavaScript.
Where the router hands the page its search, the RSC reads it back with
`parseUrl` and the whole loop works before JavaScript loads — in
`@k8ordo/framework`'s server mode, a page that exports `search = listState.url` is that page,
and with JavaScript the submission loads it again in place. Anywhere else
(static mode, a page that does not declare `search`) the server render
shows the defaults, and the submitted values appear once the page hydrates.

The URL a GET form writes is not the canonical one. The browser submits every
named field, so an empty search box arrives as `q=` and a field left at its
default as `min=0`: the values read back are the same, but the URL is longer
than what `href` builds for that state, and nothing rewrites it — a
rewrite would cost a navigation on every submission. Show or share the
canonical form with `listState.href('', values)`.

## Testing

Both helpers come from `@k8ordo/state/testing`, an entry of its own, so
nothing of them reaches an application's bundle.

```ts
import { resetState } from '@k8ordo/state/testing';

afterEach(() => {
  resetState();
});
```

`resetState()` clears the provider-less store registry between tests.
Unmount components first — mounted hooks keep their store through closures.
Clear stored rows by the definition's `storageKey` (in its own storage area)
or `cookieName` (`await cookieStore.delete(def.cookieName)`); the Cookie
Store API's `change` event fires in the same tab too, so a test that writes
the cookie itself stands in for another tab.
A test of url or hash updates needs a router: an unintercepted
`navigation.navigate()` is a cross-document load that takes the test runner
with it. `mountPageUrl()` from `@k8ordo/state/testing` stands in for one and
gives the page the URL the test starts from:

```ts
import { mountPageUrl } from '@k8ordo/state/testing';

// Vitest runs what beforeEach returns after the test; so does Storybook
beforeEach(() => mountPageUrl({ search: 'q=css', hash: '3' }));
```

It intercepts what `@k8ordo/router` does — a reload, a form posted without
JavaScript, a download and a move to a fragment within the document are left
to the browser, and neither the viewport nor the focus is moved — and adds `search` to the params the page already has, in the spelling
given (a test runner and Storybook keep params of their own there). The
function it returns is the cleanup: it calls `resetState()`, which
also drops a thinned write still waiting, then puts back the URL and the
entry state it found.
