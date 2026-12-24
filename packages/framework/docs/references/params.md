# Params

How a route reads its params, and where a static build gets a parameter's values.

## `params` declarations

```tsx title="src/routes/products/[id]/page.tsx"
import { field } from '@k8ordo/field';
import type { PageProps } from '@k8ordo/framework';

export const params = field.object({ id: field.integer({ min: 1 }) });

export default function ProductPage({
  params: { id },
}: PageProps<'/products/:id'>) {
  return <h1>Product {id}</h1>;
}
```

A page or a layout exports `params`, a `field.object({ … })` from `@k8ordo/field`.

### Behavior

- The declarations along the stack are read outer first, each over the strings the pathname carried. Where two declare a param, the later one's value stands.
- A value a declaration refuses means the pattern does not match. The match goes on to the next pattern, and ends at the not-found under 404: `/products/abc` above is a 404.
- `PageProps` types `params` by the declarations, and `href` takes the same types: `href('/products/:id', { id: 42 })`.
- A layout receives its params as strings, whatever it declares.
- A rest param is read with `field.list(item)`. One refused segment refuses the pattern.
- A param the pattern names is never `undefined`. A param nothing declares stays a string.
- Destructure one level down, `{ params: { id } }`, so the prop does not shadow the export.

### Errors

- `params: a route file exports <kind> as params, which takes field.object({ … }) from '@k8ordo/field'`
- `params: param "<name>" …`, for a field a segment cannot spell: a `password`, a `file`, a `record`, a `union`, an `either`, an `unknown`, a `nullable`, an `optional`, a `present`, or one with `messages`. The generated table refuses the same as a type error.

## `[locale]`

When `src/i18n.ts` exports `locales`, a `[locale]` directory is read with `locales.params`, as if its layout declared it. `/fr/…` does not match when `fr` is not in the set, and every message renders in the accepted locale. No route file writes the declaration.

## `paths.ts`

Static mode only. In a `[param]` directory, it returns the values that parameter takes.

```ts title="src/routes/[locale]/posts/[slug]/paths.ts"
import type { Paths } from '@k8ordo/framework';

import { postsOf } from '../../../../lib/posts';

const paths: Paths<'/:locale/posts/:slug'> = async ({ locale }) =>
  (await postsOf(locale)).map((post) => post.slug);

export default paths;
```

### Behavior

- It is called once per combination of the values above it, which it receives as the layouts in the directories above read them. Neither the page beside it nor a layout in its own directory is read for that.
- The values multiply down to every page, `route.ts` and `redirect.ts` below.
- A value is a non-empty string, a number, a bigint or a boolean, typed as a link takes it, and spelled as `href` spells it.
- It runs in the pages' module graph, so the application's aliases and `server-only` modules work.
- Server mode reads no `paths.ts`.
- Under `vite dev`, a value no `paths.ts` returns is answered as the built site's host would answer it, and logged once per pattern.

### Errors

The build stops naming every problem, each starting with `framework:`:

- `framework: static build needs the values of /products/:id — a paths.ts in each parameter's directory returns them, and a fallback.tsx beside a page answers the ones the build does not write`
- `framework: <file> has to return an array of the values of :id, each a non-empty string, a number, a bigint or a boolean`
- `framework: <file> is asked for its values once per value of the parameters above it, and <at> still holds one — give that parameter's directory a paths.ts too`
- `framework: a paths.ts returned values a params declaration refused: …`
- `framework: a paths.ts returned values whose page called notFound(): …`
- `framework: the paths.ts files returned pathnames no route wants: …`

A `paths.ts` outside a `[param]` directory is a problem of `routes/`, listed under `framework: routes/ is not a valid pathname space:`:

- `paths.ts gives the values of its directory's parameter, and "<here>" is not a [param] directory — move it into the parameter's directory`

## `fallback.tsx`

Static mode only. Beside a `page.tsx`, it is the shell the host answers a value with that the build did not write.

- The build writes the shell at the pattern with each open param replaced by `!fallback`, such as `dist/client/products/!fallback/index.html`, and a `_redirects` rule that rewrites every other value to it.
- A param is open when no layout above receives it. The layouts stay HTML; `fallback.tsx` takes no props and renders in the browser, so a URL read below it waits for the browser and needs a `<Suspense>`.
- A directory with both a `paths.ts` and a `fallback.tsx` writes the returned values as pages and keeps the shell for the rest.
- A `notFound()` in the browser shows the nearest not-found in place, the URL untouched.
- `!fallback` is reserved: a `paths.ts` may not return it.

### Errors

- `fallback.tsx stands in for the page.tsx beside it, and "<here>" has none`
- `fallback.tsx cannot sit beside layout.tsx — that layout receives every parameter of "<here>", so no shell could leave one to the browser; move the layout one directory up, or into page.tsx and fallback.tsx`
- `fallback.tsx stands in for values the build did not write, and "<pattern>" has no parameter; remove it`
- `fallback.tsx is the shell a build into files answers a parameter's unwritten values with, and "<here>" is a [...name] directory, which no build into files writes; remove it`

## Types

| Type                      | Description                                                                                                           |
| ------------------------- | --------------------------------------------------------------------------------------------------------------------- |
| `RegisteredPageParams<P>` | The params a page and a `route.ts` under `P` receive: parsed where `params` declares them, strings where it does not. |
| `Paths<P>`                | `(params) => values \| Promise<values>`: what a `paths.ts` default-exports for its directory's pattern.               |
