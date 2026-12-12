export { withBase } from '@k8ordo/contracts';

export type { ErrorComponent, ErrorProps } from './boundary';
export { defineRoutes } from './define-routes';
export type {
  Match,
  NavigablePatternOf,
  PatternOf,
  RouteComponent,
  RouteNode,
  Routes,
  RoutesRecord,
} from './define-routes';
export { bindParams, href } from './links';
export type { BoundHref, BoundParams } from './links';
export { usePathname } from './location';
export { matchPath, useMatch } from './match';
export { isNotFound, notFound } from './not-found';
export type { MatchablePattern, MatchOptions } from './match';
export { usePendingPathname } from './navigation';
export type {
  ParamsDeclarationFor,
  ParamsOf,
  ParamValue,
  ParsedParams,
  ParsedParamsMap,
  PathFor,
} from './paths';
export type {
  LayoutProps,
  PageProps,
  Register,
  RegisteredNavigablePattern,
  RegisteredPageParams,
  RegisteredParams,
  RegisteredPattern,
  RouteContext,
} from './register';
export { Outlet } from './outlet';
export { usePageView } from './page-view';
export type { PageView } from './page-view';
export { Router, useParams } from './router';
