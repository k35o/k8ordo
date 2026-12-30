import { defineConfig } from 'better-css-modules';

export default defineConfig({
  globalCss: ['./src/styles/index.css'],
  layer: 'components',
  rules: { baseline: 'error' },
});
