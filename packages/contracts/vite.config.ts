import { defineConfig } from 'vite-plus';

export default defineConfig({
  pack: {
    entry: ['src/**/*.ts', '!src/**/*.test.ts'],
    format: 'esm',
    dts: true,
    outDir: 'dist',
    unbundle: true,
  },
  test: {
    fsModuleCache: true,
    coverage: { all: false, provider: 'v8' },
    include: ['src/**/*.test.ts'],
  },
});
