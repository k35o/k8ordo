# Server rendering

How the first render, on the server and while hydrating, shows the request's values instead of the defaults.

Only two places can be read from a request: a page state's url fields, from the search, and a cookie state, from its cookie. Entry, hash, local, session and memory values never reach a server, so the first render shows their defaults and the browser's values arrive in the render after hydration.

## Under `@k8ordo/framework`

The application renders nothing for state.

- In `mode: 'server'`, every request hands the first render its search and the cookie states' cookies, after guards and Server Actions have written them. Page states and cookie states render the visitor's values on the server, and hydration keeps them.
- In `mode: 'static'`, a file has no request, so states render their defaults in the HTML and the visitor's values after hydration.
- A page that exports `search` gets the url values as a prop, read by the definition:

```tsx title="src/routes/products/page.tsx"
import type { PageProps } from '@k8ordo/framework';

import { listState } from '../../lib/state';

export const search = listState.url;

export default function Products({
  search: { q, page },
}: PageProps<'/products'>) {
  return <ProductList page={page} query={q} />;
}
```

## `StateSeed`

```ts
function StateSeed(props: {
  search?: UrlInput;
  cookies?: CookieList;
  children?: ReactNode;
}): ReactNode;
```

Hands a request to the first render of the states below it. Render it in a Server Component, outside `@k8ordo/framework`.

### Parameters

| Name       | Type         | Description                                                                                  |
| ---------- | ------------ | -------------------------------------------------------------------------------------------- |
| `search`   | `UrlInput`   | The page's search: a `URLSearchParams`, or an object such as Next.js's `await searchParams`. |
| `cookies`  | `CookieList` | The request's cookies, as anything with `getAll()`. Next.js's `await cookies()` fits.        |
| `children` | `ReactNode`  | The tree whose first render is seeded.                                                       |

### Returns

The children, below a provider holding the seed.

### Behavior

- On the server, it turns `search` into a string and keeps only the cookies whose name starts with `k8ordo-state.`. Only that crosses to the browser, so no other cookie of the request, such as a session, is written into the HTML.
- Nested seeds add up per prop: a layout can seed the cookies and a page the search. The inner one wins for a prop both give.
- The seeded values are read through the fields, like the browser's.
- Without a seed, the first render shows the defaults and the browser's values arrive one render later.

### Example

A Next.js App Router layout and page:

```tsx title="app/layout.tsx"
import { StateSeed } from '@k8ordo/state';
import { cookies } from 'next/headers';

export default async function Layout({
  children,
}: {
  children: React.ReactNode;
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

```tsx title="app/products/page.tsx"
import { StateSeed } from '@k8ordo/state';

export default async function Page({ searchParams }: PageProps<'/products'>) {
  return (
    <StateSeed search={await searchParams}>
      <ProductList />
    </StateSeed>
  );
}
```

## Reading on the server

A Server Component, a route handler or a Server Action reads the same values with the definition's functions:

- [`parseUrl`](page-state.md#parseurl) reads a page state's url fields out of a search.
- [`parseCookies`](cookie-state.md#parsecookies) reads a cookie state out of the request's cookies.
- [`cookie`](cookie-state.md#cookie) returns what a server's cookie API needs to write a cookie state.

## Next.js

`StateSeed`, `parseUrl`, `parseCookies`, `cookie` and `href` work on the App Router as above, and `href` keeps a typed route's literal for `<Link>`. A write to a url field is a navigation that needs an interceptor, which the App Router does not install, so put url values on links and GET forms there.

## Types

| Type             | What it is                                                         |
| ---------------- | ------------------------------------------------------------------ |
| `StateSeedProps` | The props of `StateSeed`.                                          |
| `CookieList`     | `{ getAll(): { name: string; value: string }[] }`, values decoded. |
