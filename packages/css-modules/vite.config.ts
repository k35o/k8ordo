import { defineConfig } from 'vite-plus';

export default defineConfig({
  pack: {
    entry: ['src/cli.ts', 'src/mapper.ts'],
    format: 'esm',
    dts: false,
    outDir: 'dist',
  },
  test: {
    fsModuleCache: true,
    include: ['src/**/*.test.ts'],
  },
});
