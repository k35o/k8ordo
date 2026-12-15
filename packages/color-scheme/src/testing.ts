import { COLOR_SCHEME_ATTRIBUTE } from '@k8ordo/contracts';
import { resetState } from '@k8ordo/state/testing';

import { colorSchemeState, THEME_COLOR_ATTRIBUTE } from './scheme';

/**
 * Puts the document back as a first visit finds it, between browser tests:
 * the stored preference, the `data-color-scheme` attribute on `<html>`,
 * and the theme-color `<meta>` the inline script wrote are removed, and
 * `@k8ordo/state`'s registry — where the preference's store lives — is
 * emptied, every other state's store with it. Unmount what was rendered
 * first: a mounted hook keeps the store it had.
 */
export const resetColorScheme = (): void => {
  localStorage.removeItem(colorSchemeState.storageKey);
  document.documentElement.removeAttribute(COLOR_SCHEME_ATTRIBUTE);
  for (const meta of document.querySelectorAll(
    `meta[${THEME_COLOR_ATTRIBUTE}]`,
  )) {
    meta.remove();
  }
  resetState();
};
