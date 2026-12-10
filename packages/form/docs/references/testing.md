# Testing

Testing a form's derivation and its reading in Node, and putting registered words back between tests.

## `resetMessages`

```ts
import { resetMessages } from '@k8ordo/form/testing';

function resetMessages(): void;
```

Forgets every dictionary `registerMessages` added, back to the built-in `en` and `ja`. Pair it with `@k8ordo/i18n/testing`'s `resetLocales()` in `afterEach`.

## Testing in Node

`prepareForm` and `parseForm` are plain functions, so a test calls them directly with a `FormData` it builds:

```ts
import { parseForm, prepareForm } from '@k8ordo/form/server';
import { expect, test } from 'vitest';

import { talkForm } from '../src/lib/talk-form';

test('refuses an empty title in the same words as the browser', () => {
  const data = new FormData();
  data.set('title', '');
  data.set('email', 'k8o@example.com');
  const parsed = parseForm(talkForm, data);
  expect(parsed.state.errors?.title).toBe(
    prepareForm(talkForm).fields.title.messages.valueMissing,
  );
});
```

`useForm` runs in a browser test, where a real `<form>` and its controls exist.
