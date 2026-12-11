'use client';

import { useEffect, useEffectEvent, useState } from 'react';

/**
 * What a poll restarts on. A primitive, because it is compared with
 * `Object.is`: an object made during render would restart it every render.
 */
export type PollingKey = string | number | boolean;

/**
 * Calls `poll` after the component mounts, then again as many milliseconds
 * later as it resolves to, until it resolves to `null` or the component
 * unmounts. A new `key` aborts the call in flight (through `signal`) and
 * starts again; `null` stops polling. `poll` is the latest render's, so it
 * reads current props and state.
 *
 * A rejected poll stops polling and is thrown during the next render, for
 * the nearest error boundary.
 */
export const usePolling = <K extends PollingKey>(
  key: K | null,
  poll: (key: K, signal: AbortSignal) => Promise<number | null>,
): void => {
  const run = useEffectEvent(poll);
  const [failure, setFailure] = useState<{ readonly error: unknown } | null>(
    null,
  );
  useEffect(() => {
    if (key === null) return undefined;
    const controller = new AbortController();
    let timer: ReturnType<typeof setTimeout> | undefined;
    const step = async (): Promise<void> => {
      let delay: number | null;
      try {
        delay = await run(key, controller.signal);
        if (delay !== null && !(Number.isFinite(delay) && delay >= 0)) {
          throw new TypeError(
            `usePolling: poll must resolve to a non-negative number of milliseconds or null, got ${String(delay)}`,
          );
        }
      } catch (error) {
        if (!controller.signal.aborted) setFailure({ error });
        return;
      }
      if (controller.signal.aborted || delay === null) return;
      timer = setTimeout(() => {
        void step();
      }, delay);
    };
    void step();
    return () => {
      controller.abort();
      clearTimeout(timer);
    };
  }, [key]);
  if (failure !== null) throw failure.error;
};
