import type { StaticOptions } from './static';
import type { VercelDeploy } from './vercel';
import type { StaticRoutes, VercelOptions } from './vercel-output';
import type { ServerOptions } from './vite';

// never では「undefined に代入できない」としか出ないので、そのモードに無い
// オプションの型を理由の文字列にして、型エラーに理由を出す

/** A `vercel()` a static build deploys with: no function, so none of its options. */
export type StaticVercelDeploy = VercelDeploy<
  StaticRoutes & {
    readonly maxDuration?: "mode: 'static' deploys no function, so it has no maxDuration";
    readonly regions?: "mode: 'static' deploys no function, so it has no regions";
  }
>;

/** A `vercel()` a server build deploys with: the handler answers what no file names. */
export type ServerVercelDeploy = VercelDeploy<
  Pick<VercelOptions, 'maxDuration' | 'regions'> & {
    readonly beforeFiles?: "mode: 'server' answers every URL no file names with the handler, so it takes no beforeFiles";
    readonly beforeNotFound?: "mode: 'server' answers every URL no file names with the handler, so it takes no beforeNotFound";
  }
>;

export const STATIC_ONLY = ['site'] as const;

export const TAKEN = {
  static: ['mode', 'reactCompiler', 'headers', 'csp', 'deploy', ...STATIC_ONLY],
  server: [
    'mode',
    'reactCompiler',
    'headers',
    'csp',
    'deploy',
    'actionBodyLimit',
  ],
} as const satisfies {
  readonly static: ReadonlyArray<keyof StaticOptions>;
  readonly server: ReadonlyArray<keyof ServerOptions>;
};
