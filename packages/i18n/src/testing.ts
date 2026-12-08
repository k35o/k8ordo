import { localeSetSlot, localeStorageSlot } from '@k8ordo/contracts';

/**
 * Forgets what `defineLocales` registered on `globalThis` — the locale set
 * and the server's storage of the current locale — so what runs next reads
 * as an application that defines no set: `text()` throws, and
 * `@k8ordo/ui` and `@k8ordo/form` speak Japanese. A test that needs a set
 * again defines it again; the locale a route's params entered is gone with
 * the storage.
 */
export const resetLocales = (): void => {
  localeSetSlot.set(undefined);
  localeStorageSlot.set(undefined);
};
