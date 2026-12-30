import { createServer } from 'node:http';
import type { IncomingMessage, Server, ServerResponse } from 'node:http';
import type { AddressInfo } from 'node:net';
import { fileURLToPath } from 'node:url';

import { cssTarget } from '@k8ordo/ui/css-target';
import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import { playwright } from '@vitest/browser-playwright';
import { build } from 'vite';
import type { Plugin, ViteDevServer } from 'vite';
import { defineConfig } from 'vite-plus';
import type { BrowserCommand } from 'vitest/node';

type Handler = (
  request: IncomingMessage,
  response: ServerResponse,
) => Promise<void>;

type GenerateModule = { handleGenerate: Handler };
type UiChatModule = { handleUiChat: Handler };
type McpModule = { handleMcp: Handler };
type ChatModule = { handleChat: Handler; handleResource: Handler };

const route = (
  server: ViteDevServer,
  path: string,
  method: string | null,
  load: () => Handler | Promise<Handler>,
): void => {
  server.middlewares.use(path, (request, response, next) => {
    if (method !== null && request.method !== method) {
      next();
      return;
    }
    void (async () => {
      try {
        await (
          await load()
        )(request, response);
      } catch (error) {
        next(error);
      }
    })();
  });
};

// MCP Apps の仕様は、App を入れるサンドボックスをホストと別のオリジンに置くよう
// 求める。同じ dev サーバーを別のポートでも聞かせ、そちらから配る
const mcpApps = (): Plugin => {
  let sandbox: Server | null = null;
  let watcher: { close: () => Promise<void> } | null = null;

  const sandboxPort = (server: ViteDevServer): Promise<number> =>
    new Promise((resolve) => {
      sandbox ??= createServer(server.middlewares).listen(0, 'localhost');
      const listening = sandbox;
      const resolvePort = () => {
        resolve((listening.address() as AddressInfo).port);
      };
      if (listening.listening) {
        resolvePort();
      } else {
        listening.once('listening', resolvePort);
      }
    });

  return {
    name: 'ui-integrations:mcp-apps',
    apply: 'serve',
    configureServer(server) {
      const load = async <M>(path: string): Promise<M> =>
        (await server.ssrLoadModule(path)) as M;

      route(server, '/mcp', null, async () => {
        const { handleMcp } = await load<McpModule>('/src/mcp/http.ts');
        return handleMcp;
      });
      route(server, '/api/chat', 'POST', async () => {
        const { handleChat } = await load<ChatModule>(
          '/src/mcp-chat/server.ts',
        );
        return handleChat;
      });
      route(server, '/api/mcp-app/resource', 'POST', async () => {
        const { handleResource } = await load<ChatModule>(
          '/src/mcp-chat/server.ts',
        );
        return handleResource;
      });
      route(
        server,
        '/api/mcp-app/sandbox',
        'GET',
        () => async (_request, response) => {
          const port = await sandboxPort(server);
          response.setHeader('content-type', 'application/json; charset=utf-8');
          response.end(
            JSON.stringify({
              url: `http://localhost:${String(port)}/mcp-app-sandbox.html`,
            }),
          );
        },
      );

      // MCP サーバーが返す App は 1 枚の HTML にビルドしたもの。dev の間は
      // 書き換えるたびに作り直す
      if (process.env.VITEST === undefined) {
        void build({
          configFile: fileURLToPath(
            new URL('vite.mcp-app.config.ts', import.meta.url),
          ),
          logLevel: 'warn',
          build: { watch: {} },
        }).then((output) => {
          if ('close' in output) {
            watcher = output;
          }
        });
      }
    },
    async closeBundle() {
      sandbox?.close();
      await watcher?.close();
    },
  };
};

// 鍵で Claude を呼ぶ口なので、配る build ではなく手元の dev サーバーにだけ置く。
// ssrLoadModule で読み、プロンプトやつなぎの変更を再起動なしで反映する
const claudeEndpoints = (): Plugin => ({
  name: 'ui-integrations:claude',
  apply: 'serve',
  configureServer(server) {
    route(server, '/api/generate', 'POST', async () => {
      const { handleGenerate } = (await server.ssrLoadModule(
        '/src/playground/server.ts',
      )) as GenerateModule;
      return handleGenerate;
    });
    route(server, '/api/ui-chat', 'POST', async () => {
      const { handleUiChat } = (await server.ssrLoadModule(
        '/src/ui-chat/server.ts',
      )) as UiChatModule;
      return handleUiChat;
    });
  },
});

// CI はエンジンごとにジョブを分けて並べるので、TEST_BROWSER で 1 つに絞れる
const browsers = (['chromium', 'firefox', 'webkit'] as const).filter(
  (browser) =>
    process.env.TEST_BROWSER === undefined ||
    process.env.TEST_BROWSER === browser,
);

const emulateMedia: BrowserCommand<
  [
    options: {
      colorScheme?: 'light' | 'dark';
      media?: 'print' | null;
    },
  ]
> = ({ page }, options) => page.emulateMedia(options);

export default defineConfig({
  plugins: [react(), tailwindcss(), claudeEndpoints(), mcpApps()],
  // 既定の target では Lightning CSS が ui の light-dark() と :dir() を
  // 書き換え、意味が変わる。ui の GUIDE のとおり、ui が組まれている版に向ける
  build: { cssTarget },
  test: {
    fsModuleCache: true,
    globalSetup: ['./global-setup.ts'],
    projects: [
      {
        extends: true,
        test: {
          name: { label: 'spec', color: 'blue' },
          include: ['src/**/*.test.ts'],
        },
      },
      {
        // spec / DSL がパーサを通ることと、それが実際に描画されることは別問題。
        // アダプタが使う React context は本物のツリーの中でしか成立しないので、
        // 描画側は本物のブラウザにマウントして確かめる。
        //
        // 注: dev の依存最適化はパッケージ名でコピーを畳むので、peer が
        // 2 コピーに割れていてもここでは再現しない。その規律は
        // `pnpm check:peer-copies` が解決グラフ側で見る。
        //
        // @modelcontextprotocol/client が読む @opentelemetry/api を vitest は依存の
        // 最適化から外すので、名前のまま残る import をここから解決できるように、
        // 直接の依存 (devDependencies) に置いている。
        extends: true,
        test: {
          name: { label: 'render', color: 'green' },
          include: ['src/**/*.browser.test.tsx'],
          browser: {
            enabled: true,
            provider: playwright(),
            headless: true,
            screenshotFailures: false,
            commands: { emulateMedia },
            instances: browsers.map((browser) => ({
              browser,
              context: { reducedMotion: 'reduce' },
            })),
          },
        },
      },
    ],
  },
});
