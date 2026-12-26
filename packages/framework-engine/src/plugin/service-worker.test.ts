import { mkdir, mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';

import type { Browser } from 'playwright';
import { createServer } from 'vite';
import type { ViteDevServer } from 'vite';
import {
  afterAll,
  afterEach,
  beforeAll,
  describe,
  expect,
  it,
} from 'vite-plus/test';

import {
  browserTypes,
  buildFixture,
  serveBuilt,
  serveFixture,
} from '../../fixtures/build';
import type { BuiltFixture, ServedBuild } from '../../fixtures/build';
import { allowingRegistration, serviceWorker } from './service-worker';

const csp = {
  'require-trusted-types-for': ["'script'"],
  'trusted-types': ['app'],
};

let built: BuiltFixture;
let served: ServedBuild;

beforeAll(async () => {
  built = await buildFixture('service-worker', { mode: 'server', csp });
  served = await serveBuilt(built);
}, 60_000);

afterAll(async () => {
  served.close();
  await built.dispose();
});

describe('src/service-worker.ts', () => {
  it('is built as one file, with what it imports in it', async () => {
    const code = await readFile(
      path.join(built.out, 'client', 'service-worker.js'),
      'utf8',
    );
    expect(code).toContain('hello, ');
    expect(code).not.toMatch(/\bimport\b/u);
  });

  it('is served by vite dev at the URL a build has it at', async () => {
    const dev = await serveFixture('service-worker', { mode: 'server' });
    try {
      const response = await fetch(`${dev.origin}/service-worker.js`);
      expect(response.headers.get('content-type')).toBe('text/javascript');
      expect(await response.text()).toContain('hello, ');
    } finally {
      await dev.close();
    }
  });
});

describe.each(browserTypes)('the registration, in $name', ({ type }) => {
  let browser: Browser;

  beforeAll(async () => {
    browser = await type.launch();
  });

  afterAll(async () => {
    await browser.close();
  });

  it('puts the worker in charge of every page, with Trusted Types enforced', async () => {
    const page = await browser.newPage();
    try {
      await page.goto(served.origin);
      expect(
        await page.evaluate(async () => {
          const { active, scope } = await navigator.serviceWorker.ready;
          const { port1, port2 } = new MessageChannel();
          const reply = new Promise((resolve) => {
            port1.addEventListener('message', ({ data }) => {
              resolve(data);
            });
            port1.start();
          });
          active?.postMessage('page', [port2]);
          return { reply: await reply, scope };
        }),
      ).toStrictEqual({ reply: 'hello, page', scope: `${served.origin}/` });
    } finally {
      await page.close();
    }
  }, 30_000);
});

describe('serviceWorker', () => {
  const cleanups: Array<() => Promise<void>> = [];

  afterEach(async () => {
    // 後に足したものから片付ける。サーバーを閉じる前に消し始めると、消している
    // フォルダーにキャッシュを書かれて rm が失敗する
    for (const cleanup of cleanups.splice(0).toReversed()) await cleanup();
  });

  const app = async (
    files: Readonly<Record<string, string>>,
  ): Promise<string> => {
    const root = await mkdtemp(path.join(tmpdir(), 'k8ordo-sw-'));
    cleanups.push(() => rm(root, { recursive: true, force: true }));
    for (const [file, content] of Object.entries(files)) {
      await mkdir(path.dirname(path.join(root, file)), { recursive: true });
      await writeFile(path.join(root, file), content);
    }
    return root;
  };

  const serve = async (
    files: Readonly<Record<string, string>>,
  ): Promise<ViteDevServer> => {
    const server = await createServer({
      root: await app(files),
      base: '/docs/',
      configFile: false,
      logLevel: 'silent',
      plugins: [serviceWorker()],
      server: { port: 0 },
    });
    cleanups.push(() => server.close());
    await server.listen();
    return server;
  };

  const urlModule = async (server: ViteDevServer): Promise<unknown> =>
    server.environments.client.pluginContainer.load(
      '\0virtual:k8ordo/service-worker',
    );

  it('names the URL under the base', async () => {
    const server = await serve({ 'src/service-worker.ts': '' });
    expect(await urlModule(server)).toBe(
      'export const serviceWorkerUrl = "/docs/service-worker.js";',
    );
  });

  it('registers nothing for an application without the file', async () => {
    const server = await serve({});
    expect(await urlModule(server)).toBe(
      'export const serviceWorkerUrl = null;',
    );
  });

  it('refuses a file public/ would serve at the same URL', async () => {
    const server = await serve({
      'src/service-worker.ts': '',
      'public/service-worker.js': '',
    });
    await expect(urlModule(server)).rejects.toThrow(
      'framework: public/service-worker.js and src/service-worker.ts are both served at /docs/service-worker.js — keep src/service-worker.ts',
    );
  });

  it('refuses an import that would be served as a second file', async () => {
    const server = await serve({
      'src/service-worker.ts':
        "import icon from './icon.png';\nconsole.log(icon);",
      'src/icon.png': 'not empty',
    });
    const response = await fetch(
      new URL('service-worker.js', server.resolvedUrls?.local[0]),
    );
    expect(response.status).toBe(500);
    expect(await response.text()).toContain(
      'src/service-worker.ts is served as one file, and it imports a file served beside it (src/icon.png)',
    );
  });
});

describe('allowingRegistration', () => {
  it('lets the registration in where the application restricts Trusted Types', async () => {
    const response = await built.handler(new Request('http://x/'));
    expect(response.headers.get('content-security-policy')).toContain(
      'trusted-types app k8ordo-service-worker',
    );
  });

  it('adds nothing for an application that restricts none, or has no worker', () => {
    const unrestricted = { 'img-src': ["'self'"] };
    expect(allowingRegistration(built.out, unrestricted)).toBe(unrestricted);
    expect(allowingRegistration(built.out, csp)).toBe(csp);
  });
});
