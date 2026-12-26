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

/**
 * The stylesheet of the `@font-face` rules `src/fonts.ts` asks for, and the
 * preloads of the cuts that ask to be. `null` for an application without the
 * file.
 */
declare module 'virtual:k8ordo/fonts' {
  import type { ComponentType } from 'react';

  export const Fonts: ComponentType | null;
}

declare module 'virtual:k8ordo/on-error' {
  import type { ErrorComponent } from '@k8ordo/router';

  // oxlint-disable-next-line typescript/consistent-type-imports -- an ambient module cannot import a relative path (TS2439)
  export const onClientError: import('./route-files').ClientErrorHandler | null;
  // oxlint-disable-next-line typescript/consistent-type-imports -- an ambient module cannot import a relative path (TS2439)
  export const onServerError: import('./route-files').ServerErrorHandler | null;
  export const DocumentError: ErrorComponent | null;
}

/**
 * Where the application's `src/service-worker.ts` is served, or `null` for
 * an application without one.
 */
declare module 'virtual:k8ordo/service-worker' {
  export const serviceWorkerUrl: string | null;
}

declare module 'virtual:k8ordo/routes' {
  // oxlint-disable-next-line typescript/consistent-type-imports -- an ambient module cannot import a relative path (TS2439)
  const table: import('./route-files').RoutesModule;
  export default table;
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

// oxlint-disable-next-line typescript/consistent-type-definitions -- augmentation needs a merge-open interface
interface ImportMetaEnv {
  /** The mode the application chose in `framework({ mode })`. */
  readonly K8ORDO_MODE: 'static' | 'server';
  readonly K8ORDO_HEADERS: Readonly<Record<string, string>>;
  /** `framework({ actionBodyLimit })`, in bytes. */
  readonly K8ORDO_ACTION_BODY_LIMIT: number;
  /** What `framework({ csp })` adds to the framework's policy. */
  readonly K8ORDO_CSP: Readonly<Record<string, readonly string[]>>;
}
