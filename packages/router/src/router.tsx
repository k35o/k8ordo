'use client';

import { normalizePathname, TreePathname } from '@k8ordo/contracts';
import { createContext, use, useDeferredValue, useMemo, useState } from 'react';
import type { ReactNode } from 'react';

import { withoutBase } from './base';
import type { Match, Routes } from './define-routes';
import { appPathname, PathnameProvider } from './location';
import { NavigationGeneration, useInterceptedNavigation } from './navigation';
import { RenderStack } from './outlet';
import { ShownPage } from './page-view';
import type { ParamsOf } from './paths';
import type { RegisteredPattern } from './register';

const RouterContext = createContext<Match | null>(null);

/** The table's match for a URL's pathname; a URL outside the base has none. */
const matchUrl = (routes: Routes, pathname: string): Match | null => {
  const own = withoutBase(pathname);
  return own === null ? null : routes.match(own);
};

/** What `<Router>` applies: the match, with the pathname it is the tree of. */
type Applied = { readonly match: Match | null; readonly pathname: string };

const appliedFor = (routes: Routes, pathname: string): Applied => ({
  match: matchUrl(routes, pathname),
  pathname: normalizePathname(pathname),
});

/**
 * Mounts a route table on the Navigation API: every same-origin navigation
 * that the table claims is handled in the client, and the rest is left to the
 * server. Layout components render their children through `<Outlet />`.
 *
 * This is the whole router for an application that renders on the client.
 * Under the framework the tree comes from the server instead, and what is
 * shared is `useInterceptedNavigation` and the `<PathnameProvider>` this
 * mounts.
 */
export function Router({ routes }: { routes: Routes }): ReactNode {
  const [latest, setLatest] = useState<Applied>(() =>
    appliedFor(routes, location.pathname),
  );

  const { generation, shown } = useInterceptedNavigation<Applied>({
    claim: (url) => matchUrl(routes, url.pathname) !== null,
    load: (url) => appliedFor(routes, url.pathname),
    apply: setLatest,
  });

  // The pathname moves with the tree: a page state below reads the URL's
  // values only once its own tree is the one on screen.
  const current = useDeferredValue(latest);
  const { match } = current;
  // The same element while the deferred match stands still, so the urgent
  // render a navigation starts with does not render the old page again.
  const stack = useMemo(
    () =>
      match === null ? null : <RenderStack stack={match.stack} index={0} />,
    [match],
  );
  return (
    <PathnameProvider pathname={appPathname()}>
      <NavigationGeneration value={generation}>
        <ShownPage value={shown}>
          <TreePathname value={current.pathname}>
            <RouterContext value={match}>{stack}</RouterContext>
          </TreePathname>
        </ShownPage>
      </NavigationGeneration>
    </PathnameProvider>
  );
}

/**
 * Typed params for the pattern this component believes it renders under —
 * inferred from the pattern literal, verified against `Register`, and read
 * from context at runtime, so no component imports the route table. The
 * belief is checked: rendering under any other pattern throws instead of
 * silently returning params of the wrong shape. It needs a `<Router>` above
 * it: under `@k8ordo/framework` a page receives `params` as a prop, and a
 * component below it reads them with `useMatch`.
 */
export function useParams<P extends RegisteredPattern>(
  pattern: P,
): ParamsOf<P> {
  const match = use(RouterContext);
  if (match === null) {
    throw new Error(
      'useParams: no matched <Router> above it — under @k8ordo/framework a page receives params as a prop, and useMatch reads them below it',
    );
  }
  const { pattern: current, params } = match;
  if (current !== pattern) {
    throw new Error(
      `useParams: asked for the params of "${pattern}" under a page of "${current}"`,
    );
  }
  return params as ParamsOf<P>;
}
