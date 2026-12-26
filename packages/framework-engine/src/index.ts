/**
 * What `@k8ordo/framework` and its tests need from the engine, and nothing
 * else, apart from the request API, which is this package's `./server`
 * (`runtime/server.ts`): the framework hands it to an application as a file
 * of the runtime it copies. This is internal and never published: an
 * application installs `@k8ordo/framework`, which bundles this package at
 * pack time.
 */
export {
  fallbackShapes,
  parseRouteTree,
  pathsFiles,
  restDirOf,
  slotOf,
} from './grammar/tree';
export type { FallbackShape, PathsFile, RouteDir } from './grammar/tree';
export {
  buildTable,
  declaredPatterns,
  LOCALES_MODULE,
  ROUTES_DIR,
} from './generate/emit';
export type { DeclaredPattern } from './generate/emit';
export {
  decodePathname,
  FALLBACK_SEGMENT,
  NOT_FOUND_SEGMENT,
  SLASHLESS_PATHNAME,
  withoutTrailingSlash,
} from './runtime/pathname';
export {
  CLIENT_DEPS_HEADER,
  CLIENT_FILES_PATH,
  clientDepsHeader,
  NONCE_HEADER,
  NOT_FOUND_HEADER,
  readClientDeps,
  readServerStylesheets,
  SERVER_STYLESHEETS_HEADER,
  serverStylesheetsHeader,
  SHELL_HEADER,
} from './runtime/payload';
export type { ClientDeps, ClientFiles } from './runtime/payload';
export { STYLESHEET_ORDER_HREF } from './runtime/stylesheets';
export {
  exportsOf,
  pagesReadingSearch,
  readExports,
  REEXPORTS_ALL,
  scanRoutes,
} from './generate/write';
export { ROUTE_METHODS } from './runtime/route-files';
export { engine } from './plugin/core';
export type { EngineApi } from './plugin/core';
export { fonts } from './plugin/fonts';
export { images } from './plugin/images';
export { sharedDir } from './plugin/shared-dir';
export type { EngineOptions } from './host';
export {
  defaultPolicy,
  serializePolicy,
  withAdded,
  withFrameworkStyle,
} from './runtime/csp';
export type { Answering, ContentSecurityPolicy } from './runtime/csp';
export {
  isServerActionModule,
  serverActionModules,
} from './plugin/server-actions';
export {
  isPayloadPath,
  pagePathFor,
  payloadPathFor,
} from './runtime/payload-path';
