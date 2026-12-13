import type { CookieState } from '../cookie-state';
import type { RowCodec, RowRead } from '../row/codec';
import type { StateValues } from '../values';
import { createHandle, createStoreCore, resolvePatch } from './core';
import type { Handle, Patch, Store, UpdateHandle } from './core';
import { getOrCreateStore } from './registry';

type Cookie = Pick<CookieState, 'key' | 'cookieName'>;

export const COOKIE_ATTRIBUTES = {
  path: '/',
  // 既定の strict では、ほかのサイトのリンクから来た最初のリクエストに
  // Cookie が付かず、サーバーが既定値で描いてしまう
  sameSite: 'lax',
  // RFC 6265bis がブラウザに許す寿命の上限。書き込むたびに延びるので、使われて
  // いる好みが期限で消えることはない
  maxAge: 400 * 24 * 60 * 60,
} as const;

// useSyncExternalStore のスナップショットは同期で要るが、cookieStore.get() は
// Promise を返す。読むのだけは document.cookie で行う
const rawCookie = (name: string): string | undefined => {
  for (const part of document.cookie.split(';')) {
    const at = part.indexOf('=');
    if (at !== -1 && part.slice(0, at).trim() === name) {
      return part.slice(at + 1).trim();
    }
  }
  return undefined;
};

export const parseCookieText = (text: string | undefined): unknown => {
  if (text === undefined) return undefined;
  try {
    return JSON.parse(text);
  } catch {
    // 壊れた JSON もほかの古いデータと同じく、既定値から始める
    return undefined;
  }
};

const decoded = (raw: string | undefined): string | undefined => {
  if (raw === undefined) return undefined;
  try {
    return decodeURIComponent(raw);
  } catch {
    return undefined;
  }
};

const createCookieStore = (def: Cookie, codec: RowCodec): Store => {
  const { cookieName } = def;

  const readRow = (): RowRead & { text: string | undefined } => {
    const text = rawCookie(cookieName);
    return { ...codec.read(parseCookieText(decoded(text))), text };
  };

  // change は同じ Cookie を何度でも読み直すので、知らせるのは値ごとに 1 度
  let reported: string | undefined | null = null;
  const reportFailed = (text: string | undefined, error: unknown): void => {
    if (text === reported) return;
    reported = text;
    reportError(
      new Error(
        `useAppState: the migrate of "${def.key}" threw on the cookie ${cookieName}, which reads as nothing stored and is left as it is`,
        { cause: error },
      ),
    );
  };

  let pending: StateValues | null = null;
  let handle: Handle | null = null;
  let writing = 0;
  let missed = false;

  const sync = (): void => {
    // 書き込みが終わる前に届いた change は、その書き込みより古い値を見せる。
    // ここで読むと echo が一瞬前の値に戻るので、最後の書き込みが終わってから
    // 読み直す
    if (writing > 0) {
      missed = true;
      return;
    }
    missed = false;
    const row = readRow();
    // migrate が読めなかった Cookie も、既定値と読めば画面の値を巻き戻す
    if (row.failed) {
      reportFailed(row.text, row.error);
      return;
    }
    const { values: fresh, stale } = row;
    if (stale) writeBack();
    // A foreign tab's write must not roll back a batch that has not flushed
    // yet: the pending patch stays on top.
    core.applyNext(pending === null ? fresh : { ...fresh, ...pending });
  };

  // change は同じオリジンのすべての文書に、スクリプトから見えるすべての
  // Cookie について届く。このタブ自身の書き込みも、応答の Set-Cookie も含む
  const onChange = (event: CookieChangeEvent): void => {
    const touched = [...event.changed, ...event.deleted].some(
      (cookie) => cookie.name === cookieName,
    );
    if (touched) sync();
  };
  cookieStore.addEventListener('change', onChange);

  // 失敗はすべてこのバッチのハンドルに渡し、返す Promise は reject しない。
  // reject すると後ろにつないだ書き込みが二度と走らなくなる
  const write = async (patch: StateValues, current: Handle): Promise<void> => {
    try {
      // Base the write on what the cookie holds now, not on the snapshot — a
      // foreign tab may have written between the echo and this flush.
      const row = readRow();
      // migrate が読めなかった Cookie を既定値とパッチで書くと、直した
      // migrate がやり直す値が消える。書かずに echo だけを残す
      if (row.failed) {
        writing -= 1;
        if (missed) sync();
        current.fail(
          new Error(
            `update: the migrate of "${def.key}" threw on the cookie ${cookieName}, which is left as it is rather than written over`,
            { cause: row.error },
          ),
        );
        return;
      }
      const target = codec.salvage({ ...row.values, ...patch });
      // lib.dom の CookieInit にはまだ maxAge が無い（Safari 27 で 4 ブラウザ
      // がそろったばかり）ので、型を足してから渡す
      const init: CookieInit & { maxAge: number } = {
        name: cookieName,
        // Cookie Store API は値をそのまま書くので、JSON の `;` や `"` を自分で
        // エンコードする。サーバーの Cookie パーサーが戻すのもこの符号化。
        // JSON にできない値（bigint など）はここで throw する
        value: encodeURIComponent(JSON.stringify(codec.row(target))),
        ...COOKIE_ATTRIBUTES,
      };
      await cookieStore.set(init);
    } catch (error) {
      writing -= 1;
      // 拒まれても（大きすぎるなど）localStorage と同じく echo は残す。
      // その間にほかの書き込みが届いていたら、そちらが今の値
      if (missed) sync();
      current.fail(error);
      return;
    }
    writing -= 1;
    sync();
    current.settle();
  };

  // localStorage と違って書き込みは非同期なので、前のバッチの set() が Cookie
  // に入る前に次のバッチが read() すると、前のバッチのフィールドを古い値で
  // 上書きしてしまう。書き込みを 1 本ずつ流し、前のものが入ってから読む
  let writes: Promise<void> = Promise.resolve();

  const enqueue = (patch: StateValues, current: Handle): void => {
    writing += 1;
    writes = writes.then(() => write(patch, current));
  };

  const flush = (): void => {
    const patch = pending as StateValues;
    const current = handle as Handle;
    pending = null;
    handle = null;
    enqueue(patch, current);
  };

  // 古い版の Cookie は、移行した値を今の版で書き戻す。空のパッチの書き込み
  // なので、ほかの書き込みと同じ列に並び、その時点の Cookie を読み直して書く
  function writeBack(): void {
    enqueue({}, createHandle());
  }

  const first = readRow();
  const core = createStoreCore(codec.keys, first.values);
  if (first.stale) writeBack();
  if (first.failed) reportFailed(first.text, first.error);

  const update = (patch: Patch): UpdateHandle => {
    const resolved = resolvePatch(
      'update',
      patch,
      core.snapshot(),
      codec.keys,
      def.key,
    );
    if (pending === null) {
      pending = {};
      handle = createHandle();
      queueMicrotask(flush);
    }
    Object.assign(pending, resolved);
    // Canonical echo: the merged state passes through the fields right here, so
    // the next render never shows a value a field refuses.
    const echoed = codec.salvage({ ...core.snapshot(), ...pending });
    for (const key of Object.keys(pending)) pending[key] = echoed[key];
    core.applyNext(echoed);
    return (handle as Handle).external;
  };

  return {
    subscribe: core.subscribe,
    getSnapshot: core.getSnapshot,
    update,
    dispose: () => {
      cookieStore.removeEventListener('change', onChange);
      core.clear();
    },
  };
};

export const cookieStoreOf = (def: Cookie, codec: RowCodec): Store =>
  getOrCreateStore('cookie', def.key, () => createCookieStore(def, codec));

/**
 * What SSR and the hydration render see: the cookie the request carried,
 * read as `parseCookies` reads it, when something seeded the tree with it;
 * the defaults otherwise. Pure on purpose: the server must never touch
 * `document` or create a store.
 */
export const cookieInitialSnapshot = (
  codec: RowCodec,
  seeded: string | undefined,
): StateValues =>
  seeded === undefined
    ? { ...codec.defaults }
    : codec.read(parseCookieText(seeded)).values;
