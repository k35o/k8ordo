import { use } from 'react';

import {
  hydratingPathnameSlot,
  localeSetSlot,
  localeSourcesSlot,
  localeStorageSlot,
} from './globals';
import { withoutBase } from './pathname';

/**
 * Where the current locale is kept, on each side of the network.
 *
 * On a server the request that `@k8ordo/i18n` accepted (or `locales.run`)
 * names it, and it is carried by `AsyncLocalStorage` so concurrent renders
 * stay apart. In the browser the URL is the locale: its first segment, read
 * when asked.
 */
export type LocaleStorage = {
  getStore: () => string | undefined;
  enterWith: (locale: string) => void;
  run: <T>(locale: string, fn: () => T) => T;
};

/**
 * The locale an environment names where it is asked — a framework that keeps
 * the request's locale in its own scope rather than in `LocaleStorage` — or
 * `undefined` where it names none, which leaves the question to the URL in
 * the browser and to `LocaleStorage` on a server.
 */
export type LocaleSource = () => string | undefined;

/** What the current locale is resolved against: the default, and membership. */
export type RegisteredSet = {
  readonly default: string;
  readonly is: (value: unknown) => boolean;
};

type Global = {
  process?: { getBuiltinModule?: (id: string) => unknown };
  location?: { pathname: string };
};

const global = globalThis as Global;

// ブラウザかどうかは 1 度だけ見る。SSR（react-dom/server.edge を Node で
// 走らせる）には document が無いので、そこはサーバー側の経路になる。
export const inBrowser = typeof document !== 'undefined';

/**
 * The storage, made on first use. Reached through `process.getBuiltinModule`
 * rather than an import so the same build runs in the browser, where there
 * is no request to scope to; `null` there.
 */
export const localeStorage = (): LocaleStorage | null => {
  const existing = localeStorageSlot.get();
  if (existing !== undefined) return existing;
  const getBuiltinModule = global.process?.getBuiltinModule;
  if (typeof getBuiltinModule !== 'function') return null;
  const { AsyncLocalStorage } = getBuiltinModule('node:async_hooks') as {
    AsyncLocalStorage: new () => LocaleStorage;
  };
  const created = new AsyncLocalStorage();
  localeStorageSlot.set(created);
  return created;
};

/**
 * The browser's pathname in the application's terms: Vite's `base` taken
 * off, so the first segment is the one the route table's `[locale]` names —
 * `/docs/en/ui` is `/en/ui` under `base: '/docs/'`.
 *
 * While `@k8ordo/framework` hydrates HTML rendered for another pathname (a
 * prerendered 404, served at whatever URL), it is that pathname, which the
 * framework gives in the same terms and takes back once hydration is done:
 * text read while hydrating has to agree with the text written there.
 */
export const browserPathname = (): string => {
  const hydrating = hydratingPathnameSlot.get();
  if (hydrating !== undefined) return hydrating;
  const pathname = global.location?.pathname ?? '/';
  // Vite の外（Next.js など）では import.meta.env が、型（Vite のもの）に反して
  // undefined になる。base は無いものとして読む
  // oxlint-disable-next-line typescript/no-unnecessary-condition -- 上のとおり型に反して undefined になりうる
  const base = import.meta.env === undefined ? '/' : import.meta.env.BASE_URL;
  return withoutBase(pathname, base) ?? pathname;
};

const browserSegment = (): string => browserPathname().split('/')[1] ?? '';

/**
 * Plugs `source` in for the React module graph this copy runs in. The RSC
 * graph, the SSR graph and the browser each plug their own; a later plug in
 * the same graph replaces the earlier one.
 */
export const plugLocaleSource = (source: LocaleSource): void => {
  const sources = localeSourcesSlot.get() ?? new Map<unknown, LocaleSource>();
  sources.set(use, source);
  localeSourcesSlot.set(sources);
};

/**
 * The locale this environment names, unchecked: the plugged source's, else
 * the URL's first segment in the browser, else `LocaleStorage`'s on a server.
 */
export const namedLocale = (): string | undefined => {
  const plugged = localeSourcesSlot.get()?.get(use)?.();
  if (plugged !== undefined) return plugged;
  return inBrowser ? browserSegment() : localeStorage()?.getStore();
};

const knownLocale = (): string | null => {
  const set = localeSetSlot.get();
  if (set === undefined) return null;
  const named = namedLocale();
  if (named === undefined || !set.is(named)) return null;
  return named;
};

/**
 * The current locale as the application's set resolves it — the one named,
 * else the set's default — or `null` when no set is defined in this
 * environment. An application that never defined a set has none, whatever
 * its URL happens to start with, so the server and the browser both answer
 * `null` and agree.
 */
export const currentLocale = (): string | null => {
  const set = localeSetSlot.get();
  if (set === undefined) return null;
  return knownLocale() ?? set.default;
};

/**
 * Takes the locale a route's params named, under the param `locale`, as
 * the locale of the request in progress: `@k8ordo/framework` calls it with
 * what each params declaration read, in the async context the matched
 * pattern renders in, and `@k8ordo/i18n` reads it back through
 * `currentLocale`. A value the registered set does not have, or no set at
 * all, is left alone; in the browser the URL already is the locale.
 */
export const acceptLocale = (
  params: Readonly<Record<string, unknown>>,
): void => {
  if (inBrowser) return;
  const set = localeSetSlot.get();
  const { locale } = params;
  if (set === undefined || typeof locale !== 'string' || !set.is(locale)) {
    return;
  }
  const storage = localeStorage();
  if (storage === null) {
    throw new Error(
      'locales.params: this runtime has no AsyncLocalStorage to scope a locale to',
    );
  }
  // 描画を包めないので run ではなく enterWith で書く。どの描画に届くかは、
  // params を読む側（フレームワーク）が入る非同期の文脈が決める
  storage.enterWith(locale);
};
