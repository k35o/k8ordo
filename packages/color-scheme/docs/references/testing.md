# Testing

Rendering components that use the scheme in a test, and putting everything back between tests.

## `resetColorScheme`

```ts
import { resetColorScheme } from '@k8ordo/color-scheme/testing';

function resetColorScheme(): void;
```

Puts the page back to a first visit.

### Behavior

- It removes the stored choice, the `data-color-scheme` attribute on `<html>` and every theme-color `<meta>` the script wrote, then calls `@k8ordo/state`'s `resetState()`, which empties every state's store.
- It runs in a browser, since it touches `localStorage` and `document`.
- Unmount the components first. A mounted component keeps its store.

### Example

```tsx
import { defineColorScheme, ColorSchemeProvider } from '@k8ordo/color-scheme';
import { resetColorScheme } from '@k8ordo/color-scheme/testing';
import { afterEach, expect, test } from 'vitest';
import { cleanup, render } from 'vitest-browser-react';

const scheme = defineColorScheme();

afterEach(() => {
  cleanup();
  resetColorScheme();
});

test('stores the choice', async () => {
  const screen = await render(<SchemeToggle />, {
    wrapper: ({ children }) => (
      <ColorSchemeProvider scheme={scheme}>{children}</ColorSchemeProvider>
    ),
  });
  await screen.getByRole('button', { name: 'Dark' }).click();
  await expect
    .poll(() => document.documentElement.getAttribute('data-color-scheme'))
    .toBe('dark');
});
```

## Notes

- A component rendered in the test's browser has no script: React does not run an inline `<script>` it creates. The attribute the test sees is the provider's.
- The test browser's system preference is light unless the test runner emulates dark, so `'system'` resolves to light.
- Change the choice through `update`, or by clicking the component. A `localStorage.setItem` of your own is not seen in the same tab.
