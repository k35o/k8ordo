# Testing

Defining the set in a test, setting the locale, and putting everything back.

## `resetLocales`

```ts
import { resetLocales } from '@k8ordo/i18n/testing';

function resetLocales(): void;
```

Leaves no locale set. What runs next reads as an application with no set: `text()` throws, and `@k8ordo/ui` and `@k8ordo/form` speak Japanese.

## Setting up a test

- A test runner runs no framework entry, so import `src/i18n.ts` in `setupFiles`, and at the top of `.storybook/preview.tsx`.
- In Node, set the locale with `locales.run('en', () => …)`.
- In a browser test, change the URL: `history.replaceState(null, '', '/en/…')`, and put it back afterwards. `run` throws in a browser. jsdom and happy-dom count as browsers.
- The last set defined is the one `text()` reads. A test file that defines another set replaces it; define the application's set again in `beforeEach`.

### Example

```ts title="vitest.setup.ts"
import './src/i18n';
```

```ts
import { locales } from '../src/i18n';
import { added } from '../src/lib/cart-text';

test('reads in English', () => {
  expect(locales.run('en', () => added('Tea'))).toBe('Added Tea');
});
```
