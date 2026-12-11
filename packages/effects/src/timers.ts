'use client';

import { useEffect, useEffectEvent, useReducer } from 'react';

const assertDelay = (api: string, ms: number | null): void => {
  if (ms === null || (Number.isFinite(ms) && ms >= 0)) return;
  throw new TypeError(
    `${api}: ms must be a non-negative number of milliseconds or null, got ${String(ms)}`,
  );
};

/**
 * Calls `callback` every `ms` milliseconds while the component is mounted,
 * the latest render's callback each time. `null` stops it; a new `ms` starts
 * the count again.
 */
export const useInterval = (ms: number | null, callback: () => void): void => {
  assertDelay('useInterval', ms);
  const tick = useEffectEvent(callback);
  useEffect(() => {
    if (ms === null) return undefined;
    const id = setInterval(() => {
      tick();
    }, ms);
    return () => {
      clearInterval(id);
    };
  }, [ms]);
};

/**
 * Calls `callback` before every frame the browser paints while the component
 * is mounted and `running` is `true`, the latest render's callback each time,
 * with the frame's timestamp. `false` stops it — work spread over frames stops
 * once it is done.
 */
export const useAnimationFrame = (
  running: boolean,
  callback: (time: DOMHighResTimeStamp) => void,
): void => {
  const onFrame = useEffectEvent(callback);
  useEffect(() => {
    if (!running) return undefined;
    let frame = requestAnimationFrame(function tick(time) {
      onFrame(time);
      frame = requestAnimationFrame(tick);
    });
    return () => {
      cancelAnimationFrame(frame);
    };
  }, [running]);
};

/**
 * Calls `callback` once, `ms` milliseconds after the component mounts, unless
 * it unmounts first. `null` cancels it. Returns `restart`, which starts the
 * wait again from now — a watchdog restarts it on every sign of life — and
 * re-renders the component to do so.
 */
export const useTimeout = (
  ms: number | null,
  callback: () => void,
): (() => void) => {
  assertDelay('useTimeout', ms);
  const fire = useEffectEvent(callback);
  const [round, restart] = useReducer((count: number) => count + 1, 0);
  useEffect(() => {
    if (ms === null) return undefined;
    const id = setTimeout(() => {
      fire();
    }, ms);
    return () => {
      clearTimeout(id);
    };
  }, [ms, round]);
  return restart;
};
