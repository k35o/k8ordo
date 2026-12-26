import { readFile } from 'node:fs/promises';
import path from 'node:path';

import { vercel } from '@k8ordo/framework/vercel';
import { framework, scriptHash } from '@k8ordo/framework/vite';
import { createBuilder } from 'vite';
import { beforeAll, describe, expect, it } from 'vite-plus/test';

import { densityScript } from './lib/density-script';

const root = path.resolve(import.meta.dirname, '..');

type Config = {
  readonly routes: ReadonlyArray<{
    readonly handle?: string;
    readonly dest?: string;
    readonly status?: number;
    readonly headers?: Readonly<Record<string, string>>;
    readonly continue?: boolean;
  }>;
  readonly overrides?: Readonly<Record<string, { contentType: string }>>;
};

let config: Config;

// 主張の対象は Vercel 向けに組み上げたアプリ。build.test.ts が組んだ dist を
// 読むテストがあるので、出力先を分けてもう一度組む。deploy は framework() の
// オプションなので、vite.config.ts に足す代わりに同じアプリの設定をここに書く
beforeAll(async () => {
  const builder = await createBuilder({
    root,
    configFile: false,
    logLevel: 'warn',
    plugins: [
      framework({
        mode: 'static',
        site: 'https://example.test',
        headers: { 'X-Content-Type-Options': 'nosniff' },
        csp: {
          'script-src': [await scriptHash(densityScript)],
          'style-src': ["'self'"],
        },
        deploy: vercel(),
      }),
    ],
    environments: {
      client: { build: { outDir: 'dist/vercel/client' } },
      rsc: { build: { outDir: 'dist/vercel/rsc' } },
      ssr: { build: { outDir: 'dist/vercel/ssr' } },
    },
  });
  await builder.buildApp();
  config = JSON.parse(
    await readFile(path.join(root, '.vercel', 'output', 'config.json'), 'utf8'),
  ) as Config;
}, 120_000);

describe('the application built for Vercel', () => {
  it('serves each file a route.ts wrote with the type its GET answered', () => {
    expect(config.overrides).toStrictEqual({
      'feed.xml': { contentType: 'application/rss+xml;charset=utf-8' },
      'posts.json': { contentType: 'application/json' },
    });
  });

  it('adds the declared headers, sends each other spelling to the page’s URL, then tries the files, then the shells, then 404.html', () => {
    const answering = config.routes.slice(
      0,
      config.routes.findIndex((route) => route.handle === 'hit'),
    );

    expect(answering).toMatchObject([
      {
        headers: { 'X-Content-Type-Options': 'nosniff' },
        continue: true,
      },
      { headers: { Location: '/' }, status: 308 },
      { headers: { Location: '$1' }, status: 308 },
      { dest: '/404.html', status: 404 },
      { handle: 'filesystem' },
      { dest: '/en/posts/!fallback/index.html' },
      { dest: '/ja/posts/!fallback/index.html' },
      { dest: '/en/posts/!fallback/index.rsc' },
      { dest: '/ja/posts/!fallback/index.rsc' },
      { dest: '/404.html', status: 404 },
    ]);
  });
});
