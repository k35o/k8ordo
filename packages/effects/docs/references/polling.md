# Polling

Asking a server again and again, at an interval the answer decides.

## `usePolling`

```ts
function usePolling<K extends string | number | boolean>(
  key: K | null,
  poll: (key: K, signal: AbortSignal) => Promise<number | null>,
): void;
```

Calls `poll` once mounted, then again each time the milliseconds it resolved to have passed.

### Parameters

| Name   | Type                                       | Description                                                                                                                               |
| ------ | ------------------------------------------ | ----------------------------------------------------------------------------------------------------------------------------------------- |
| `key`  | `string \| number \| boolean \| null`      | What polling restarts on. `null` stops it. An object is a type error, since one built during a render would restart polling every render. |
| `poll` | `(key, signal) => Promise<number \| null>` | Asks once. Resolves to the milliseconds until the next call, or `null` to stop. It is always the latest render's function.                |

### Returns

Nothing.

### Behavior

- The next call is scheduled after the previous one resolves, so calls never overlap. Backing off or asking sooner is the value `poll` resolves to.
- `null` stops polling until the key changes or the component mounts again.
- A new key, or unmounting, aborts the call in flight through `signal` and clears the pending wait. A rejection after the abort, such as `fetch`'s `AbortError`, is ignored.
- A rejection, or a throw inside `poll`, stops polling and is thrown in the next render, to the nearest error boundary. To keep polling after a failure, catch it inside `poll` and resolve to a delay.
- In development under `<StrictMode>`, `poll` is called twice on mount, and the first call's `signal` is already aborted.
- Under a hidden `<Activity>` the call in flight is aborted, and polling starts again at once when it is shown.
- A hidden tab does not stop it: `poll` keeps being called, as often as the browser lets a background tab's timers run. To pause it there, pass `null` as `key`.

### Errors

A delay that is not `null` and not a non-negative finite number throws `usePolling: poll must resolve to a non-negative number of milliseconds or null, got -1` (`TypeError`), in the next render.

### Example

```tsx
usePolling(jobId, async (id, signal) => {
  const response = await fetch(`/api/jobs/${id}`, { signal });
  const job = await response.json();
  setJob(job);
  return job.done ? null : 1000;
});
```

## Types

| Type         | What it is                     |
| ------------ | ------------------------------ |
| `PollingKey` | `string \| number \| boolean`. |
