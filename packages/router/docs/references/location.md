# Location

Where the browser is and which page is on screen, in the table's terms, and where a page change is going.

## `usePathname`

```ts
function usePathname(): string;
```

The current pathname, with Vite's base removed and trailing slashes dropped.

### Behavior

- It reads the platform, not a table, so it works under `<Router>` and under `@k8ordo/framework`.
- It never includes the search or the fragment, and does not re-render when only they change.
- It changes when the URL commits. A push or replace commits once the next page has loaded, just before it is on screen; going back or forward commits first, and the page follows, as a push or replace does in a browser without `precommitHandler`. `usePendingPathname` names a page change before its URL commits.
- A document outside its base gives the raw pathname.
- In a server render and in hydration, it returns the pathname the render is for, which `<Router>` or the framework provides.

### Errors

- `usePathname: no <Router> above it, and no page rendered by @k8ordo/framework around it` (`Error`), thrown in a server render or hydration with nothing providing the pathname.

## `matchPath`

```ts
function matchPath<P extends MatchablePattern>(
  pattern: P,
  pathname: string,
  options?: MatchOptions,
): ParamsOf<P> | null;
```

The params of a pathname under a pattern, or `null` when it does not match.

### Parameters

| Name                | Type               | Description                                                                  |
| ------------------- | ------------------ | ---------------------------------------------------------------------------- |
| `pattern`           | `MatchablePattern` | A pattern of the table, or a linkable one followed by `/*`.                  |
| `pathname`          | `string`           | A pathname without the base, as `usePathname` returns it.                    |
| `options.inclusive` | `boolean`          | With a `/*` pattern, also match the pattern's own page. Defaults to `false`. |

### Behavior

- It needs no table and has no directive, so a Server Component can call it.
- `/products/*` matches `/products/42` and not `/products`. With `{ inclusive: true }` it matches both.
- Params are decoded as `routes.match` decodes them. A rest param is an array.
- Trailing slashes on `pathname` are ignored.

### Example

```tsx
const pathname = usePathname();
const inProducts =
  matchPath('/products/*', pathname, { inclusive: true }) !== null;
```

## `useMatch`

```ts
function useMatch<P extends MatchablePattern>(
  pattern: P,
  options?: MatchOptions,
): ParamsOf<P> | null;
```

`matchPath` on the pathname of the page this component renders in.

### Behavior

- It answers for the page on screen, not the URL. The URL commits before the next page is on screen, and going back or forward commits it before the page has loaded; a page being left still gets its own params, never `null` for the URL it is leaving for.
- It changes in the commit that puts the next page on screen. `usePathname` changes when the URL commits.
- It never changes for the search.
- In a server render and in hydration, it reads the pathname the render is for, as `usePathname` does.
- With neither `<Router>` nor the framework around it, it reads the URL.
- It needs no table in the browser, so it works under `@k8ordo/framework`, where `useParams` has no match.

### Errors

- `useMatch: no <Router> above it, and no page rendered by @k8ordo/framework around it` (`Error`), thrown in a server render or hydration with nothing providing the pathname.

### Example

```tsx
function ProductsLink() {
  const here = useMatch('/products') !== null;
  const below = useMatch('/products/*') !== null;
  return (
    <a
      aria-current={here ? 'page' : below ? 'true' : undefined}
      href={href('/products')}
    >
      Products
    </a>
  );
}
```

## `usePendingPathname`

```ts
function usePendingPathname(): string | null;
```

The pathname a page change in progress is going to, without the base, or `null`.

### Behavior

- It is set when a page change is intercepted, while the URL still names the page on screen. It moves to the destination of each redirect the load follows, and returns to `null` in the commit that puts that page on screen, or when the change is aborted, its load fails, or it is handed to the browser.
- Only the latest navigation clears it.
- A navigation that keeps the pathname sets nothing, unless the host loads the page again for it.
- It needs no provider. Every component in the document reads the same value.
- In a server render it is `null`.

### Example

```tsx
function Progress() {
  const pending = usePendingPathname();
  return pending === null ? null : (
    <progress aria-label={`Loading ${pending}`} />
  );
}
```

## Types

| Type               | Description                                                              |
| ------------------ | ------------------------------------------------------------------------ |
| `MatchablePattern` | A registered pattern, or a registered linkable pattern followed by `/*`. |
| `MatchOptions`     | `{ inclusive?: boolean }`.                                               |
