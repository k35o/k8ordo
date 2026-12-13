/**
 * What an application's own code imports: the router's links, matching and
 * page types, named here so a framework application reads everything from
 * one package. `href` is the framework's own: the router's, with `[locale]`
 * filled in by the current locale. Listed by name rather than `export *`, because the router also
 * exports what only a hand-written table or the framework's own runtime uses
 * (`index.test.ts` keeps the two lists honest). The router stays a peer and
 * is never bundled in, so a page and the framework share its one copy.
 */
export {
  bindParams,
  isNotFound,
  matchPath,
  notFound,
  useMatch,
  usePageView,
  usePathname,
  usePendingPathname,
  withBase,
} from '@k8ordo/router';
export type {
  BoundHref,
  BoundParams,
  ErrorProps,
  LayoutProps,
  MatchablePattern,
  MatchOptions,
  PageProps,
  PageView,
  RegisteredNavigablePattern,
  RegisteredPageParams,
  RegisteredParams,
  RegisteredPattern,
  RouteContext,
} from '@k8ordo/router';
export { href } from '@k8ordo/framework-engine/links';
export type { RedirectTarget } from '@k8ordo/framework-engine/redirect';
export type { Paths } from './paths-type';
