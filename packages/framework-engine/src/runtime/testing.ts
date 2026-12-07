import { envSourcesSlot } from '@k8ordo/contracts';

import { doneHydrating } from './hydrating-pathname';

/**
 * Forgets what the framework keeps on `globalThis` between tests: the
 * pathname HTML rendered for another URL is being hydrated as, which
 * `@k8ordo/i18n`'s `text()` reads in place of the URL until hydration is
 * done, and the environment `vite dev` and a static build hand the request
 * handler, by the application's root. A test that hydrates a document, or
 * starts a dev server or a static build in its own process, calls it
 * afterwards. Stop what was started first: a dev server running keeps
 * answering with what it was handed.
 */
export const resetFramework = (): void => {
  doneHydrating();
  envSourcesSlot().set(undefined);
};
