# Testing

Testing the table, the links and the pages that navigate.

## `resetRouter`

```ts
import { resetRouter } from '@k8ordo/router/testing';

function resetRouter(): void;
```

Forgets what the router keeps per document: every recorded scroll position, including the copy in `sessionStorage`, and the pending pathname a `<Router>` unmounted mid-load leaves for the next test.

### Behavior

- Unmount what was rendered first.
- It calls `sessionStorage.removeItem`, so it throws where storage access throws.

### Example

```ts
afterEach(async () => {
  await cleanup();
  resetRouter();
});
```

## The table and the links

`defineRoutes`, `routes.match`, `matchPath` and `href` are plain functions. Test them in Node, with no browser.

```ts
test('a product page matches its id', () => {
  expect(routes.match('/products/42')?.params).toEqual({ id: '42' });
  expect(href('/products/:id', { id: 42 })).toBe('/products/42');
});
```

`href` reads `import.meta.env.BASE_URL`. To test under a base, stub it: `vi.stubEnv('BASE_URL', '/docs/')`.

## Pages that navigate

Mount `<Router>` in a browser test, then follow a link or call `navigation.navigate()`.

- Outside a mounted `<Router>`'s table, `navigation.navigate()` in the test page is a document load, which ends the test run. For a move made to set up or tear down a test, add a `navigate` listener that intercepts it: `if (event.canIntercept) event.intercept()`.
- Return to the start URL in `afterEach`.
- Inside the test runner's iframe, Firefox and WebKit do not restore the scroll position on back and forward. Test position restoring on a top-level page, driven by Playwright.
