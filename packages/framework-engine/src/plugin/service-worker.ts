import { existsSync } from 'node:fs';
import { writeFile } from 'node:fs/promises';
import path from 'node:path';

import { newlyAvailableTargets } from '@k8ordo/contracts';
import { build } from 'vite';
import type { Plugin, ResolvedConfig, Rolldown } from 'vite';

import { SERVICE_WORKER_POLICY } from '../runtime/service-worker';

/** Where an application writes its service worker, from its root. */
export const SERVICE_WORKER_MODULE = 'src/service-worker.ts';

const SERVED_AS = 'service-worker.js';

const VIRTUAL = 'virtual:k8ordo/service-worker';
const RESOLVED = `\0${VIRTUAL}`;

/**
 * The service worker as the one file it is served as. A build of its own:
 * the worker's URL has to stay the same from one deployment to the next, and
 * the browser compares that one file to tell a new version from the old, so
 * it shares no chunk with the pages. `vite dev` serves the same bundle.
 */
const bundle = async (config: ResolvedConfig): Promise<string> => {
  const result = await build({
    root: config.root,
    base: config.base,
    mode: config.mode,
    configFile: false,
    logLevel: 'warn',
    publicDir: false,
    envDir: config.envDir,
    envPrefix: config.envPrefix,
    ...(config.define === undefined ? {} : { define: config.define }),
    resolve: {
      alias: config.resolve.alias,
      tsconfigPaths: config.resolve.tsconfigPaths,
    },
    build: {
      write: false,
      target: newlyAvailableTargets().build,
      minify: config.command === 'build',
      modulePreload: false,
      assetsInlineLimit: 0,
      rolldownOptions: {
        input: path.join(config.root, SERVICE_WORKER_MODULE),
        output: { entryFileNames: SERVED_AS, codeSplitting: false },
      },
    },
  });
  const { output } = result as Rolldown.RolldownOutput;
  const beside = output.filter((file) => file.fileName !== SERVED_AS);
  if (beside.length > 0) {
    throw new Error(
      `framework: ${SERVICE_WORKER_MODULE} is served as one file, and it imports a file served beside it (${beside
        .map((file) =>
          file.type === 'asset'
            ? (file.originalFileNames[0] ?? file.fileName)
            : file.fileName,
        )
        .join(
          ', ',
        )}) — put the file in public/ and name its URL, which stays the same from one deployment to the next`,
    );
  }
  return output[0].code;
};

/**
 * The application's `src/service-worker.ts`: served as `service-worker.js`
 * under the base, where its scope is every page, and registered by the
 * client runtime.
 */
export const serviceWorker = (): Plugin => {
  let config: ResolvedConfig;
  const url = (): string => `${config.base}${SERVED_AS}`;
  const written = (): boolean =>
    existsSync(path.join(config.root, SERVICE_WORKER_MODULE));

  return {
    name: 'k8ordo:service-worker',

    configResolved(resolved) {
      config = resolved;
    },

    resolveId: (id) => (id === VIRTUAL ? RESOLVED : null),

    load(id) {
      if (id !== RESOLVED) return null;
      if (!written()) return 'export const serviceWorkerUrl = null;';
      const copied = path.join(config.publicDir, SERVED_AS);
      if (config.publicDir !== '' && existsSync(copied)) {
        throw new Error(
          `framework: ${path.relative(config.root, copied)} and ${SERVICE_WORKER_MODULE} are both served at ${url()} — keep ${SERVICE_WORKER_MODULE}`,
        );
      }
      return `export const serviceWorkerUrl = ${JSON.stringify(url())};`;
    },

    configureServer(server) {
      server.middlewares.use((request, response, next) => {
        if (request.url?.split('?')[0] !== url() || !written()) {
          next();
          return;
        }
        bundle(config)
          .then((code) => {
            response.setHeader('content-type', 'text/javascript');
            response.setHeader('cache-control', 'no-cache');
            response.end(code);
          })
          .catch(next);
      });
    },

    buildApp: {
      // クライアントのビルドが出力先を空にしたあと、framework が出力を圧縮したり
      // Vercel の形に写したりする前に書く
      order: 'post',
      async handler(builder) {
        if (!written()) return;
        const { client } = builder.environments;
        if (client === undefined) return;
        await writeFile(
          path.join(
            path.resolve(config.root, client.config.build.outDir),
            SERVED_AS,
          ),
          await bundle(config),
        );
      },
    },
  };
};

/**
 * What the policy has to let in for the registration, where the application
 * restricts the Trusted Types policies a page may make.
 */
export const allowingRegistration = (
  root: string,
  csp: Readonly<Record<string, readonly string[]>>,
): Readonly<Record<string, readonly string[]>> => {
  const allowed = csp['trusted-types'];
  if (
    allowed === undefined ||
    !existsSync(path.join(root, SERVICE_WORKER_MODULE))
  ) {
    return csp;
  }
  return { ...csp, 'trusted-types': [...allowed, SERVICE_WORKER_POLICY] };
};
