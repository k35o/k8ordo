import { existsSync } from 'node:fs';
import path from 'node:path';

import type { Mode } from '../host';

/** Where an application is told of what fails in the browser, from its root. */
export const ON_CLIENT_ERROR_MODULE = 'src/on-error.client.ts';

/** Where an application is told of what fails as a request is answered. */
export const ON_SERVER_ERROR_MODULE = 'src/on-error.server.ts';

/** What an application shows in place of a document whose layout failed. */
export const DOCUMENT_ERROR_MODULE = 'src/document-error.tsx';

export const ON_ERROR_MODULES = [
  ON_CLIENT_ERROR_MODULE,
  ON_SERVER_ERROR_MODULE,
  DOCUMENT_ERROR_MODULE,
] as const;

const exported = (name: string, module: string | null): string =>
  module === null
    ? `export const ${name} = null;`
    : `export { default as ${name} } from ${JSON.stringify(module)};`;

/**
 * `virtual:k8ordo/on-error` for one environment: the RSC environment, which
 * answers requests, is told of the server's errors, and the browser of its
 * own. A file without a default export fails the build where it is imported,
 * by its name.
 */
export const onErrorModuleSource = (
  root: string,
  environment: string,
  mode: Mode,
): string => {
  const found = (module: string): string | null => {
    const file = path.join(root, module);
    return existsSync(file) ? file : null;
  };
  const onServer = found(ON_SERVER_ERROR_MODULE);
  // ファイルに書くアプリでは、描けなかったページはビルドが止める。置いた
  // ファイルが一度も呼ばれないまま配られるより、ここで断る
  if (mode === 'static' && onServer !== null) {
    throw new Error(
      `framework: ${ON_SERVER_ERROR_MODULE} is told of what fails as a request is answered, and a static build answers none, so nothing would ever call it — this application wants mode: 'server'`,
    );
  }
  const inBrowser = environment === 'client';
  return [
    exported('onClientError', inBrowser ? found(ON_CLIENT_ERROR_MODULE) : null),
    exported('onServerError', environment === 'rsc' ? onServer : null),
    exported('DocumentError', inBrowser ? found(DOCUMENT_ERROR_MODULE) : null),
    '',
  ].join('\n');
};
