import { pageChangeSlot } from './globals';

export type PageChange = {
  owner: object | null;
  readonly listeners: Set<() => void>;
};

const pageChange = (): PageChange => {
  let current = pageChangeSlot.get();
  if (current === undefined) {
    current = { owner: null, listeners: new Set() };
    pageChangeSlot.set(current);
  }
  return current;
};

const announce = (change: PageChange): void => {
  for (const listener of change.listeners) listener();
};

/**
 * Marks a page change of `@k8ordo/router` whose URL has not committed: the
 * next page is loading, and the URL and the tree on screen are still the
 * page being left. Returns the function that ends it, once it commits or is
 * called off; ending one that a later page change took over does nothing.
 */
export const startPageChange = (): (() => void) => {
  const change = pageChange();
  const owner = {};
  const was = change.owner;
  change.owner = owner;
  if (was === null) announce(change);
  return () => {
    if (change.owner !== owner) return;
    change.owner = null;
    announce(change);
  };
};

/**
 * Whether a page change is loading with its URL not committed yet.
 * `@k8ordo/state` writes nothing to the URL meanwhile: a write is a
 * navigation of its own, and it would call the page change off.
 */
export const pageChangeLoading = (): boolean => pageChange().owner !== null;

/**
 * Calls `onChange` when a page change starts loading and when it ends, and
 * returns the function that stops it.
 */
export const subscribePageChange = (onChange: () => void): (() => void) => {
  const change = pageChange();
  change.listeners.add(onChange);
  return () => {
    change.listeners.delete(onChange);
  };
};
