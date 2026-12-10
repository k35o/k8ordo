import { defineConfig } from 'vite-plus';

export default defineConfig({
  staged: {
    '*': 'vp check --fix',
  },
  pack: {
    entry: [
      'src/index.ts',
      'src/vite.ts',
      'src/serve.ts',
      'src/vercel.ts',
      'src/generated.ts',
      'src/cli.ts',
    ],
    format: 'esm',
    dts: true,
    outDir: 'dist',
    // The engine is a private workspace package: it is bundled into this
    // file rather than published, and its runtime is copied beside it — the
    // three environments Vite is pointed at, and the request API `./server`
    // names, which is not bundled here so that an application's import of it
    // is the module the handler imports.
    deps: {
      alwaysBundle: ['@k8ordo/contracts', '@k8ordo/framework-engine'],
    },
    copy: [
      { from: '../framework-engine/dist/runtime', to: 'dist' },
      // runtime が同梱した @k8ordo/contracts を、runtime からの相対の位置に置く
      { from: '../framework-engine/dist/contracts', to: 'dist' },
    ],
  },
  test: {
    fsModuleCache: true,
    coverage: { all: false, provider: 'v8' },
    include: ['src/**/*.test.ts'],
  },
});
