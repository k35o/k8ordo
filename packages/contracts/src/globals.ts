import type { LocaleSource, LocaleStorage, RegisteredSet } from './locale';
import type { PageChange } from './page-change';

/**
 * A value kept on `globalThis` under a registry symbol. Every copy of every
 * module that names the symbol reads the same value: each package bundles
 * its own copy of this one, and the RSC and SSR environments are two module
 * graphs in one process.
 */
export type Slot<T> = {
  /** The registry symbol, for code written for another module graph to read. */
  readonly key: symbol;
  readonly get: () => T | undefined;
  readonly set: (value: T | undefined) => void;
};

const slot = <T>(name: string): Slot<T> => {
  const key = Symbol.for(name);
  const global = globalThis as Record<symbol, T | undefined>;
  return {
    key,
    get: () => global[key],
    set: (value) => {
      global[key] = value;
    },
  };
};

/**
 * The locale set `@k8ordo/i18n`'s `defineLocales` registered last; an
 * application has one. Last rather than first so that a dev server
 * re-evaluating the module that defines the set (a locale added under HMR)
 * is what is read next.
 */
export const localeSetSlot: Slot<RegisteredSet> = slot('@k8ordo/i18n/locales');

/** Where a server keeps the locale of the request in progress. */
export const localeStorageSlot: Slot<LocaleStorage> = slot(
  '@k8ordo/i18n/storage',
);

/**
 * The locale sources an environment entry of `@k8ordo/i18n` (`/next`) plugged
 * in, one per React module graph. The RSC and SSR graphs share this
 * `globalThis`, so each source is keyed by its own graph's `use` from `react`,
 * the one object every package's copy in that graph sees.
 */
export const localeSourcesSlot: Slot<Map<unknown, LocaleSource>> = slot(
  '@k8ordo/i18n/sources',
);

/**
 * The pathname `@k8ordo/framework` hydrates HTML rendered for while that HTML
 * is on screen at another URL, in the application's terms; `undefined`
 * otherwise.
 */
export const hydratingPathnameSlot: Slot<string> = slot(
  '@k8ordo/i18n/hydrating-pathname',
);

/**
 * The page change `@k8ordo/router` is loading with its URL not committed,
 * which `@k8ordo/state` reads. One per document, as the navigation is.
 */
export const pageChangeSlot: Slot<PageChange> = slot(
  '@k8ordo/router/page-change',
);

/** `@k8ordo/ui`'s registered dictionaries, by locale. */
export const uiMessagesSlot = <M>(): Slot<Map<string, M>> =>
  slot('@k8ordo/ui/messages');

/** `@k8ordo/form`'s registered dictionaries, by locale. */
export const formMessagesSlot = <M>(): Slot<Map<string, M>> =>
  slot('@k8ordo/form/messages');

/**
 * The environment `@k8ordo/framework` hands its handler under `vite dev` and
 * a static build, by application root.
 */
export const envSourcesSlot = <S>(): Slot<S> =>
  slot('@k8ordo/framework/env-sources');
