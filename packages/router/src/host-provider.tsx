'use client';

import { TreePathname } from '@k8ordo/contracts';
import type { ReactNode } from 'react';

import { PathnameProvider } from './location';
import { NavigationGeneration } from './navigation';
import type { InterceptedNavigation } from './navigation';
import { ShownPage } from './page-view';

/**
 * What a host places around the tree it renders, for everything below that
 * reads where it is: `usePathname`, `useMatch`, `usePageView`, a branch
 * `error` boundary, and a `@k8ordo/state` page state. `<Router>` and
 * `@k8ordo/framework`'s runtime render it; an application never writes it.
 */
export const HostProvider = ({
  navigation: { generation, shown },
  pathname,
  treePathname,
  children,
}: {
  /** What `useInterceptedNavigation` returned. */
  navigation: InterceptedNavigation;
  /** The pathname a server render and hydration are for, in the table's terms. */
  pathname: string;
  /**
   * The pathname of the page on screen, normalized, base included — or
   * `null` in a render that has no URL.
   */
  treePathname: string | null;
  children: ReactNode;
}): ReactNode => (
  <PathnameProvider pathname={pathname}>
    <NavigationGeneration value={generation}>
      <ShownPage value={shown}>
        <TreePathname value={treePathname}>{children}</TreePathname>
      </ShownPage>
    </NavigationGeneration>
  </PathnameProvider>
);
