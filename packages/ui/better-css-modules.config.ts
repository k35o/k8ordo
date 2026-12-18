import { defineConfig } from '@better-css-modules/core';

export default defineConfig({
  globalCss: ['./src/styles/index.css'],
  layer: 'components',
  baseline: true,
});
