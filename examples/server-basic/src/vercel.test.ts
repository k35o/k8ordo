import { execFileSync } from 'node:child_process';
import { cp, mkdtemp, readFile, readdir, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';

import { vercel } from '@k8ordo/framework/vercel';
import { framework } from '@k8ordo/framework/vite';
import { createBuilder } from 'vite';
import { beforeAll, describe, expect, it } from 'vite-plus/test';

const root = path.resolve(import.meta.dirname, '..');
const output = path.join(root, '.vercel', 'output');

// Vercel の関数が持つのは .func の中身だけ。node_modules の届かない場所に
// 写してから呼ぶので、束ねきれていない依存があればここで解決に失敗する
const CALL = `
const { default: fn } = await import('./index.mjs');
const response = await fn.fetch(new Request('https://example.test/products/2'));
process.stdout.write(String(response.status) + '\\n' + (await response.text()));
`;

const scriptsIn = async (dir: string): Promise<string[]> =>
  (await readdir(dir)).filter((name) => name.endsWith('.js')).toSorted();

// 主張の対象は Vercel 向けに組み上げたアプリ。global-setup が組んだ dist を
// ほかのテストが読んでいるので、出力先を分けてもう一度組む。deploy は framework() の
// オプションなので、vite.config.ts に足す代わりに同じアプリの設定をここに書く
beforeAll(async () => {
  const builder = await createBuilder({
    root,
    configFile: false,
    logLevel: 'warn',
    plugins: [
      framework({
        mode: 'server',
        headers: {
          'Referrer-Policy': 'strict-origin-when-cross-origin',
          'Content-Security-Policy': "default-src 'none'",
        },
        deploy: vercel({ maxDuration: 60, regions: ['hnd1'] }),
      }),
    ],
    environments: {
      client: { build: { outDir: 'dist/vercel/client' } },
      rsc: { build: { outDir: 'dist/vercel/rsc' } },
      ssr: { build: { outDir: 'dist/vercel/ssr' } },
    },
  });
  await builder.buildApp();
}, 60_000);

describe('the application built for Vercel', () => {
  it('answers from a function that holds everything it imports', async () => {
    const isolated = await mkdtemp(path.join(tmpdir(), 'k8ordo-vercel-'));
    try {
      await cp(path.join(output, 'functions', 'handler.func'), isolated, {
        recursive: true,
      });
      const [status, ...body] = execFileSync(
        process.execPath,
        ['--input-type=module', '--eval', CALL],
        { cwd: isolated, encoding: 'utf8', stdio: 'pipe' },
      ).split('\n');
      expect(status).toBe('200');
      expect(body.join('\n')).toContain('second product');
    } finally {
      await rm(isolated, { recursive: true, force: true });
    }
  });

  it('runs the function where and for as long as vercel() was told', async () => {
    expect(
      JSON.parse(
        await readFile(
          path.join(output, 'functions', 'handler.func', '.vc-config.json'),
          'utf8',
        ),
      ),
    ).toMatchObject({ maxDuration: 60, regions: ['hnd1'] });
  });

  it('adds the headers framework() declared ahead of the files and the function', async () => {
    const { routes } = JSON.parse(
      await readFile(path.join(output, 'config.json'), 'utf8'),
    ) as { routes: readonly unknown[] };

    expect(routes.slice(0, 2)).toStrictEqual([
      {
        src: '^/.*$',
        headers: {
          'Referrer-Policy': 'strict-origin-when-cross-origin',
          'Content-Security-Policy': "default-src 'none'",
        },
        continue: true,
      },
      { handle: 'filesystem' },
    ]);
  });

  it('puts every script of the client build on the CDN', async () => {
    expect(
      await scriptsIn(path.join(output, 'static', 'assets')),
    ).toStrictEqual(
      await scriptsIn(path.join(root, 'dist', 'vercel', 'client', 'assets')),
    );
  });
});
