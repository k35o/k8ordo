'use client';

import { normalizePathname, TreePathname } from '@k8ordo/contracts';
import { createContext, use, useMemo, useSyncExternalStore } from 'react';
import type { ReactNode } from 'react';
import { browser } from 'react-dom';

import { withoutBase } from './base';

/** Below `BrowserPathname`: the render has no pathname, the browser does. */
const IN_BROWSER = Symbol('k8ordo.browser-pathname');

const ServerPathname = createContext<string | typeof IN_BROWSER | null>(null);

/**
 * The pathname the render started from. A client component's first render can
 * happen where there is no Navigation API — on the server, and again during
 * hydration — so the value has to arrive from the renderer that did know it.
 *
 * `<Router>` supplies this on its own. Under the framework the mode's runtime
 * supplies it; an application never writes this itself.
 */
export const PathnameProvider = ({
  pathname,
  children,
}: {
  pathname: string;
  children: ReactNode;
}): ReactNode => {
  const value = useMemo(() => normalizePathname(pathname), [pathname]);
  return <ServerPathname value={value}>{children}</ServerPathname>;
};

/**
 * Below this, a server render has no pathname to give: `usePathname` and
 * `useMatch` ask for the browser with `use(browser())`, so
 * the nearest `<Suspense>` is left for the browser to render. Under
 * `@k8ordo/framework` a fallback.tsx renders inside it; an application never
 * writes this itself.
 */
export const BrowserPathname = ({
  children,
}: {
  children: ReactNode;
}): ReactNode => <ServerPathname value={IN_BROWSER}>{children}</ServerPathname>;

const subscribe = (onChange: () => void): (() => void) => {
  navigation.addEventListener('currententrychange', onChange);
  // WebKit は key の無い traverse で currententrychange を出さない
  window.addEventListener('popstate', onChange);
  return () => {
    navigation.removeEventListener('currententrychange', onChange);
    window.removeEventListener('popstate', onChange);
  };
};

/**
 * A pathname of the document's in the table's terms — Vite's `base` removed.
 * A document outside its own base is a deployment that went wrong, and the
 * pathname is shown as it is rather than failing the render over it.
 */
export const appPathname = (pathname = location.pathname): string =>
  normalizePathname(withoutBase(pathname) ?? pathname);

/**
 * The pathname a caller reads: the URL's, or the one `tree` names. A server
 * render and hydration read the one the render is for, so hydration agrees
 * with HTML rendered for another pathname than the browser's.
 */
function usePathnameFrom(caller: string, tree: string | null): string {
  const fromServer = use(ServerPathname);
  if (fromServer === IN_BROWSER) {
    use(
      browser(
        `${caller}: reads the URL in the browser here — the server render was for a pathname no visitor is at`,
      ),
    );
  }
  const read = tree === null ? appPathname : () => appPathname(tree);
  return useSyncExternalStore(subscribe, read, () => {
    // 殻の自分の URL を開いたときだけ、ここで hydrate する
    if (fromServer === IN_BROWSER) return read();
    if (fromServer === null) {
      throw new Error(
        `${caller}: no <Router> above it, and no page rendered by @k8ordo/framework around it`,
      );
    }
    return fromServer;
  });
}

/**
 * Where the browser currently is, as a pathname in the table's terms — the
 * one axis this package owns, with Vite's `base` removed so it compares with
 * the patterns. It reads the platform rather than a table, so it works the same in a
 * client application and under the framework, where there is no route table
 * in the browser at all.
 *
 * It is not `useParams`: this answers "what is the URL", which a navigation
 * link needs, while `useParams` answers "which route won", which only a table
 * can say.
 *
 * The search string is deliberately absent. A component that re-rendered on
 * every search change would defeat `@k8ordo/state`'s keyed subscriptions, and
 * the split at the `?` is the whole boundary between the two packages.
 */
export function usePathname(): string {
  return usePathnameFrom('usePathname', null);
}

/**
 * The pathname of the page this component renders in, in the table's terms.
 * The URL commits before the next page is on screen, so while one is being
 * left this is still its pathname. With no router providing one, the URL's.
 */
export function useShownPathname(caller: string): string {
  return usePathnameFrom(caller, use(TreePathname));
}
