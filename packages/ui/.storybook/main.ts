import { defineMain } from '@storybook/react-vite/node';

const SERVER_ONLY = '\0server-only';

export default defineMain({
  stories: ['../src/**/*.stories.tsx'],
  addons: [
    '@storybook/addon-a11y',
    '@storybook/addon-vitest',
    '@storybook/addon-docs',
    'storybook-addon-mock-date',
    'storybook-addon-determinism',
  ],
  framework: {
    name: '@storybook/react-vite',
    options: {},
  },
  staticDirs: ['./public'],
  // CodeBlock はサーバーで描く部品で、server-only を import してブラウザに
  // 届かないようにしている。Storybook だけはそれをブラウザで描いて確かめる
  viteFinal: (viteConfig) => ({
    ...viteConfig,
    plugins: [
      ...(viteConfig.plugins ?? []),
      {
        name: 'server-only-in-storybook',
        enforce: 'pre',
        resolveId: (id) => (id === 'server-only' ? SERVER_ONLY : undefined),
        load: (id) => (id === SERVER_ONLY ? 'export {};' : undefined),
      },
    ],
  }),
});
