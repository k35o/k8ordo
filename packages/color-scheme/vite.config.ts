import react from '@vitejs/plugin-react';
import { playwright } from '@vitest/browser-playwright';
import { defineConfig } from 'vite-plus';
import type { BrowserCommand } from 'vitest/node';

// CI はエンジンごとにジョブを分けて並べるので、TEST_BROWSER で 1 つに絞れる
const browsers = (['chromium', 'firefox', 'webkit'] as const).filter(
  (browser) =>
    process.env.TEST_BROWSER === undefined ||
    process.env.TEST_BROWSER === browser,
);

const emulateMedia: BrowserCommand<
  [options: { colorScheme: 'light' | 'dark' }]
> = ({ page }, options) => page.emulateMedia(options);

export default defineConfig({
  plugins: [react()],
  pack: {
    entry: [
      'src/**/*.ts',
      'src/**/*.tsx',
      '!src/**/*.test.ts',
      '!src/**/*.browser.test.tsx',
    ],
    format: 'esm',
    dts: true,
    outDir: 'dist',
    unbundle: true,
    deps: { alwaysBundle: ['@k8ordo/contracts'] },
  },
  test: {
    fsModuleCache: true,
    coverage: { all: false, provider: 'v8' },
    projects: [
      {
        extends: true,
        test: {
          name: { label: 'unit', color: 'blue' },
          include: ['src/**/*.test.ts'],
        },
      },
      {
        extends: true,
        test: {
          name: { label: 'browser', color: 'green' },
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
