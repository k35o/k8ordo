# Testing

Putting resources back between tests, and driving each system from a test.

## `resetResources`

```ts
import { resetResources } from '@k8ordo/effects/testing';

function resetResources(): void;
```

Empties every resource's cache, so the next read of any key loads again. Call it in `afterEach` between tests that read the same resource.

### Example

```ts
import { resetResources } from '@k8ordo/effects/testing';
import { afterEach } from 'vitest';
import { cleanup } from 'vitest-browser-react';

afterEach(() => {
  cleanup();
  resetResources();
});
```

## Driving each system

Nothing else keeps state between tests: listeners, channels and timers go when the component unmounts.

- **The clock:** fake timers drive `useInterval`, `useTimeout` and `usePolling`'s waits. For `usePolling`, advance with `vi.advanceTimersByTimeAsync`. For `useAnimationFrame`, fake `requestAnimationFrame`, `cancelAnimationFrame` and `performance` too.
- **The network:** a test browser cannot go offline. Define `navigator.onLine` with a getter, dispatch `offline` or `online` on `window`, and delete the property afterwards.
- **Other tabs:** a second `new BroadcastChannel(name)` in the same page receives what the hook posts and delivers to it. Use a fresh name per test.
- **Fullscreen:** a click's user activation lingers for seconds, so to test a refusal, make `requestFullscreen` reject.
- **The page's scroll:** add a tall spacer, call `window.scrollTo`, and wait for the `scroll` event.
