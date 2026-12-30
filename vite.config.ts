import { fileURLToPath } from 'node:url';

import { fmt, react, tailwind, test } from '@k8o/oxc-config';
import { baseline, i18n, router } from '@k8ordo/lint';
import { defineConfig } from 'vite-plus';

// oxlint-tailwindcss v1 resolves `entryPoint` relative to oxlint's working
// directory (the root for the root's `check`, a package's own directory for
// that package's), so absolute paths resolved from this config keep it portable
// across packages and machines.
const cssEntry = (path: string) =>
  fileURLToPath(new URL(path, import.meta.url));

export default defineConfig({
  fmt: {
    ...fmt,
    ignorePatterns: [
      'CHANGELOG.md',
      '.claude/**',
      // ledger.yaml 等は pnpm リリース管理が生成・所有するファイルなので整形規則を当てない
      '.changeset/**',
    ],
  },
  lint: {
    extends: [react, i18n, baseline],
    ignorePatterns: [
      '.claude/**',
      // fixture がコミットしている node_modules はインストールされた依存の代わりで、
      // それが import する @k8ordo/framework へのリンクはテストが張るまで無い
      '**/node_modules/**',
    ],
    options: {
      reportUnusedDisableDirectives: 'error',
      // 生成される .k8ordo/ と .next/types/ は lint しないので、tsconfig ごとに
      // 調べる typecheck も残す
      typeCheck: true,
    },
    rules: {
      // checkbox-card の <fieldset role="group"> と、calendar の
      // <td role="gridcell"> 2 か所の、明示した role を許す。
      'jsx-a11y/no-redundant-roles': 'off',
      // `server-only` は値を持たない印で、副作用 import で
      // あることそのものが意味 (RSC の実行境界を宣言する)。
      // `virtual:k8ordo/locales` も、アプリの locale の集合を評価させて登録
      // させるためだけに読む。フレームワークの外のアプリ（examples/nextjs）は
      // 同じことを自分の `i18n.ts` を読んで行う。
      'import/no-unassigned-import': [
        'error',
        {
          allow: [
            'server-only',
            '**/*.css',
            'virtual:k8ordo/locales',
            '**/i18n',
          ],
        },
      ],
    },
    settings: {
      react: { version: '19.3.0' },
      // oxlint-tailwindcss v1 は明示的な Tailwind エントリポイントが必須。
      // Tailwind で書くのは examples だけで、どちらも tailwindcss の後に
      // @k8ordo/ui の tailwind.css（橋）を読む自分の CSS を入口にする。
      tailwindcss: {
        entryPoint: [
          {
            files: '**/examples/nextjs/**',
            use: cssEntry('./examples/nextjs/src/app/globals.css'),
          },
          {
            files: '**',
            use: cssEntry('./examples/ui-integrations/src/styles.css'),
          },
        ],
      },
    },
    overrides: [
      {
        files: [
          'apps/docs/**',
          'examples/static-basic/**',
          'examples/server-basic/**',
        ],
        ...router,
      },
      {
        files: ['examples/nextjs/**', 'examples/ui-integrations/**'],
        ...tailwind,
      },
      {
        files: ['**/*.test.ts', '**/*.test.tsx'],
        plugins: [...(test.plugins ?? [])],
        rules: {
          ...test.rules,
          // テストはデスクトップの 3 エンジンで流すだけで、利用者のブラウザには届かない
          'k8ordo/no-limited-availability': 'off',
        },
      },
      {
        // Storybook stories と config は test 同等の relax + Storybook パターン特有の緩和
        files: ['**/*.stories.{ts,tsx}', '**/.storybook/**/*.{ts,tsx}'],
        rules: {
          'typescript/no-floating-promises': 'off',
          'typescript/no-unsafe-assignment': 'off',
        },
      },
    ],
  },
  staged: {
    '*': 'vp check --fix',
  },
});
