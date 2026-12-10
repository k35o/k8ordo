import { defineConfig } from 'vite-plus';

export default defineConfig({
  staged: {
    '*': 'vp check --fix',
  },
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
