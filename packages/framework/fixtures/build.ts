import { existsSync } from 'node:fs';
import { mkdir, rm, symlink } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { format } from 'node:util';

import { createBuilder, createLogger, createServer } from 'vite';
import type { ViteDevServer } from 'vite';
import { vi } from 'vite-plus/test';

// 試すのは配る形のプラグイン。src の vite.ts は engine の runtime を自分の隣の
// runtime/ に探すが、そこへコピーされるのはビルドした dist だけ
import { framework } from '../dist/vite.mjs';
import type { StaticOptions } from '../dist/vite.mjs';

type Options = Partial<Omit<StaticOptions, 'mode'>>;

const SITE = 'https://example.test';

const rootOf = (name: string): string =>
  fileURLToPath(new URL(`./${name}/`, import.meta.url));

// package.json を持つ fixture は、インストールしたアプリと同じく、node_modules に
// このパッケージへのリンクを持つ。リンクはコミットせずここで張る。このパッケージの
// 中にこのパッケージを指すリンクがあると循環になり、GitHub Actions がリポジトリを
// 展開できない
const prepared = async (name: string): Promise<string> => {
  const root = rootOf(name);
  if (existsSync(path.join(root, 'package.json'))) {
    const link = path.join(root, 'node_modules', '@k8ordo', 'framework');
    await rm(link, { force: true });
    await mkdir(path.dirname(link), { recursive: true });
    await symlink(
      path.relative(
        path.dirname(link),
        fileURLToPath(new URL('..', import.meta.url)),
      ),
      link,
    );
  }
  return root;
};

export type FailedBuild = {
  /**
   * What the build said as it stopped: what it threw, then whatever it and
   * the pages it rendered reported as errors.
   */
  readonly said: string;
  /** Where the build wrote what it wrote before it stopped. */
  readonly client: string;
};

/**
 * Builds the application under `fixtures/<name>/` in static mode, expecting
 * it to stop. Its pages are rendered in this process, so what they report
 * goes to this process's `console.error`.
 */
export const failedBuild = async (
  name: string,
  options: Options = {},
): Promise<FailedBuild> => {
  const root = await prepared(name);
  const out = path.join(root, 'dist');
  await rm(out, { recursive: true, force: true });
  const reported: string[] = [];
  const logger = createLogger('error');
  const reporting = vi
    .spyOn(console, 'error')
    .mockImplementation((...args: unknown[]) => {
      reported.push(format(...args));
    });
  try {
    const builder = await createBuilder({
      root,
      configFile: false,
      logLevel: 'error',
      customLogger: {
        ...logger,
        error: (message) => {
          reported.push(message);
        },
      },
      plugins: [framework({ mode: 'static', site: SITE, ...options })],
    });
    await builder.buildApp();
  } catch (error) {
    return {
      said: [
        error instanceof Error ? error.message : String(error),
        ...reported,
      ].join('\n'),
      client: path.join(out, 'client'),
    };
  } finally {
    reporting.mockRestore();
  }
  throw new Error(`fixtures/${name} built, and it was expected to stop`);
};

/**
 * Builds the application under `fixtures/<name>/` in static mode, and says
 * where the files it wrote went.
 */
export const staticBuild = async (name: string): Promise<string> => {
  const root = await prepared(name);
  const out = path.join(root, 'dist');
  await rm(out, { recursive: true, force: true });
  const builder = await createBuilder({
    root,
    configFile: false,
    logLevel: 'error',
    plugins: [framework({ mode: 'static', site: SITE })],
  });
  await builder.buildApp();
  return path.join(out, 'client');
};

/**
 * Builds the application under `fixtures/<name>/` in static mode with
 * `reactCompiler` and source maps, and says where each environment's output
 * went.
 */
export const compiledBuild = async (
  name: string,
): Promise<Readonly<Record<'client' | 'ssr' | 'rsc', string>>> => {
  const root = await prepared(name);
  const out = path.join(root, 'dist');
  await rm(out, { recursive: true, force: true });
  const builder = await createBuilder({
    root,
    configFile: false,
    logLevel: 'error',
    plugins: [framework({ mode: 'static', site: SITE, reactCompiler: true })],
    build: { sourcemap: true },
  });
  await builder.buildApp();
  return {
    client: path.join(out, 'client'),
    ssr: path.join(out, 'ssr'),
    rsc: path.join(out, 'rsc'),
  };
};

/**
 * A dev server for the application under `fixtures/<name>/` in `mode`,
 * `'static'` unless told, not listening.
 */
export const devServer = async (
  name: string,
  mode: 'static' | 'server' = 'static',
): Promise<ViteDevServer> => {
  const root = await prepared(name);
  return createServer({
    root,
    // 既定の置き場はこのパッケージの node_modules/.vite で、並べて走る別の
    // テストファイルの dev サーバーと事前バンドルを書き換え合う
    cacheDir: path.join(root, 'node_modules', '.vite'),
    configFile: false,
    logLevel: 'silent',
    plugins: [framework(mode === 'static' ? { mode, site: SITE } : { mode })],
    server: { port: 0 },
  });
};
