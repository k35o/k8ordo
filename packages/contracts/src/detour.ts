/**
 * The brand on what `@k8ordo/router/host`'s `redirectTo()` and
 * `loadDocument()` return, given for the reason `NOT_FOUND_BRAND` is: the
 * host that makes one and the router that reads it may hold two copies of
 * the router.
 */
export const DETOUR_BRAND: unique symbol = Symbol.for('@k8ordo/router/detour');
