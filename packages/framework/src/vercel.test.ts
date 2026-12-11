import { mkdtempSync, rmSync } from 'node:fs';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';

import { resolveConfig } from 'vite';
import type { PluginOption, ResolvedConfig } from 'vite';
import { afterAll, beforeAll, describe, expect, it } from 'vite-plus/test';

import type { StaticOutput } from './static';
import { vercel } from './vercel';
import { framework } from './vite';

let root = '';

beforeAll(() => {
  root = mkdtempSync(path.join(tmpdir(), 'k8ordo-vercel-'));
});

afterAll(() => {
  rmSync(root, { recursive: true, force: true });
});

const resolved = (plugins: PluginOption[]): Promise<ResolvedConfig> =>
  resolveConfig(
    { root, configFile: false, logLevel: 'silent', plugins },
    'build',
  );

type BuildApp = (builder: unknown) => Promise<void>;

/** The plugin vercel() added, as the static build finds it. */
const vercelOf = (config: ResolvedConfig) => {
  const plugin = config.plugins.find(({ name }) => name === 'k8ordo:vercel');
  if (plugin === undefined) throw new Error('no k8ordo:vercel plugin');
  return {
    api: plugin.api as {
      writeStatic?: (output: StaticOutput) => Promise<void>;
    },
    buildApp: (plugin.buildApp as unknown as { handler: BuildApp }).handler,
  };
};

describe('vercel', () => {
  it.each([
    [
      'after',
      () => [
        framework({ mode: 'static', site: 'https://example.test' }),
        vercel(),
      ],
    ],
    [
      'before',
      () => [
        vercel(),
        framework({ mode: 'static', site: 'https://example.test' }),
      ],
    ],
  ])(
    'accepts static mode placed %s framework(), leaving its output to the static build, which has the pages',
    async (_side, plugins) => {
      const { api, buildApp } = vercelOf(await resolved(plugins()));

      expect(api.writeStatic).toBeTypeOf('function');
      // 静的ビルドでは自分の buildApp は何もしない。環境の無い builder でも投げない
      await expect(
        buildApp({ config: {}, environments: {} }),
      ).resolves.toBeUndefined();
    },
  );

  it('deploys server mode from its own buildApp', async () => {
    const { buildApp } = vercelOf(
      await resolved([framework({ mode: 'server' }), vercel()]),
    );

    await expect(
      buildApp({ config: { root }, environments: {} }),
    ).rejects.toThrow(
      new Error('vercel(): the build ran without the client environment'),
    );
  });

  it('writes a static build from its own config: the client build it names, at the base, under the root', async () => {
    const { api } = vercelOf(
      await resolveConfig(
        {
          root,
          configFile: false,
          logLevel: 'silent',
          base: '/site/',
          plugins: [
            framework({ mode: 'static', site: 'https://example.test' }),
            vercel(),
          ],
          environments: { client: { build: { outDir: 'out/app' } } },
        },
        'build',
      ),
    );
    await mkdir(path.join(root, 'out', 'app'), { recursive: true });
    await writeFile(path.join(root, 'out', 'app', 'index.html'), '<p>home</p>');

    await api.writeStatic?.({
      rewrites: [],
      notFound: false,
      types: new Map(),
    });

    expect(
      await readFile(
        path.join(root, '.vercel', 'output', 'static', 'site', 'index.html'),
        'utf8',
      ),
    ).toBe('<p>home</p>');
  });

  it.each([
    [
      'beforeFiles',
      {
        beforeFiles: [
          { src: '^/old$', status: 308, headers: { Location: '/new' } },
        ],
      },
    ],
    [
      'beforeNotFound',
      {
        beforeNotFound: [{ src: '^/.*$', dest: '/not-found.md', status: 404 }],
      },
    ],
  ])(
    "refuses %s under mode: 'server', where the handler answers what no file names",
    async (_name, options) => {
      await expect(
        resolved([framework({ mode: 'server' }), vercel(options)]),
      ).rejects.toThrow(
        expect.objectContaining({
          name: 'TypeError',
          message:
            "vercel() takes beforeFiles and beforeNotFound under mode: 'static' only — under mode: 'server' the handler answers every URL no file names",
        }),
      );
    },
  );

  it.each([
    ['maxDuration', { maxDuration: 800 }],
    ['regions', { regions: ['hnd1'] }],
  ])(
    "refuses %s under mode: 'static', where there is no function",
    async (_name, options) => {
      await expect(
        resolved([
          framework({ mode: 'static', site: 'https://example.test' }),
          vercel(options),
        ]),
      ).rejects.toThrow(
        expect.objectContaining({
          name: 'TypeError',
          message:
            "vercel() takes maxDuration and regions under mode: 'server' only — under mode: 'static' there is no function for them to configure",
        }),
      );
    },
  );

  it.each([0, -1, 1.5, Number.NaN])(
    'refuses a maxDuration of %s, which is not a whole number of seconds',
    async (maxDuration) => {
      await expect(
        resolved([framework({ mode: 'server' }), vercel({ maxDuration })]),
      ).rejects.toThrow(
        expect.objectContaining({
          name: 'TypeError',
          message: `vercel() takes maxDuration as a whole number of seconds or 'max', and got ${String(maxDuration)}`,
        }),
      );
    },
  );

  it("takes maxDuration and regions under mode: 'server'", async () => {
    await expect(
      resolved([
        framework({ mode: 'server' }),
        vercel({ maxDuration: 'max', regions: ['hnd1'] }),
      ]),
    ).resolves.toBeDefined();
  });
});
