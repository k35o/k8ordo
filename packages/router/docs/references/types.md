# Types

How the table reaches the types of every pattern-taking API.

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

- `href`, `bindParams`, `useParams`, `useMatch` and `matchPath` then check a pattern against the table, with no page importing the table's value.
- A typo is reported against the table's patterns: `Argument of type '"/membrs"' is not assignable to parameter of type '"/" | "/members" | "/posts/:id"'`.
- It holds one more key, `params`: per pattern, the params a link takes where they are not strings, which `RegisteredParams` reads.
- Under `@k8ordo/framework`, `.k8ordo/register.gen.ts` writes the augmentation, `params` included, from the declarations its route files export. Never write it by hand there.

### Unregistered

Without the augmentation, every pattern is a type error that names the cause:

```
Argument of type '"/about"' is not assignable to parameter of type '"@k8ordo/router: no route table is registered; declare Register.routes, or under @k8ordo/framework generate .k8ordo/ and include it in tsconfig"'.
```

A table typed wider than its literal, such as `routes: Routes`, is refused the same way, with `'@k8ordo/router: Register.routes is not a literal table; register typeof the table defineRoutes returned'`. There is no way to opt out into unchecked strings.

## Pattern types

| Type                         | Description                                                   |
| ---------------------------- | ------------------------------------------------------------- |
| `RegisteredPattern`          | Every page pattern of the registered table, `/*` included.    |
| `RegisteredNavigablePattern` | `RegisteredPattern` without the wildcards: what `href` takes. |

## Params types

| Type                  | Description                                                                                                                          |
| --------------------- | ------------------------------------------------------------------------------------------------------------------------------------ |
| `ParamsOf<P>`         | The params as strings: `ParamsOf<'/:locale/products/:id'>` is `{ locale: string; id: string }`. A rest param is `readonly string[]`. |
| `RegisteredParams<P>` | What `href` takes for a pattern: any `ParamValue`, or the type `Register`'s `params` gives it.                                       |
| `ParamValue`          | What a param takes on the way into a link: `string`, `number`, `bigint` or `boolean`, written by its one spelling.                   |

A page under `<Router>` receives no props: it reads its params with `useParams`. The props of a route file under `@k8ordo/framework` (`PageProps`, `LayoutProps`, `RouteContext`) are the framework's types.
