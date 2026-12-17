import {
  normalizePathname,
  pageChangeLoading,
  subscribePageChange,
  subscribeUrl,
} from '@k8ordo/contracts';

import type { PageInternals, PageState } from '../page-state';
import { isRecord, sameValue } from '../values';
import type { StateValues } from '../values';
import {
  createHandle,
  createStoreCore,
  resolvePatch,
  settledHandle,
} from './core';
import type { Frozen, Handle, Patch, Store, UpdateHandle } from './core';
import { getOrCreateStore } from './registry';

export type UpdateOptions = {
  /**
   * `replace` by default: an update is a refinement of the current entry.
   * Opt into `push` for the updates the back button should undo. It applies
   * only when a url value or the hash changes; an entry-only write rewrites
   * the current entry in place.
   */
  history?: 'push' | 'replace';
};

// WebKit は同じ文書への navigate を 10 秒に 200 回までしか通さず、超えた分を
// QuotaExceededError で断る。入力ごとに書くスライダーは数秒で届くので、replace の
// 書き込みは間をあける。枠は文書に 1 つなので、どの page store も同じ時刻を見る
const URL_WRITE_INTERVAL = 100;
let lastUrlWrite = Number.NEGATIVE_INFINITY;

const storedEntryState = (): unknown => navigation.currentEntry?.getState();

type Live = { url: StateValues; entry: StateValues; hash: StateValues };

const readLive = (def: PageState, page: PageInternals): Live => {
  const url =
    page.url === null
      ? {}
      : page.url.parse(new URL(location.href).searchParams);
  const hash =
    page.hash === null ? {} : { hash: page.hash.parse(location.hash) };
  if (page.entry === null) return { url, entry: {}, hash };
  const stored = storedEntryState();
  return {
    url,
    entry: page.entry.parse(isRecord(stored) ? stored[def.key] : undefined),
    hash,
  };
};

const livePathname = (): string => normalizePathname(location.pathname);

const createPageStore = (def: PageState, page: PageInternals): Store => {
  const initial = readLive(def, page);
  const core = createStoreCore(page.keys, {
    ...initial.url,
    ...initial.entry,
    ...initial.hash,
  });

  // An intercepting router commits the URL before the next tree arrives, and
  // the tree on screen meanwhile reads the values the URL had as it was left:
  // what the URL holds is the next page's. Kept per tree pathname, only for
  // trees something reads from, and dropped when the URL comes back.
  let at = livePathname();
  const left = new Map<string, Frozen>();
  const bound = new Map<string, number>();

  let pending: StateValues | null = null;
  let pendingPush = false;
  let handle: Handle | null = null;
  let waiting: ReturnType<typeof setTimeout> | undefined;

  const takeBatch = (): void => {
    clearTimeout(waiting);
    waiting = undefined;
    pending = null;
    pendingPush = false;
    handle = null;
  };

  const dropBatch = (message: string): void => {
    if (handle === null) return;
    const dropped = handle;
    takeBatch();
    dropped.fail(new DOMException(message, 'AbortError'));
  };

  const sync = (): void => {
    const pathname = livePathname();
    let returned = false;
    if (pathname !== at) {
      // まだ書いていないバッチは離れたページのもので、書けば次のページの URL に
      // 載り、そのページをもう一度読み込ませる
      dropBatch('update: the page was left before the update was written');
      if ((bound.get(at) ?? 0) > 0) left.set(at, core.freeze());
      returned = left.delete(pathname);
      at = pathname;
      // 購読が外れた時点では捨てない。部品が購読を付け直すと 0 を通り、
      // 画面に残る木が取っておいた値を失う
      for (const tree of left.keys()) {
        if (!bound.has(tree)) left.delete(tree);
      }
    }
    const live = readLive(def, page);
    // A concurrent platform event (another store's write landing, a
    // traversal) must not roll back a batch that has not flushed yet: the
    // pending patch stays on top of whatever became true.
    core.applyNext({ ...live.url, ...live.entry, ...live.hash, ...pending });
    // 戻った木は取っておいた値を読んでいた。URL の値が行き先のものと同じなら
    // applyNext は誰にも知らせないので、ここで読み直させる
    if (returned) core.touch();
  };
  const unsubscribeUrl = subscribeUrl(sync);
  // 読み込み中に書けば、その遷移が読み込み中のページの切り替えを取り消す。
  // 切り替えが取り消されたら、見せていた値を URL のものに戻す
  const unsubscribePageChange = subscribePageChange(() => {
    if (pageChangeLoading()) {
      dropBatch(
        'update: a page change started loading before the update was written',
      );
    } else {
      sync();
    }
  });

  /**
   * The whole navigation state travels with every write we make: the entry
   * state object is shared ground (the router's own state, other page
   * states), and a navigate that dropped it would wipe the neighbours.
   */
  const canonical = (values: StateValues): StateValues => ({
    ...(page.url === null ? {} : page.url.salvage(values, 'update')),
    ...(page.entry === null ? {} : page.entry.salvage(values)),
    ...(page.hash === null
      ? {}
      : { hash: page.hash.salvage(values.hash, 'update') }),
  });

  const carryState = (stored: unknown, target: StateValues): unknown => {
    if (page.entry === null) return stored;
    const base: StateValues = isRecord(stored) ? { ...stored } : {};
    const own: StateValues = {};
    for (const key of page.entry.keys) own[key] = target[key];
    base[def.key] = own;
    return base;
  };

  const flush = (): void => {
    // 積んだあとでページを離れると、バッチはもう無い
    if (pending === null) return;
    const patch = pending;
    const push = pendingPush;
    const current = handle as Handle;

    // 目標の組み立てから書き込みまでを 1 つの try に入れる。ここから先の
    // 失敗はこのバッチのもので、マイクロタスクの外に投げても誰も受け取れない
    try {
      // The write target is the live values plus this batch's patch — not the
      // snapshot, which an interleaved currententrychange may have reshaped.
      // Parse-level comparison, not string comparison: a batch that ends back
      // where it started must not navigate at all.
      const live = readLive(def, page);
      const target = canonical({
        ...live.url,
        ...live.entry,
        ...live.hash,
        ...patch,
      });
      const hashChanged =
        page.hash !== null && !sameValue(live.hash.hash, target.hash);
      // The fragment is part of the URL: a write to it is a navigation too,
      // and counts against the same budget.
      const urlChanged =
        hashChanged ||
        (page.url?.keys.some((key) => !sameValue(live.url[key], target[key])) ??
          false);
      const entryChanged =
        page.entry?.keys.some(
          (key) => !sameValue(live.entry[key], target[key]),
        ) ?? false;

      // A push is an entry of its own and is never held back; a replace only
      // refines the entry, so the ones in between can go unwritten. The batch
      // stays open meanwhile: later updates join it and share its handle.
      if (urlChanged && !push) {
        const wait = lastUrlWrite + URL_WRITE_INTERVAL - performance.now();
        if (wait > 0) {
          waiting ??= setTimeout(() => {
            waiting = undefined;
            flush();
          }, wait);
          return;
        }
      }

      takeBatch();

      if (!urlChanged && !entryChanged) {
        core.applyNext(target);
        current.settle();
        return;
      }

      const state = carryState(storedEntryState(), target);

      if (!urlChanged) {
        // The hidden face alone moved: no navigation, works under any router.
        navigation.updateCurrentEntry({ state });
        current.settle();
        return;
      }

      // Only this definition's params are rewritten: the URL is shared ground
      // (other page states, tracking params), not this store's property.
      const url = new URL(location.href);
      if (page.url !== null) {
        for (const key of page.url.keys) url.searchParams.delete(key);
        for (const [key, value] of new URLSearchParams(
          page.url.search(target, 'update'),
        )) {
          url.searchParams.append(key, value);
        }
      }
      // A fragment the field refuses reads as the default, so writing the
      // default over it changes nothing and never gets here: an anchor stays.
      if (page.hash !== null && hashChanged) {
        url.hash = page.hash.fragment(target.hash, 'update');
      }
      lastUrlWrite = performance.now();
      current.adopt(
        navigation.navigate(url.href, {
          history: push ? 'push' : 'replace',
          state,
        }),
      );
    } catch (error) {
      // navigate の中で走った listener が次のバッチを積んでいたら、それは残す
      if (handle === current) takeBatch();
      current.fail(error);
    }
  };

  const update = (
    patch: Patch,
    options: UpdateOptions | undefined,
    tree: string | null,
  ): UpdateHandle => {
    // A tree being left shows the values it was left with, not the URL's:
    // written, they would land on the next page's URL, which never showed
    // them, and load it again. While the next page loads, the URL is still
    // this one's, and the write would be a navigation calling the change off.
    if ((tree !== null && tree !== at) || pageChangeLoading()) {
      return settledHandle();
    }
    const resolved = resolvePatch(
      'update',
      patch,
      core.snapshot(),
      page.keys,
      def.key,
    );
    // The echo is synchronous AND canonical: the merged state goes through
    // the fields right here, by the same road a URL arrival takes, so the
    // next render never shows a value a field refuses — update({page: 0})
    // lands where ?page=0 would.
    //
    // バッチに載せる前に組み立てる。載せてから拒まれると、同じ値で次の flush
    // がもう一度失敗し、呼び出し側は理由を受け取れないまま書き込みだけが消える
    const echoed = canonical({
      ...core.snapshot(),
      ...pending,
      ...resolved,
    });
    if (pending === null) {
      pending = {};
      handle = createHandle();
      // Several updates in one event handler collapse into one navigation;
      // they all share this batch's handle.
      queueMicrotask(flush);
    }
    Object.assign(pending, resolved);
    if (options?.history === 'push') {
      pendingPush = true;
      if (waiting !== undefined) {
        clearTimeout(waiting);
        waiting = undefined;
        queueMicrotask(flush);
      }
    }
    for (const key of Object.keys(pending)) pending[key] = echoed[key];
    core.applyNext(echoed);
    return (handle as Handle).external;
  };

  const subscribe: Store['subscribe'] = (keys, notify, tree) => {
    const unsubscribe = core.subscribe(keys, notify);
    if (tree === null) return unsubscribe;
    bound.set(tree, (bound.get(tree) ?? 0) + 1);
    return () => {
      unsubscribe();
      const rest = (bound.get(tree) ?? 1) - 1;
      if (rest > 0) bound.set(tree, rest);
      else bound.delete(tree);
    };
  };

  const getSnapshot: Store['getSnapshot'] = (sig, keys, tree) => {
    const held = tree === null || tree === at ? undefined : left.get(tree);
    if (held === undefined) return core.getSnapshot(sig, keys);
    if (keys === null) return held.values;
    return held.picks.getOrInsertComputed(sig, () => {
      const pick: StateValues = {};
      for (const key of keys) pick[key] = held.values[key];
      return pick;
    });
  };

  return {
    subscribe,
    getSnapshot,
    update,
    dispose: () => {
      unsubscribeUrl();
      unsubscribePageChange();
      takeBatch();
      lastUrlWrite = Number.NEGATIVE_INFINITY;
      left.clear();
      bound.clear();
      core.clear();
    },
  };
};

export const pageStoreOf = (def: PageState, page: PageInternals): Store =>
  getOrCreateStore('page', def.key, () => createPageStore(def, page));

/**
 * What SSR and the hydration render see: the url slot read from the
 * request's search when something seeded the tree with it; defaults for
 * everything else — neither the entry slot nor the fragment reaches the
 * server. Pure on purpose: the server must never touch `navigation` or
 * create a store.
 */
export const pageInitialSnapshot = (
  page: PageInternals,
  search: string | undefined,
): StateValues => {
  const base: StateValues = {};
  for (const codec of [page.url, page.entry]) {
    if (codec !== null) {
      for (const key of codec.keys) base[key] = codec.defaults[key];
    }
  }
  if (page.hash !== null) base.hash = page.hash.fallback;
  if (page.url !== null && search !== undefined) {
    Object.assign(base, page.url.parse(new URLSearchParams(search)));
  }
  return base;
};
