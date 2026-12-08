import { newlyAvailableTargets } from '@k8ordo/contracts';

const targets = newlyAvailableTargets();

/**
 * The browsers this library's CSS is written for — those that ship every
 * feature Baseline has newly available — as Vite's `build.cssTarget` takes
 * them. Lightning CSS minifies the CSS for this target, and for an older one
 * it rewrites `light-dark()`, `:dir()` and nesting into rules that mean
 * something else.
 */
export const cssTarget = targets.build;

/**
 * The same browsers as Vite's `css.lightningcss.targets` takes them. When
 * `css.transformer` is `'lightningcss'`, the transform reads this and not
 * `build.cssTarget`.
 */
export const lightningcssTargets = targets.lightningcss;
