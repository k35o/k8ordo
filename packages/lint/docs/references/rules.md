# Rules

What each rule reports, what it leaves, and how to fix what it reports.

## `k8ordo/no-limited-availability`

Reports JavaScript, HTML and SVG that `web-features` does not count as Baseline newly available. In the `baseline` preset.

### Reports

- A global that is not, such as `EyeDropper` or `documentPictureInPicture`, also reached as `window.`, `self.` or `globalThis.`, unless a binding in the file of that name hides it. It is reported once, not again for each member after it.
- A static member of a global, such as `Error.isError` or `Symbol.dispose`, and a member of a global that holds the one instance of an interface, such as `navigator.userAgentData` or `document.fullscreenElement`.
- An HTML element, attribute or attribute value written in JSX, such as `<fencedframe>`, `<dialog closedby>` or `<div popover="hint">`. A prop React renames is read as the attribute it writes: `htmlFor` as `for`, `className` as `class`.
- An SVG element or attribute inside `<svg>`, with a camel-cased prop read as its attribute (`transformOrigin` as `transform-origin`). The children of `<foreignObject>` are HTML again.
- `using` and `await using`.

A use behind a check that the feature exists, such as `'EyeDropper' in window`, is reported too: the family carries no fallback.

### Leaves

- What `web-features` does not know, such as `process.env` or a custom element.
- A name in a type position, such as `Temporal.PlainDate` in an annotation.
- A member reached with brackets, such as `navigator[key]`, whose name is a value the rule does not read.
- The props of a component, such as `<Dialog closedby="any">`.
- A module that imports `server-only`, which never reaches the browser.
- What a JS plugin cannot see: a member of an instance (`element.moveBefore()`, `element.popover = 'hint'`), HTML written as a string (`document.createElement('…')`, `setAttribute(…)`), `.html` files and CSS.

### Fix

Write what every core browser ships. Where a page uses a feature some of them lack, knowing what those browsers do without it, disable the rule on that line and give the reason:

```ts
/* oxlint-disable-next-line k8ordo/no-limited-availability --
   No Fullscreen API on iPhone: the button is not shown. */
await document.exitFullscreen();
```

When every core browser ships a feature already and `web-features` does not count it yet, update `web-features`. It publishes new data each week.

### Message

```text
`EyeDropper` is not Baseline newly available: web-features counts it as `api.EyeDropper` of `eyedropper`, which not every core browser ships. Write what they all ship, or, if they all ship this already, update `web-features`.
```

### Errors

The rule reads `web-features` as it first runs, and throws there when it cannot:

```text
Error: k8ordo/no-limited-availability: install `web-features` beside `@k8ordo/lint`. The rule reads Baseline from it.
```

```text
TypeError: k8ordo/no-limited-availability: `web-features` holds no Baseline status by compat key. Install `web-features` 3.50.0 or a later 3.x.
```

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
