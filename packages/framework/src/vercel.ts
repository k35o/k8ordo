import type { VercelOptions } from './vercel-output';

export type { VercelOptions, VercelRoute } from './vercel-output';

/**
 * Vercel as `framework({ deploy })` takes it: the options `vercel()` was
 * given, typed as they were given, so each mode's `deploy` refuses what that
 * mode has nothing for.
 */
export type VercelDeploy<Options = VercelOptions> = {
  readonly host: 'vercel';
  /** The options `vercel()` was given; none when it was called without. */
  readonly options?: Options;
};

/**
 * Deploys the application to Vercel, as `framework({ deploy: vercel() })`:
 * after `vite build`, the build is also written as `.vercel/output/` in the
 * Build Output API's shape, which `vercel build` and
 * `vercel deploy --prebuilt` take as they are. The client build becomes
 * static files on Vercel's CDN. Under `mode: 'server'` the request handler
 * is the one function behind them — a function holds nothing but its own
 * directory, which is all the handler needs: server mode builds it with
 * every dependency bundled in. Under `mode: 'static'` there is no function,
 * only the rewrites that answer a value the build did not write with its
 * shell — Vercel never reads `_redirects` — and the application's own routes
 * around them, written as given: `beforeFiles` ahead of every file,
 * `beforeNotFound` ahead of `404.html`. A file a `route.ts` wrote is served
 * with the `Content-Type` its `GET` answered.
 *
 * Vercel stops a function once its answer is sent, unless told through
 * `@vercel/functions`. So when the application imports `waitUntil` from
 * `@k8ordo/framework/server`, the function hands the handler that package's
 * `waitUntil`, bundled in from the application's own install of it — and
 * without one the build stops, naming the modules that import it.
 */
export const vercel = <Options extends VercelOptions = never>(
  options?: Options,
  // deploy の型から推し量らせると、引数の無い vercel() がモードの型の両方に
  // 合わず、制約の VercelOptions に落ちてどちらのモードにも渡せなくなる
): VercelDeploy<NoInfer<Options>> => {
  const maxDuration = options?.maxDuration;
  if (
    maxDuration !== undefined &&
    maxDuration !== 'max' &&
    !(Number.isInteger(maxDuration) && maxDuration > 0)
  ) {
    throw new TypeError(
      `vercel() takes maxDuration as a whole number of seconds or 'max', and got ${String(maxDuration)}`,
    );
  }
  return { host: 'vercel', options };
};
