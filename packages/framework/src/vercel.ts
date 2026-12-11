import path from 'node:path';

import type { Logger, Plugin } from 'vite';

import { declaredHeaders } from './headers';
import type { DeclaredHeaders } from './headers';
import type { StaticAdapter, StaticOutput } from './static';
import { writeStaticVercelOutput, writeVercelOutput } from './vercel-output';
import type { VercelOptions } from './vercel-output';
import { importsWaitUntil } from './vercel-wait-until';

export type { VercelOptions, VercelRoute } from './vercel-output';

/**
 * Deploys the application to Vercel: after `vite build`, the build is also
 * written as `.vercel/output/` in the Build Output API's shape, which
 * `vercel build` and `vercel deploy --prebuilt` take as they are. The client
 * build becomes static files on Vercel's CDN. Under `mode: 'server'` the
 * request handler is the one function behind them — a function holds
 * nothing but its own directory, which is all the handler needs: server mode
 * builds it with every dependency bundled in. Under `mode: 'static'` there is
 * no function, only the rewrites that answer a value the build did not write
 * with its shell — Vercel never reads `_redirects` — and the application's
 * own routes around them, written as given: `beforeFiles` ahead of every
 * file, `beforeNotFound` ahead of `404.html`. A file a `route.ts` wrote is
 * served with the `Content-Type` its `GET` answered.
 *
 * Vercel stops a function once its answer is sent, unless told through
 * `@vercel/functions`. So when the application imports `waitUntil` from
 * `@k8ordo/framework/server`, the function hands the handler that package's
 * `waitUntil`, bundled in from the application's own install of it — and
 * without one the build stops, naming the modules that import it.
 */
export const vercel = (options: VercelOptions = {}): Plugin => {
  const { beforeFiles, beforeNotFound, maxDuration, regions } = options;
  let isStatic = false;
  let logger: Logger | undefined;
  let root = '';
  let base = '/';
  let client = '';
  let headers: DeclaredHeaders = {};
  const waitUntilUsers = new Set<string>();
  const api: StaticAdapter = {
    // 静的ビルドのページは k8ordo:static の buildApp が書き終えて初めて揃う。
    // こちらの buildApp はその前にも後にも並びうるので、書き終えた側から呼ぶ
    async writeStatic(output: StaticOutput): Promise<void> {
      await writeStaticVercelOutput(
        { root, client, base },
        output,
        options,
        headers,
      );
      logger?.info('k8ordo: wrote .vercel/output');
    },
  };
  return {
    name: 'k8ordo:vercel',
    apply: 'build',

    configResolved(config) {
      // 前後どちらに置かれても、ここではすべてのプラグインが並んでいる
      isStatic = config.plugins.some(
        (plugin) => plugin.name === 'k8ordo:static',
      );
      ({ logger, root, base } = config);
      headers = declaredHeaders(config.plugins);
      client = path.resolve(
        root,
        config.environments.client?.build.outDir ?? 'dist/client',
      );
      if (
        !isStatic &&
        (beforeFiles !== undefined || beforeNotFound !== undefined)
      ) {
        throw new TypeError(
          "vercel() takes beforeFiles and beforeNotFound under mode: 'static' only — under mode: 'server' the handler answers every URL no file names",
        );
      }
      if (isStatic && (maxDuration !== undefined || regions !== undefined)) {
        throw new TypeError(
          "vercel() takes maxDuration and regions under mode: 'server' only — under mode: 'static' there is no function for them to configure",
        );
      }
      if (
        maxDuration !== undefined &&
        maxDuration !== 'max' &&
        !(Number.isInteger(maxDuration) && maxDuration > 0)
      ) {
        throw new TypeError(
          `vercel() takes maxDuration as a whole number of seconds or 'max', and got ${String(maxDuration)}`,
        );
      }
    },

    api,

    // ハンドラに入るのは rsc のモジュールだけ。server mode は依存も束ねるので、
    // 依存の中の import もここを通る。ほかの変換が済んだ後の JavaScript を読む
    transform: {
      order: 'post',
      handler(code, id) {
        if (isStatic || this.environment.name !== 'rsc') return null;
        if (importsWaitUntil(code)) {
          const [module = id] = id.split('?');
          waitUntilUsers.add(path.relative(root, module));
        }
        return null;
      },
    },

    buildApp: {
      // After the RSC plugin's own buildApp, which builds every environment.
      order: 'post',
      async handler(builder) {
        if (isStatic) return;
        const dirOf = (name: string): string => {
          const outDir = builder.environments[name]?.config.build.outDir;
          if (outDir === undefined) {
            throw new Error(
              `vercel(): the build ran without the ${name} environment`,
            );
          }
          return path.resolve(builder.config.root, outDir);
        };
        await writeVercelOutput(
          builder.config.root,
          { client: dirOf('client'), rsc: dirOf('rsc'), ssr: dirOf('ssr') },
          builder.config.base,
          headers,
          { maxDuration, regions, waitUntil: [...waitUntilUsers].toSorted() },
        );
        builder.config.logger.info('k8ordo: wrote .vercel/output');
      },
    },
  };
};
