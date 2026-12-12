'use client';

import { RequestSeedContext, TreePathname } from '@k8ordo/contracts';
import type { ValuesOf } from '@k8ordo/field';
import { use, useCallback, useMemo, useSyncExternalStore } from 'react';

import type { CookieState } from './cookie-state';
import type { MemoryState } from './memory-state';
import type { HashOf, PageState, SlotOf } from './page-state';
import type { LocalState, SessionState } from './storage-state';
import type { Patch, Store, UpdateHandle } from './store/core';
import { kindOf } from './store/kind';
import type { UpdateOptions } from './store/page-store';
import type { StateValues } from './values';

export type AnyState =
  | PageState
  | LocalState
  | SessionState
  | CookieState
  | MemoryState;

/**
 * The state a definition holds, as the first item `useAppState` returns:
 * `StateOf<typeof listState>`. A page state's url, entry and hash values
 * share one object.
 */
export type StateOf<Def extends AnyState> =
  Def extends PageState<infer Url, infer Entry, infer Hash>
    ? SlotOf<Url> & SlotOf<Entry> & HashOf<Hash>
    : Def extends LocalState<infer Fields>
      ? ValuesOf<Fields>
      : Def extends SessionState<infer Fields>
        ? ValuesOf<Fields>
        : Def extends CookieState<infer Fields>
          ? ValuesOf<Fields>
          : Def extends MemoryState<infer Values>
            ? Values
            : never;

/**
 * The second item `useAppState` returns: lays a patch — values, or a
 * function of the current state returning them — over the state, and
 * returns the write's handle. Takes `UpdateOptions` on a page state only.
 */
export type UpdateFn<Def extends AnyState> = (
  patch:
    | Readonly<Partial<StateOf<Def>>>
    | ((current: StateOf<Def>) => Partial<StateOf<Def>>),
  // history:'push'/'replace' is a navigation concept; only the page kind has
  // a navigation behind it, so only there does the parameter exist at all.
  ...rest: Def extends PageState ? [options?: UpdateOptions] : []
) => UpdateHandle;

const storeOf = (def: AnyState): Store => kindOf(def).store();

const FULL = '*';

export function useAppState<Def extends AnyState>(
  def: Def,
): [StateOf<Def>, UpdateFn<Def>];
export function useAppState<
  Def extends AnyState,
  const Key extends Extract<keyof StateOf<Def>, string>,
>(def: Def, keys: readonly Key[]): [Pick<StateOf<Def>, Key>, UpdateFn<Def>];
export function useAppState(
  def: AnyState,
  picked?: readonly string[],
): [StateValues, (patch: Patch, options?: UpdateOptions) => UpdateHandle] {
  // The signature both normalizes an inline key array (no useMemo required
  // at the call site) and serves as the pick-cache slot in the store.
  const sig = picked === undefined ? FULL : JSON.stringify(picked.toSorted());
  const keys = useMemo(
    () => (sig === FULL ? null : (JSON.parse(sig) as readonly string[])),
    [sig],
  );

  // A page state reads the URL of the tree it renders in, not the address
  // bar's, which moves on before the next tree is on screen.
  const tree = def.kind === 'page' ? use(TreePathname) : null;
  const subscribe = useCallback(
    (notify: () => void) => storeOf(def).subscribe(keys, notify, tree),
    [def, keys, tree],
  );
  const getSnapshot = useCallback(
    () => storeOf(def).getSnapshot(sig, keys, tree),
    [def, sig, keys, tree],
  );
  const seed = use(RequestSeedContext);
  // useSyncExternalStore compares snapshots by identity, so the hydration one
  // has to be the same object on every call. It is built with the render
  // rather than memoized inside the getter, which would be a render-phase
  // write to a value the next render still reads.
  const serverSnapshot = useMemo(() => {
    const base = kindOf(def).initial(seed);
    if (keys === null) {
      return base;
    }
    const pick: StateValues = {};
    for (const key of keys) pick[key] = base[key];
    return pick;
  }, [def, seed, keys]);
  const getServerSnapshot = useCallback(() => serverSnapshot, [serverSnapshot]);

  const state = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
  const update = useCallback(
    (patch: Patch, updateOptions?: UpdateOptions) =>
      storeOf(def).update(patch, updateOptions, tree),
    [def, tree],
  );
  return [state, update];
}
