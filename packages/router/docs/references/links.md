# Links

The URL of a pattern, and Vite's base at the edges.

## `href`

```ts
function href<P extends RegisteredNavigablePattern>(
  pattern: P,
  ...params: keyof RegisteredParams<P> extends never
    ? []
    : [params: RegisteredParams<P>]
): string;
```

Builds the URL of a pattern of the registered table.

### Parameters

| Name      | Type                         | Description                                                                    |
| --------- | ---------------------------- | ------------------------------------------------------------------------------ |
| `pattern` | `RegisteredNavigablePattern` | A pattern of the table, without a wildcard.                                    |
| `params`  | `RegisteredParams<P>`        | Every param of the pattern. A pattern without params takes no second argument. |

### Returns

The URL as a `string`, with Vite's base in front.

### Behavior

- It reads the pattern string alone, never the table, so a page builds links without importing the table.
- A value may be a `string`, `number`, `bigint` or `boolean`, spelled with `encodeURIComponent(String(value))`.
- A rest param takes an array. Each segment is escaped, then joined with `/`: `['a/b', 'café']` gives `a%2Fb/caf%C3%A9`.
- Under `@k8ordo/framework`, a param a page declares as a number takes a number.
- With `base: '/docs/'`, `href('/products')` is `/docs/products` and `href('/')` is `/docs/`.
- The result is a URL, so it goes as it is to an `<a href>`, to `navigation.navigate()` and to `@k8ordo/state`'s `def.href()`.
- Whether the pattern is in the table is checked by the types only. Extra keys are ignored.
- A path written as a string instead, `<a href="/products">`, is checked by nothing. `@k8ordo/lint`'s `router` preset reports one.

### Errors

All are `TypeError`s:

- `href: "/*" is a wildcard, which matches pathnames but names none`
- `href: "/products/:id" needs a value for ":id"`
- `href: "/products/:id" got a value for ":id" that has no URL spelling`
- `href: "/files/:path+" takes an array of segments for ":path+"`
- `href: "/files/:path+" needs at least one segment for ":path+"`
- `href: "/files/:path+" got a segment for ":path+" that has no URL spelling`
- `href: "/files/:path+" got an empty segment for ":path+"`

### Example

```tsx
<a href={href('/products/:id', { id: product.id })}>{product.name}</a>
```

## `bindParams`

```ts
function bindParams<const Bound extends BoundParams>(
  source: () => Bound,
): BoundHref<Bound>;
```

An `href` whose params named by `source` may be left out. Use it for a segment every link shares, such as `:locale`.

### Behavior

- `source` is called at every call, so the value is read where it is current.
- A param passed to the call wins over the bound one.
- Params the source does not name stay required. When every param is bound, the params argument is optional.
- Patterns keep their full spelling: `'/:locale/products/:id'`.
- A rest param cannot be bound. It can be passed beside a bound one.
- The errors are `href`'s.

### Example

```ts title="src/links.ts"
import { bindParams } from '@k8ordo/router';

import { locales } from './i18n';

export const href = bindParams(() => ({ locale: locales.getLocale() }));
```

```tsx
<a href={href('/:locale/products/:id', { id: '42' })}>Product</a>
```

## `withBase`

```ts
function withBase(pathname: string, base?: string): string;
```

Puts the base's path in front of a pathname: `/products` becomes `/docs/products`, and `/` becomes `/docs/`.

### Behavior

- `base` defaults to `import.meta.env.BASE_URL`. Pass it from code that runs outside Vite.
- A base that does not start with `/`, such as Vite's relative `./`, adds nothing.
- Use it for a path outside the table, such as a file in `public/`. A URL of the table is `href`'s.

## `withoutBase`

```ts
function withoutBase(pathname: string, base?: string): string | null;
```

Removes the base: `/docs/products` becomes `/products`, and `/docs` becomes `/`.

### Behavior

- A pathname not under the base gives `null`. `/docsify` is not under `/docs/`.
- A relative or root base returns the pathname unchanged.
- `withoutBase(withBase(p, b), b)` is `p`.

## `normalizePathname`

```ts
function normalizePathname(pathname: string): string;
```

Drops trailing slashes, except the root's: `/products/` is `/products`, and `///` is `/`. This is how the table reads a pathname.

## Types

| Type           | Description                                                       |
| -------------- | ----------------------------------------------------------------- |
| `ParamValue`   | `string \| number \| bigint \| boolean`.                          |
| `BoundParams`  | `Readonly<Record<string, ParamValue>>`.                           |
| `BoundHref<B>` | The `href` `bindParams` returns, with the params of `B` optional. |
