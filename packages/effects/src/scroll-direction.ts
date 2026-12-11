'use client';

import { useCallback, useSyncExternalStore } from 'react';

export type ScrollDirection = 'up' | 'down';

export type ScrollDirectionOptions = {
  /**
   * Scrolling down within this many CSS pixels of the top leaves the
   * direction as it was, so a header that hides on the way down stays put at
   * the top of the page. `0` by default.
   */
  readonly threshold?: number;
};

type Tracker = {
  direction: ScrollDirection | null;
  readonly listeners: Set<() => void>;
  stop: () => void;
};

const trackers = new Map<number, Tracker>();

const track = (threshold: number): Tracker => {
  const controller = new AbortController();
  const tracker: Tracker = {
    direction: null,
    listeners: new Set(),
    stop: () => {
      controller.abort();
    },
  };
  let previousY = window.scrollY;
  window.addEventListener(
    'scroll',
    () => {
      const y = window.scrollY;
      let next = tracker.direction;
      if (y > previousY && y > threshold) next = 'down';
      else if (y < previousY) next = 'up';
      previousY = y;
      if (next === tracker.direction) return;
      tracker.direction = next;
      for (const listener of tracker.listeners) listener();
    },
    { passive: true, signal: controller.signal },
  );
  return tracker;
};

const noDirection = (): null => null;

/**
 * Which way the page last scrolled vertically: `'down'`, `'up'`, or `null`
 * until it has moved. `null` on the server and while hydrating.
 *
 * Every component that asks with the same `threshold` reads one record, so a
 * header and a dock that hide together never disagree.
 */
export const useScrollDirection = ({
  threshold = 0,
}: ScrollDirectionOptions = {}): ScrollDirection | null => {
  if (!Number.isFinite(threshold) || threshold < 0) {
    throw new TypeError(
      `useScrollDirection: threshold must be a non-negative number of pixels, got ${String(threshold)}`,
    );
  }
  const subscribe = useCallback(
    (onChange: () => void): (() => void) => {
      const tracker = trackers.get(threshold) ?? track(threshold);
      trackers.set(threshold, tracker);
      tracker.listeners.add(onChange);
      return () => {
        tracker.listeners.delete(onChange);
        if (tracker.listeners.size > 0) return;
        tracker.stop();
        trackers.delete(threshold);
      };
    },
    [threshold],
  );
  const read = useCallback(
    (): ScrollDirection | null => trackers.get(threshold)?.direction ?? null,
    [threshold],
  );
  return useSyncExternalStore(subscribe, read, noDirection);
};
