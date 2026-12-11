/// <reference types="vite/client" />
/// <reference types="@vitejs/plugin-rsc/types" />

/**
 * The application's `src/i18n.ts`, for its locale set to register itself in
 * each environment before any route file runs; nothing for an application
 * without one.
 */
declare module 'virtual:k8ordo/locales' {}

/**
 * The concerns the framework places for the application, by the packages it
 * uses: `@k8ordo/color-scheme`'s script and provider for a `src/color-scheme.ts`
 * exporting `colorScheme`, and `@k8ordo/ui`'s `ToastProvider`. The RSC
 * environment is told only whether a script rewrites `<html>`; the HTML
 * render and the browser get the rest.
 */
declare module 'virtual:k8ordo/document' {
  import type { ComponentType, ReactNode } from 'react';

  export const rewritesHtml: boolean;
  export const headElements: (nonce: string) => ReactNode[];
  export const DocumentProviders: ComponentType<{
    readonly children: ReactNode;
  }> | null;
}

/**
 * The environment, read against the application's `src/env.ts` as the
 * handler loads. `envProblem` is what stands in the way under `vite dev`,
 * which answers it to every request; anywhere else a problem is thrown as
 * the handler loads, so it is `null`.
 */
declare module 'virtual:k8ordo/env' {
  export const envProblem: string | null;
}

declare module 'virtual:k8ordo/routes' {
  import type { Routes } from '@k8ordo/router';

  export const routes: Routes;
  /** Per pattern, where a `redirect.ts` sends the visitor. */
  export const redirects: Readonly<
    Record<
      string,
      string | { readonly to: string; readonly permanent?: boolean }
    >
  >;
  /**
   * A route file read when a request reaches it — a page, a not-found, a
   * `route.ts`, a `fallback.tsx` — as its module: whatever it exports.
   */
  export type Leaf = Readonly<Record<string, unknown>>;
  type Load = () => Promise<Leaf>;
  /**
   * Per page pattern, the declarations along its stack — layouts first, then the
   * page's own, read off the module of the file that answers it.
   */
  export const paramDeclarations: Readonly<
    Record<string, ((leaf: Leaf) => Declarations) | undefined>
  >;
  /**
   * Per catch-all pattern, the declarations of the layouts above its not-found —
   * read for the locale they accept, never to refuse it.
   */
  export const catchAllDeclarations: Readonly<
    Record<string, Declarations | undefined>
  >;
  /**
   * Per page pattern, the page state the page exports as `search`, taken
   * from the page's module.
   */
  export const searchDefinitions: Readonly<
    Record<string, ((leaf: Leaf) => unknown) | undefined>
  >;
  /** Per pattern, what reads the page or the not-found that answers it. */
  export const pageModules: Readonly<Record<string, Load | undefined>>;
  /**
   * Per `paths.ts`, by its file relative to `routes/`: what reads it, and the
   * declarations of the layouts in the directories above its own. Empty under a
   * running server.
   */
  export const paths: Readonly<
    Record<
      string,
      { readonly load: Load; readonly declarations: Declarations } | undefined
    >
  >;
  /** Per pattern, what reads the `route.ts` module that answers it. */
  export const routeModules: Readonly<Record<string, Load | undefined>>;
  /**
   * Per pattern, the `guard.ts` default exports that run before it answers,
   * outer first; `/*` carries the root's.
   */
  export const guards: Readonly<
    Record<
      string,
      ReadonlyArray<
        (context: {
          readonly request: Request;
          readonly params: Readonly<Record<string, string | readonly string[]>>;
        }) => unknown
      >
    >
  >;

  /**
   * Per page pattern with a `fallback.tsx`, under a build into files: what
   * reads its shell, the params a shell may leave to the browser, and the
   * declarations of the layouts above it. Empty under a running server.
   */
  export const fallbacks: Readonly<
    Record<
      string,
      | {
          readonly load: Load;
          readonly open: readonly string[];
          readonly declarations: Declarations;
        }
      | undefined
    >
  >;

  /** Each route file's `params` export, checked as it is read. */
  type Declarations = readonly unknown[];
}

/**
 * The RSC plugin's own record of the client build, which it reads as it
 * links a client reference. The module is the plugin's and undeclared; the
 * shape is the type the plugin exports for it, so a field it renames fails
 * the typecheck.
 */
declare module 'virtual:vite-rsc/assets-manifest' {
  import type { ResolvedAssetsManifest } from '@vitejs/plugin-rsc/plugin';

  const manifest: ResolvedAssetsManifest;
  export default manifest;
}

type ImportMetaEnv = {
  /** The mode the application chose in `framework({ mode })`. */
  readonly K8ORDO_MODE: 'static' | 'server';
  readonly K8ORDO_HEADERS: Readonly<Record<string, string>>;
  /** What `framework({ csp })` adds to the framework's policy. */
  readonly K8ORDO_CSP: Readonly<Record<string, readonly string[]>>;
};
