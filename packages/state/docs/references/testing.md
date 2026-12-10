# Testing

Helpers for tests, from `@k8ordo/state/testing`. They are not in the main entry.

## `mountPageUrl`

```ts
function mountPageUrl(url?: { search?: string; hash?: string }): () => void;
```

Puts a search and a fragment in the page's URL and plays the router, so a page state's URL writes stay in the document. Returns the cleanup.

### Parameters

| Name     | Type     | Description                                                                                     |
| -------- | -------- | ----------------------------------------------------------------------------------------------- |
| `search` | `string` | Params added to the ones the page already has, in the spelling given. A leading `?` is dropped. |
| `hash`   | `string` | The fragment, without `#`. `''` clears it.                                                      |

### Returns

A cleanup function. Unmount the components before calling it.

### Behavior

- It intercepts same-document navigations the way `@k8ordo/router` does, without moving the scroll position or the focus, so an update to a url field changes the URL instead of loading a new document.
- The cleanup calls `resetState`, drops any write still waiting, puts back the URL and the history entry's state it found, and stops intercepting.

### Example

```tsx
import { mountPageUrl } from '@k8ordo/state/testing';
import { afterEach, beforeEach, expect, test } from 'vitest';
import { render } from 'vitest-browser-react';

let cleanup: () => void;
beforeEach(() => {
  cleanup = mountPageUrl({ search: 'page=2' });
});
afterEach(() => {
  cleanup();
});

test('shows the page in the URL', async () => {
  const screen = await render(<Pager />);
  await expect.element(screen.getByText('Page 2')).toBeVisible();
});
```

## `resetState`

```ts
function resetState(): void;
```

Disposes every store, so the next read creates them again from the URL, the storage and the cookies.

### Behavior

- It removes the stores' listeners, drops writes still waiting, and starts a memory state from `initial` again.
- It does not touch the URL, the storage or the cookies.
- Unmount the components first: a mounted component keeps the store it read.

### Example

```ts
import { resetState } from '@k8ordo/state/testing';
import { afterEach } from 'vitest';
import { cleanup } from 'vitest-browser-react';

afterEach(() => {
  cleanup();
  resetState();
  localStorage.clear();
});
```

## Types

| Type      | What it is                           |
| --------- | ------------------------------------ |
| `PageUrl` | `{ search?: string; hash?: string }` |
