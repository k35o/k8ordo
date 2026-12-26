import { outsideRequest } from './request-scope';

/** What tells one answer from another: values, compared by what they say. */
export type CacheArgument =
  | string
  | number
  | bigint
  | boolean
  | null
  | undefined;

export type CachedOptions = {
  /** How old, in seconds, an answer may be when it is handed out. */
  readonly maxAge: number;
};

export type Cached<Args extends readonly CacheArgument[], Value> = {
  (...args: Args): Promise<Value>;
  /** Forgets the answer for these arguments, so the next call loads it. */
  readonly forget: (...args: Args) => void;
  /** Forgets every answer. */
  readonly forgetAll: () => void;
};

type Entry<Value> = {
  readonly value: Promise<Value>;
  readonly since: number;
};

// 引数は URL から来るので、訪問者が好きなだけ種類を作れる。上限が無いと、
// 無い商品の番号を順に開かれただけでメモリが尽きる
const MOST_KEPT = 1000;

const keyOf = (args: readonly unknown[]): string =>
  JSON.stringify(
    args.map((argument, index) => {
      if (
        (typeof argument === 'object' && argument !== null) ||
        typeof argument === 'function' ||
        typeof argument === 'symbol'
      ) {
        throw new TypeError(
          `cached: argument ${String(index + 1)} is ${typeof argument === 'object' ? 'an object' : `a ${typeof argument}`}, which says nothing to look an answer up by — pass the values it is told apart by, such as its id`,
        );
      }
      return [typeof argument, String(argument)];
    }),
  );

/**
 * `load`, whose answers are kept and shared by every request: the same
 * arguments get the answer loaded before, until it is `maxAge` seconds old or
 * `forget` is called with them.
 *
 * ```ts
 * export const productOf = cached(
 *   (id: number) => db.products.find(id),
 *   { maxAge: 60 },
 * );
 * ```
 *
 * Call it at the top of a module: the answers live in what it returns.
 * `load` runs in no request, so `cookies()`, `requestHeaders()` and the
 * current locale throw in it: pass what they say as an argument. Calls made
 * while an answer is loading wait for that one load. A rejection is not kept.
 * The answers are in this process's memory, the 1000 used last for each
 * function: another instance of the server has its own, and hears of no
 * `forget` but its own.
 */
export const cached = <Args extends readonly CacheArgument[], Value>(
  load: (...args: Args) => Value | Promise<Value>,
  { maxAge }: CachedOptions,
): Cached<Args, Value> => {
  if (!(maxAge > 0)) {
    throw new TypeError(
      `cached: maxAge is the seconds an answer is kept, a number above 0 — got ${String(maxAge)}`,
    );
  }
  const entries = new Map<string, Entry<Value>>();

  const read = (...args: Args): Promise<Value> => {
    const key = keyOf(args);
    const now = Date.now();
    const kept = entries.get(key);
    entries.delete(key);
    const entry =
      kept !== undefined && now - kept.since < maxAge * 1000
        ? kept
        : {
            value: outsideRequest(async () => load(...args)),
            since: now,
          };
    // 入れ直して、いちばん長く使われていないものを先頭に残す
    entries.set(key, entry);
    if (entry !== kept) {
      entry.value.catch(() => {
        if (entries.get(key) === entry) entries.delete(key);
      });
      const [oldest] = entries.keys();
      if (entries.size > MOST_KEPT && oldest !== undefined) {
        entries.delete(oldest);
      }
    }
    return entry.value;
  };

  return Object.assign(read, {
    forget: (...args: Args) => {
      entries.delete(keyOf(args));
    },
    forgetAll: () => {
      entries.clear();
    },
  });
};
