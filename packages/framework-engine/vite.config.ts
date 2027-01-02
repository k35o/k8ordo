import react from '@vitejs/plugin-react';
import { playwright } from '@vitest/browser-playwright';
import { defineConfig } from 'vite-plus';

// CI はエンジンごとにジョブを分けて並べるので、TEST_BROWSER で 1 つに絞れる
const browsers = (['chromium', 'firefox', 'webkit'] as const).filter(
  (browser) =>
    process.env.TEST_BROWSER === undefined ||
    process.env.TEST_BROWSER === browser,
);

// フィクスチャのビルド出力は、@k8ordo/framework/serve と同じく Node に
// そのまま読ませる。既定ではモジュールランナーが最初のリクエストで
// 2 万行近い SSR バンドルをメインプロセスに変換させ、CI の負荷の下では
// それだけで 5 秒を超える
const BUILT_FIXTURES = [/\/fixtures\/[^/]+\/dist(?:-static)?\//u];

export default defineConfig({
  plugins: [react()],
  pack: {
    entry: [
      'src/**/*.ts',
      'src/**/*.tsx',
      '!src/**/*.test.ts',
      '!src/**/*.browser.test.tsx',
      '!src/**/*.d.ts',
    ],
    format: 'esm',
    dts: true,
    outDir: 'dist',
    unbundle: true,
    deps: { alwaysBundle: ['@k8ordo/contracts'] },
  },
  test: {
    projects: [
      {
        extends: true,
        test: {
          name: { label: 'unit', color: 'blue' },
          include: ['src/**/*.test.ts'],
          exclude: ['src/**/*.page.test.ts'],
          // ファイルごとにプロセスを立て直すと、Vite の読み込みが毎回かかる
          isolate: false,
          server: { deps: { external: BUILT_FIXTURES } },
        },
      },
      {
        extends: true,
        // Node で動き、Playwright でブラウザを開くテスト。CI の Firefox と
        // WebKit のジョブは unit を飛ばすので、分けておく
        test: {
          name: { label: 'page', color: 'cyan' },
          include: ['src/**/*.page.test.ts'],
          server: { deps: { external: BUILT_FIXTURES } },
        },
      },
      {
        extends: true,
        // テストはこれを vi.mock で差し替えるが、事前バンドルと先読みの変換は
        // 差し替えの前に走り、RSC プラグインしか解決できない仮想モジュールの
        // import で落ちる
        optimizeDeps: { exclude: ['@vitejs/plugin-rsc/browser'] },
        server: { preTransformRequests: false },
        test: {
          name: { label: 'browser', color: 'green' },
          include: ['src/**/*.browser.test.tsx'],
          browser: {
            enabled: true,
            provider: playwright(),
            headless: true,
            screenshotFailures: false,
            instances: browsers.map((browser) => ({ browser })),
          },
        },
      },
    ],
  },
});
