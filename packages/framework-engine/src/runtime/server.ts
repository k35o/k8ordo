/**
 * `@k8ordo/framework/server`: what code inside the request handler imports
 * under mode: 'server' — the request every route file and Server Action
 * reads (`cookies()`, `requestHeaders()`), the response a guard, a
 * route.ts and a Server Action answer through, `redirect()` from them, the
 * nonce the answer's inline
 * scripts carry, `waitUntil()` for what goes on after the answer, `cached()`
 * for what every request shares, and the
 * types a request-answering route file names — and `HandlerContext`, what a runtime calling the
 * built handler itself hands it beside the request. The framework points that
 * entry at this file in the runtime it copies rather than at a bundle of its
 * own, so an application's import and the handler are one module: one
 * request in progress, one `Redirect`. The handler runs on any runtime with
 * `AsyncLocalStorage`, and whatever this entry imports is bundled into it,
 * which is why `serve` — Node's HTTP server — has an entry of its own. Under
 * mode: 'static' the build refuses any module importing it.
 */
export { cached } from './cached';
export type { CacheArgument, Cached, CachedOptions } from './cached';
export { redirect } from './redirect';
export type { Guard, GuardContext } from './route-files';
export {
  cookies,
  nonce,
  requestHeaders,
  responseHeaders,
  waitUntil,
} from './request-scope';
export type { HandlerContext } from './request-scope';
export type { CookieOptions, Cookies, CookieScope } from './cookies';
