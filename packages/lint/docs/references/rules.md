# Rules

What each rule reports, what it leaves, and how to fix what it reports.

## `k8ordo/no-literal-path`

Reports a path on this origin written as a string where a URL goes. In the `router` preset.

### Reports

- The value of the JSX attribute `href`, `action` or `formAction`, on any element or component: `<a>`, `<link>`, `<form>`, `<button>`, or a component such as `@k8ordo/ui`'s `Anchor`.
- The first argument of the Navigation API's `navigation.navigate()`, also reached as `window.navigation`, `globalThis.navigation` or `self.navigation`, unless a binding in the file named `navigation` hides the global.
- The first argument of `@k8ordo/framework/server`'s `redirect()`, under whatever name the file imported it.

In those places it reports a string literal or a template literal whose text starts with a path, absolute (`/products`) or relative (`products/1`, `./a`, `../b`). It sees through `?:`, `&&`, `||`, `??`, `as`, `satisfies` and `!`, and reports each branch that is a path.

### Leaves

- A URL with a scheme (`https:`, `mailto:`, `tel:`), a URL on another origin (`//cdn.example.com/a.pdf`), a fragment (`#top`), a search (`?page=2`) and the empty string.
- A template literal that starts with a value, such as `` `${href('/search')}?q=${q}` ``.
- A value the source does not spell out: a variable, a call, a property.
- Every other attribute, such as `src`.
- A `redirect.ts` route file's default export, which `satisfies RedirectTarget` checks against the table.

### Fix

Build a URL of the route table with `href()`. Under `@k8ordo/framework` it comes from `@k8ordo/framework`, elsewhere from `@k8ordo/router`.

```tsx
<a href="/products/42">Product</a>
<a href={href('/products/:id', { id: 42 })}>Product</a>
```

Wrap a path outside the table, such as a file in `public/`, in `withBase()`, from the same package.

```tsx
<link href="/favicon.ico" rel="icon" />
<link href={withBase('/favicon.ico')} rel="icon" />
```

Code that navigates or redirects takes the same URL.

```ts
navigation.navigate(href('/login'));
redirect(href('/login'));
```

A test that hands a path to a page through Playwright's `page.evaluate` builds the URL outside and passes it in, since the function runs in the browser:

```ts
await page.evaluate(
  (to) => navigation.navigate(to).finished,
  href('/products/:id', { id: 42 }),
);
```

### Message

```text
This path is written as a string, so the route table does not check it. Build a URL of the table with `href()`, or wrap a path outside it in `withBase()`.
```

## `k8ordo/no-module-level-text`

Reports a call to `@k8ordo/i18n`'s `text()` that runs once, as its module is evaluated. In the `i18n` preset.

### Reports

- A `text()`, under whatever name the file imported it from `@k8ordo/i18n`, that is not inside a function: at module scope, in data at module scope, in a static field, a static block or a decorator.

### Leaves

- A call inside a function, a method, an arrow function or a default parameter.
- A call in an instance field's initializer, which runs for each instance.
- A `text` imported from anywhere else, or hidden by a binding of the same name.

### Fix

Call `text()` in the function that renders the words. Data at module scope holds a function that calls it, and the component calls that function.

```tsx
export const save = text({ ja: '保存', en: 'Save' });
export const save = () => text({ ja: '保存', en: 'Save' });
```

```tsx
export function SaveButton() {
  return <button type="submit">{save()}</button>;
}
```

### Message

```text
`text()` here runs once, as the module loads, and keeps the locale current then. Call it inside the function that renders the words, and keep `() => text(…)` in data at module scope.
```
