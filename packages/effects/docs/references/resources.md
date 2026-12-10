# Resources

Values that load in the browser and are read with Suspense: once per key, kept for the life of the page, and loaded again on request.

## `defineResource`

```ts
function defineResource<K extends ResourceKey, T>(options: {
  load: (key: K) => Promise<T>;
}): Resource<K, T>;
```

Defines a resource. It is not a hook: define it once in a module.

### Parameters

| Name           | Type                     | Description                                                                                                                                                              |
| -------------- | ------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `options.load` | `(key: K) => Promise<T>` | Loads the value for a key. It runs in the browser, during a render, so it should read: a `fetch` of a GET route, or a browser API. Never call a Server Function from it. |

### Returns

A `Resource` with `refresh(key)`.

### Behavior

- Each key loads once and is kept for the life of the page. Keys that turn into the same JSON share an entry; JSON keeps property order, so `{ a, b }` and `{ b, a }` are two entries.
- A throw inside `load` is kept as a rejection, as an asynchronous one is. A rejected key stays rejected until `refresh(key)`.
- The module has no `'use client'`, so a Server Component can import a resource's module, for example to `preload` what `load` will fetch.
- `refresh(key)` starts a new load at once, even for a key nobody reads yet, and then re-renders that key's readers with a state update. Inside `startTransition`, readers keep the current value until the new one arrives; outside a transition, the nearest `<Suspense>` shows its fallback.

## `useResource`

```ts
function useResource<K extends ResourceKey, T>(
  resource: Resource<K, T>,
  key: K,
): T;
```

Reads the value for `key`, suspending until it arrives.

### Returns

The loaded value. A rejection goes to the nearest error boundary.

### Behavior

- It needs a `<Suspense>` above it.
- On the server it never loads: the server renders the nearest `<Suspense>` fallback, and the browser loads after hydration. A cache on the server would be shared by every request.
- Every reader of a key gets the same promise, so two readers load once.
- With the key from `useDeferredValue`, or changed inside `startTransition`, the old value stays on screen while the new key loads.

### Example

```tsx title="src/lib/weather.ts"
import { defineResource } from '@k8ordo/effects';

export const weather = defineResource({
  load: async (city: string) => {
    const response = await fetch(
      `/api/weather?city=${encodeURIComponent(city)}`,
    );
    return (await response.json()) as { temperature: number };
  },
});
```

```tsx title="src/components/weather.tsx"
'use client';

import { useResource } from '@k8ordo/effects';
import { startTransition } from 'react';

import { weather } from '../lib/weather';

export function Weather({ city }: { city: string }) {
  const { temperature } = useResource(weather, city);
  return (
    <p>
      {temperature}°C
      <button
        onClick={() => startTransition(() => weather.refresh(city))}
        type="button"
      >
        Refresh
      </button>
    </p>
  );
}
```

## Types

| Type                    | What it is                                                               |
| ----------------------- | ------------------------------------------------------------------------ |
| `Resource<K, T>`        | What `defineResource` returns.                                           |
| `ResourceKey`           | A key: a string, number, boolean, `null`, or an array or object of them. |
| `ResourceOptions<K, T>` | The options of `defineResource`.                                         |
