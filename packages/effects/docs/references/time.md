# Time

Calling back on a timer, after a wait, or on every frame.

## `useInterval`

```ts
function useInterval(ms: number | null, callback: () => void): void;
```

Calls `callback` every `ms` milliseconds while the component is mounted.

### Behavior

- `null` stops it. A different `ms` starts the count again. A new callback does not.
- Under a hidden `<Activity>` nothing ticks, and the count starts again when it is shown.

### Errors

An `ms` that is negative, infinite or `NaN` throws `useInterval: ms must be a non-negative number of milliseconds or null, got -5` (`RangeError`).

### Example

```tsx
const [now, setNow] = useState(() => Date.now());
useInterval(1000, () => setNow(Date.now()));
```

## `useTimeout`

```ts
function useTimeout(ms: number | null, callback: () => void): () => void;
```

Calls `callback` once, `ms` milliseconds after the component mounts.

### Returns

`restart`, which starts the wait again from the next commit. Its identity is stable.

### Behavior

- `null` cancels the wait. A different `ms` starts it again. A new callback does not.
- `restart` after the callback has run schedules it again, so the callback runs once per round. `restart` while `ms` is `null` schedules nothing.
- Under a hidden `<Activity>` the wait is cleared, and the full `ms` is waited again when it is shown.
- A watchdog that restarts on every sign of life is `useTimeout(ms, giveUp)` with `restart` called from that sign, such as `useBroadcastChannel(name, { parse, onMessage: restart })`.

### Errors

The same `RangeError` as `useInterval`, starting with `useTimeout:`.

### Example

```tsx
const restart = useTimeout(5000, () => setVisible(false));
return <div onPointerMove={restart}>…</div>;
```

## `useAnimationFrame`

```ts
function useAnimationFrame(
  running: boolean,
  callback: (time: DOMHighResTimeStamp) => void,
): void;
```

Calls `callback` on every animation frame while `running` is `true`.

### Behavior

- `false` stops it. Pass `true` to run for as long as the component is mounted.
- The callback receives the frame's timestamp.

### Example

```tsx
const [angle, setAngle] = useState(0);
useAnimationFrame(spinning, (time) => setAngle((time / 10) % 360));
```
