/**
 * What the generated `.k8ordo/` files import: the table's constructor, the
 * route file types it is checked against, and the two `Register`s the
 * generated types are merged into — the router's, as `RouterRegister`, and
 * the framework's own. Through the framework so the generated files never
 * name the router, which the application installs only because the framework
 * needs it.
 */
export { defineRoutes } from '@k8ordo/router';
export type {
  ErrorComponent,
  Register as RouterRegister,
} from '@k8ordo/router';
export type {
  Guard,
  Layout,
  Page,
  ParamsDeclarationFor,
  ParsedParamsMap,
  Paths,
  RedirectFrom,
  Register,
  RouteModule,
  RoutesModule,
  SearchDefinition,
} from '@k8ordo/framework-engine/route-files';
