import type { Mode } from '../host';

/**
 * A `Content-Security-Policy` as directives and their sources: what
 * `framework({ csp })` adds to the framework's own.
 */
export type ContentSecurityPolicy = Readonly<Record<string, readonly string[]>>;

/**
 * How a page is answered: per request with a nonce, or written once as a
 * file whose inline scripts are named by hash.
 */
export type Answering =
  | {
      readonly by: 'nonce';
      readonly nonce: string;
      readonly dev: boolean;
      readonly mode: Mode;
    }
  | { readonly by: 'hash' };

const NONE = "'none'";

/**
 * What every page needs and nothing more, before what the application adds:
 * the framework's own scripts, no plugins, and no `<base>`. Under a server
 * the answer's nonce allows them, and `'strict-dynamic'` what they load; in
 * a file their hashes do, which the build adds, and `'self'` the module
 * scripts. `vite dev` signs a static mode's page by nonce, having no build
 * to hash it, and allows what the file will: `'self'`, since beside
 * `'strict-dynamic'` a browser ignores `'self'` and every origin the
 * application adds. It also evaluates code (React's development build).
 * Styles are left alone: a component's `style` attribute is no hazard a
 * policy has to stop.
 */
export const defaultPolicy = (answering: Answering): ContentSecurityPolicy => {
  const scripts =
    answering.by === 'hash'
      ? ["'self'"]
      : [
          `'nonce-${answering.nonce}'`,
          answering.mode === 'static' ? "'self'" : "'strict-dynamic'",
          ...(answering.dev ? ["'unsafe-eval'"] : []),
        ];
  return { 'script-src': scripts, 'object-src': [NONE], 'base-uri': [NONE] };
};

/**
 * `base` with what `added` names laid over it, directive by directive: the
 * sources of both, in order, each once. `'none'` stays only where nothing
 * else is allowed.
 */
export const withAdded = (
  base: ContentSecurityPolicy,
  added: ContentSecurityPolicy,
): ContentSecurityPolicy => {
  const merged: Record<string, readonly string[]> = { ...base };
  for (const [name, sources] of Object.entries(added)) {
    const all = [...new Set([...(merged[name] ?? []), ...sources])];
    // 'none' はほかのソースと並ぶと意味を持たず、どちらを許すのかが曖昧になる
    merged[name] =
      all.length > 1 ? all.filter((source) => source !== NONE) : all;
  }
  return merged;
};

/**
 * `policy`, letting in the framework's own `<style>` where the application
 * restricts style elements — `style-src-elem`, `style-src`, or `default-src`
 * made into `style-src` — by the answer's nonce; under `vite dev`, which
 * puts each stylesheet in a `<style>` of its own that nothing signs, by
 * `'unsafe-inline'` instead. A file's is named by hash as the build writes
 * it.
 */
export const withFrameworkStyle = (
  policy: ContentSecurityPolicy,
  { nonce, dev }: { readonly nonce: string; readonly dev: boolean },
): ContentSecurityPolicy => {
  const decides = ['style-src-elem', 'style-src', 'default-src'].find(
    (name) => policy[name] !== undefined,
  );
  if (decides === undefined) return policy;
  return withAdded(policy, {
    [decides === 'default-src' ? 'style-src' : decides]: [
      ...(decides === 'default-src' ? (policy['default-src'] ?? []) : []),
      dev ? "'unsafe-inline'" : `'nonce-${nonce}'`,
    ],
  });
};

/** The policy as a header or a `<meta>` says it. */
export const serializePolicy = (policy: ContentSecurityPolicy): string =>
  Object.entries(policy)
    .map(([name, sources]) => [name, ...sources].join(' '))
    .join('; ');
