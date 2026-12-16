/**
 * The attribute that pins the colour scheme, `light` or `dark`.
 * `@k8ordo/color-scheme` writes it on `<html>` only while a scheme is
 * pinned — the visitor chose one, or the definition's default is not
 * `system` — and `@k8ordo/ui`'s stylesheet reads it on any element. Where
 * no element pins a scheme, the stylesheet follows `prefers-color-scheme`.
 */
export const COLOR_SCHEME_ATTRIBUTE = 'data-color-scheme';
