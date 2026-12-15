'use client';

import { COLOR_SCHEME_ATTRIBUTE } from '@k8ordo/contracts';
import { useAppState } from '@k8ordo/state';
import {
  createContext,
  use,
  useEffect,
  useMemo,
  useSyncExternalStore,
} from 'react';
import type { ReactNode } from 'react';

import {
  colorSchemeState,
  DARK_QUERY,
  pinnedScheme,
  resolve,
  THEME_COLOR_ATTRIBUTE,
  themeColorMedia,
} from './scheme';
import type { ColorScheme, ColorSchemeDefinition } from './scheme';

/** What `useColorScheme` reads: the scheme on screen and the choice behind it. */
export type ColorSchemeValues = {
  /**
   * The scheme on screen: the visitor's choice, else the definition's
   * default, else the system's answer.
   */
  readonly scheme: ColorScheme;
  /** What the visitor chose; `undefined` while nothing is chosen. */
  readonly preference: ColorScheme | undefined;
};

/**
 * The `update` `@k8ordo/state` hands out for the stored preference, as it
 * is: `update({ preference: 'dark' })` stores a choice, and
 * `update({ preference: undefined })` stores none, so the default applies
 * again.
 */
export type ColorSchemeUpdate = ReturnType<
  typeof useAppState<typeof colorSchemeState>
>[1];

const ColorSchemeContext = createContext<
  readonly [ColorSchemeValues, ColorSchemeUpdate] | null
>(null);

const subscribeSystem = (onChange: () => void): (() => void) => {
  const query = matchMedia(DARK_QUERY);
  query.addEventListener('change', onChange);
  return () => {
    query.removeEventListener('change', onChange);
  };
};
const readSystemDark = (): boolean => matchMedia(DARK_QUERY).matches;
// A server has no system to ask; `ColorSchemeScript` is what keeps the first
// paint right, and this render is corrected the moment it hydrates.
const serverSystemDark = (): boolean => false;

// Whether this render reads the real store. The hydration render reads the
// server's guesses instead — nothing stored, a light system — and must not
// write them onto a document `ColorSchemeScript` already put right; React
// re-renders from the store straight after, and that render writes.
const subscribeNever = (): (() => void) => () => {
  // nothing changes what this reports
};
const useReadsStore = (): boolean =>
  useSyncExternalStore(
    subscribeNever,
    () => true,
    () => false,
  );

export type ColorSchemeProviderProps = {
  /** The definition `ColorSchemeScript` is given too. */
  readonly scheme: ColorSchemeDefinition;
  readonly children: ReactNode;
};

/**
 * The one place the scheme is decided and written after the first paint.
 * Goes in the root layout, inside `<body>`, around everything: it keeps the
 * `data-color-scheme` attribute on `<html>` — written only while a scheme
 * is pinned, so the stylesheet follows the system otherwise — and the
 * theme-color `<meta>` `ColorSchemeScript` wrote, when it was given the
 * colours, in step with the stored preference. It reads the system, and
 * never writes it, for the scheme `useColorScheme` hands out with the way
 * to change it. What the page shows before the first paint is
 * `ColorSchemeScript`'s, in `<head>`.
 */
export function ColorSchemeProvider({
  scheme: { defaultPreference },
  children,
}: ColorSchemeProviderProps): ReactNode {
  const [{ preference }, update] = useAppState(colorSchemeState);
  const systemDark = useSyncExternalStore(
    subscribeSystem,
    readSystemDark,
    serverSystemDark,
  );
  const scheme = resolve(preference, defaultPreference, systemDark);
  const pinned = pinnedScheme(preference, defaultPreference);
  const readsStore = useReadsStore();

  useEffect(() => {
    if (!readsStore) return;
    if (pinned === undefined) {
      document.documentElement.removeAttribute(COLOR_SCHEME_ATTRIBUTE);
    } else {
      document.documentElement.setAttribute(COLOR_SCHEME_ATTRIBUTE, pinned);
    }
    for (const each of ['light', 'dark'] as const) {
      const meta = document.querySelector<HTMLMetaElement>(
        `meta[${THEME_COLOR_ATTRIBUTE}="${each}"]`,
      );
      if (meta !== null) meta.media = themeColorMedia(each, pinned);
    }
  }, [readsStore, pinned]);

  const value = useMemo(
    () => [{ scheme, preference }, update] as const,
    [scheme, preference, update],
  );

  return <ColorSchemeContext value={value}>{children}</ColorSchemeContext>;
}

/**
 * `[{ scheme, preference }, update]` from the provider above: the scheme on
 * screen, what the visitor chose, and `@k8ordo/state`'s `update` of that
 * choice, which the provider subscribes to — so a write anywhere moves the
 * attribute on `<html>`, here and in every other tab.
 */
export function useColorScheme(): readonly [
  ColorSchemeValues,
  ColorSchemeUpdate,
] {
  const value = use(ColorSchemeContext);
  if (value === null) {
    throw new Error(
      'useColorScheme: no <ColorSchemeProvider> above it — put one in the root layout, inside <body>',
    );
  }
  return value;
}
