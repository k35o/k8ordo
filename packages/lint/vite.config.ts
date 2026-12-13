import { defineConfig } from 'vite-plus';

export default defineConfig({
  pack: {
    entry: ['src/index.ts'],
    format: 'esm',
    dts: true,
    outDir: 'dist',
  },
  test: {
    fsModuleCache: true,
    coverage: { all: false, provider: 'v8' },
    include: ['src/**/*.test.ts'],
  },
});
