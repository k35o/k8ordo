# Types

How the table reaches the types of every pattern-taking API, and the types a page is written with.

## `Register`

```ts
interface Register {}
```

The application augments it once with its table. A library never does.

```ts title="src/routes.ts"
declare module '@k8ordo/router' {
  interface Register {
    routes: typeof routes;
  }
}
```

### Behavior

- `href`, `bindParams`, `useParams`, `useMatch`, `matchPath`, `PageProps` and `RouteContext` then check a pattern against the table, with no page importing the table's value.
- A typo is reported against the table's patterns: `Argument of type '"/membrs"' is not assignable to parameter of type '"/" | "/members" | "/posts/:id"'`.
- Under `@k8ordo/framework`, `.k8ordo/register.gen.ts` writes the augmentation, with `params` and `search` beside `routes`. Never write it by hand there.

### Unregistered

Without the augmentation, every pattern is a type error that names the cause:

```
Argument of type '"/about"' is not assignable to parameter of type '"@k8ordo/router: no route table is registered; declare Register.routes, or under @k8ordo/framework generate .k8ordo/ and include it in tsconfig"'.
```

A table typed wider than its literal, such as `routes: Routes`, is refused the same way, with `'@k8ordo/router: Register.routes is not a literal table; register typeof the table defineRoutes returned'`. There is no way to opt out into unchecked strings.

## Pattern types

| Type                         | Description                                                                                 |
| ---------------------------- | ------------------------------------------------------------------------------------------- |
| `RegisteredPattern`          | Every page pattern of the registered table, `/*` included.                                  |
| `RegisteredNavigablePattern` | `RegisteredPattern` without the wildcards: what `href` takes.                               |
| `PathFor<P>`                 | The pathnames a pattern matches: `PathFor<'/products/:id'>` is `` `/products/${string}` ``. |

## Params types

| Type                      | Description                                                                                                                                                                              |
| ------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `ParamsOf<P>`             | The params as strings: `ParamsOf<'/:locale/products/:id'>` is `{ locale: string; id: string }`. A rest param is `readonly string[]`.                                                     |
| `RegisteredParams<P>`     | What `href` takes for a pattern: any `ParamValue`, or the declared type under the framework.                                                                                             |
| `RegisteredPageParams<P>` | What a page receives: the declared types under the framework, `ParamsOf<P>` otherwise.                                                                                                   |
| `ParamsDeclarationFor<P>` | The `@k8ordo/field` object a framework route file may export as `params`. Its keys are the pattern's params, and each field is a scalar a segment can spell, or a list for a rest param. |
| `ParsedParams<P, D>`      | The params after the declarations along the stack, outer first, later ones replacing earlier ones.                                                                                       |
| `ParsedParamsMap<D>`      | `ParsedParams` for each pattern of a map.                                                                                                                                                |

## Framework types

These exist for `@k8ordo/framework`. A page under `<Router>` receives no props.

| Type              | Description                                                                                                   |
| ----------------- | ------------------------------------------------------------------------------------------------------------- |
| `PageProps<P>`    | `{ params, pathname }`, plus `search` for a page that exports `search`. `params` is declared.                 |
| `LayoutProps<P>`  | `{ params, pathname, children }`. It takes any pattern, a prefix with no page included. `params` are strings. |
| `RouteContext<P>` | `{ request, params }`, for a `route.ts` handler.                                                              |

```tsx title="src/routes/products/[id]/page.tsx"
import type { PageProps } from '@k8ordo/framework';

export default function ProductPage({ params }: PageProps<'/products/:id'>) {
  return <h1>Product {params.id}</h1>;
}
```
