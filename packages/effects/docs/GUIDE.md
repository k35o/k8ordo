# @k8ordo/effects

Keeping a React component in step with the systems outside React, without writing `useEffect`: the network, fullscreen, the page's scroll, `window` and `document` events, other tabs, the clock, a server asked again, and values that load in the browser. Each hook names the system it talks to, reads it without a hydration mismatch, and calls the latest render's callback.

## Install

```bash
pnpm add @k8ordo/effects
```

It needs React and React DOM 19.3 or later. Every hook runs in a Client Component, and nothing needs registering.

## Quick start

```tsx title="src/components/slides.tsx"
'use client';

import { useOnline, useWindowEvent } from '@k8ordo/effects';
import { useState } from 'react';

export function Slides({ slides }: { slides: string[] }) {
  const [index, setIndex] = useState(0);
  const online = useOnline();
  useWindowEvent('keydown', (event) => {
    if (event.key === 'ArrowRight')
      setIndex(Math.min(index + 1, slides.length - 1));
    if (event.key === 'ArrowLeft') setIndex(Math.max(index - 1, 0));
  });
  return (
    <section>
      {online ? null : <p>You are offline.</p>}
      <p>{slides[index]}</p>
    </section>
  );
}
```

The server renders the first slide as online. After hydration the arrow keys move between slides: the handler reads the current `index` without a dependency list, and the listener goes when `Slides` unmounts. When the browser goes offline, the notice appears.

## Hooks

| System            | Hook                                 | Returns        | On the server and while hydrating |
| ----------------- | ------------------------------------ | -------------- | --------------------------------- |
| The network       | `useOnline`                          | the value      | `true`                            |
| Fullscreen        | `useFullscreen`                      | `[value, set]` | `false`                           |
| The page's scroll | `useScrollDirection`                 | the value      | `null`                            |
| Events            | `useWindowEvent`, `useDocumentEvent` | nothing        | nothing runs                      |
| Other tabs        | `useBroadcastChannel`                | `post`         | nothing runs                      |
| The clock         | `useInterval`, `useAnimationFrame`   | nothing        | nothing runs                      |
| The clock         | `useTimeout`                         | `restart`      | nothing runs                      |
| A server          | `usePolling`                         | nothing        | nothing runs                      |
| A browser read    | `defineResource`, `useResource`      | the value      | the `<Suspense>` fallback         |

## Rules

- One hook per system. There is no `useMount` or `useEffectOnce`: they are `useEffect` under another name.
- What the hook attaches to comes first and the callback last. `null` in the first argument stops it (`false` for `useAnimationFrame`).
- A callback is always the latest render's. Changing it never subscribes again; only the first argument does.
- A value hook returns its server value on the server and while hydrating, then the browser's, so hydration never mismatches.
- A mistake in an argument is refused by name during the render, so it reaches the nearest error boundary: `useInterval: ms must be a non-negative number of milliseconds or null, got -5`.
- A message from another tab is parsed before it is used, since another tab may run an older deployment.
- A resource loads once per key, only in the browser.

## What needs no hook

`useEffect` is React's escape hatch: keep it out of application code. Outside systems go through this package's hooks; everything else has a way of its own:

| To do                                   | Write                                                                     |
| --------------------------------------- | ------------------------------------------------------------------------- |
| Set the title or a `<meta>`             | Render `<title>` or `<meta>` in the component.                            |
| Listen to an element's events           | Its `on*` prop, or a ref callback that returns its cleanup.               |
| Follow the viewport or container size   | CSS media and container queries.                                          |
| Open and close a part                   | `popover`, `<dialog>`, `command` and `commandfor`.                        |
| Render a part only the browser can draw | `use(browser())` from `react-dom` under a `<Suspense>`.                   |
| Read data the server can read           | A Server Component passes the promise down, and the client calls `use()`. |
| Change data                             | Actions: a Server Function with `useActionState` or `useTransition`.      |

## What it does not own

- What is kept across loads, the `storage` event included: `@k8ordo/state`.
- The colour scheme and `prefers-color-scheme`: `@k8ordo/color-scheme`.
- The pathname, navigation, scroll on back and forward, and page views: `@k8ordo/router` and `@k8ordo/framework`.
- Copying to the clipboard, toasts and overlays: `@k8ordo/ui`.

## Reference

- [Browser state](references/browser-state.md): `useOnline`, `useFullscreen`, `useScrollDirection`
- [Events](references/events.md): `useWindowEvent`, `useDocumentEvent`
- [Other tabs](references/other-tabs.md): `useBroadcastChannel`
- [Time](references/time.md): `useInterval`, `useTimeout`, `useAnimationFrame`
- [Polling](references/polling.md): `usePolling`
- [Resources](references/resources.md): `defineResource`, `useResource`, `refresh`
- [Testing](references/testing.md): `resetResources` and how to drive each system in a test
