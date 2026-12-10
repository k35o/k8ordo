# Route table

The one table of pathnames an application answers, and how a pathname is matched against it.

## `defineRoutes`

```ts
function defineRoutes<R extends RoutesRecord>(record: R): Routes<R>;
```

Declares the table. Every pattern is checked against the grammar when the module loads.

### Parameters

| Name     | Type           | Description                                                                     |
| -------- | -------------- | ------------------------------------------------------------------------------- |
| `record` | `RoutesRecord` | Keys are patterns that start with `/`. A value is a page component or a branch. |

A page is any component, `React.lazy(…)` included. A branch is an object with `children`:

| Key        | Type             | Description                                                                      |
| ---------- | ---------------- | -------------------------------------------------------------------------------- |
| `children` | `RoutesRecord`   | The patterns below this one. Required.                                           |
| `layout`   | `RouteComponent` | Wraps every page below it. It renders the page through `<Outlet />`.             |
| `error`    | `ErrorComponent` | Shown inside the layout when a page below throws. See [Rendering](rendering.md). |
| `loading`  | `ComponentType`  | Shown inside the layout while a page below first suspends.                       |

### Returns

`{ kind: 'routes', record, match, matchAll }`.

### Grammar

The grammar is checked on each page's full pattern, the keys joined from the root.

- A segment is a literal holding none of `: * ? + { } ( ) \`, or `:name`, where `name` is a JavaScript identifier (`:id`, `:$id`, `:café`).
- The last segment may instead be `:name+`, a rest param of one segment or more, or `*`, which matches any rest.
- `'/'` as a child key is the branch's own page. It adds nothing to the pattern.
- `/(name)` is a group: a branch that adds no segment, used to give some pages a layout of their own. A group must have children.
- A branch on the root adds no prefix, so the pages under a root layout are `/products`, not `//products`.

```ts
const routes = defineRoutes({
  '/': Home,
  '/:locale': {
    layout: LocaleLayout,
    children: {
      '/': LocaleHome,
      '/products': ProductList,
      '/products/:id': ProductPage,
      '/(docs)': { layout: DocsLayout, children: { '/guide': Guide } },
      '/files/:path+': FileView,
      '/*': NotFound,
    },
  },
});
```

### Errors

All are `TypeError`s thrown by `defineRoutes`:

- `defineRoutes: route pattern "products" must start with "/"`
- `defineRoutes: route group "/(admin)/new" must be "/(name)" and nothing else — a regular expression is not part of the grammar`
- `defineRoutes: route group "/(admin)" must have children`
- `defineRoutes: route pattern "/a//b" has an empty segment — a segment is a literal holding none of : * ? + { } ( ) \, a ":name", or — last — a ":name+" or a "*"`
- `defineRoutes: route pattern "/:id?" has the segment ":id?", which is not part of the grammar — a segment is a literal holding none of : * ? + { } ( ) \, a ":name", or — last — a ":name+" or a "*"`
- `defineRoutes: route pattern "/files/:path+/edit" puts ":path+" before the end — a rest param must be the last segment` (for `*`: `a wildcard must be the last segment`)
- `defineRoutes: route pattern "/about" is declared twice`

Patterns the grammar refuses include `/:id?`, `/files/:path*`, `/foo-:bar`, `/files/*.pdf`, `/a{b}?`, `/a+b` and `/a//b`.

## `routes.match`

```ts
routes.match(pathname: string): Match | null;
```

The first entry, in declaration order, whose pattern matches the pathname, or `null`.

### Behavior

- Declaration order decides. With `/:slug` declared before `/about`, `/about` matches `/:slug`.
- Trailing slashes are ignored: `/products/` and `/products///` match `/products`.
- A `:name` param is decoded with `decodeURIComponent`. A value that does not decode is kept as written.
- A rest param is an array of its segments, each decoded on its own: `/files/a%2Fb/caf%C3%A9` gives `['a/b', 'café']`. It never matches zero segments or an empty one.
- `*` captures nothing: `/:locale/*` on `/ja/no/such` gives `{ locale: 'ja' }`.

### Example

```ts
routes.match('/ja/products/42');
```

```ts
{
  pattern: '/:locale/products/:id',
  params: { locale: 'ja', id: '42' },
  stack: [LocaleLayout, ProductPage],
}
```

## `routes.matchAll`

```ts
routes.matchAll(pathname: string): IteratorObject<Match, undefined>;
```

Every entry that matches, in declaration order, each with its own params. `match` is its first.

```ts
[...routes.matchAll('/ja/products/42')].map((m) => m.pattern);
```

```ts
['/:locale/products/:id', '/:locale/*'];
```

## Types

| Type                    | Description                                                                      |
| ----------------------- | -------------------------------------------------------------------------------- |
| `Routes<R>`             | What `defineRoutes` returns.                                                     |
| `RoutesRecord`          | ``Record<`/${string}`, RouteNode>``.                                             |
| `RouteNode`             | A page component, or a branch `{ layout?, error?, loading?, children }`.         |
| `RouteComponent`        | `ComponentType<never>`: `<Router>` renders it with no props.                     |
| `Match`                 | `{ pattern, params, stack }`. `stack` is the layouts outer first, then the page. |
| `PatternOf<R>`          | Every page pattern of a record, `/*` included.                                   |
| `NavigablePatternOf<R>` | `PatternOf<R>` without the wildcards: the patterns a link can name.              |
