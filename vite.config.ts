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

// The type-aware lint (tsrs) opens each tsconfig without --runExternalCode
// unless this is set, and rejects the tsconfigs whose contentMappers type the
// CSS Modules.
process.env.TSRS_LINT_RUN_EXTERNAL_CODE ??= '1';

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
    extends: [react, tailwind, i18n, baseline],
    ignorePatterns: [
      'CHANGELOG.md',
      '.claude/**',
      // pnpm リリース管理が生成・所有するファイル (ledger.yaml 等)
      '.changeset/**',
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
      // 非セマンティック要素への意図的な role 付与を許容する。
      // avatar/code の role="img" は子要素を持つラッパー (img タグ化は不可)、
      // progress の role="progressbar" はスタイル付き div、separator は span 設計。
      'jsx-a11y/prefer-tag-over-role': 'off',
      // type="text" の input は combobox/spinbutton の暗黙 role を持たないため、
      // combobox/number-field の明示 role は冗長ではない (ルールの誤検知)。
      'jsx-a11y/no-redundant-roles': 'off',
      // listbox/option など ARIA 複合ウィジェットでは ul/li に widget role を
      // 付与するのが正規パターン (標準 eslint-plugin-jsx-a11y も許容)。
      // oxlint は過剰に検出するため無効化。
      'jsx-a11y/no-noninteractive-element-to-interactive-role': 'off',
      // ErrorBoundary の fallbackRender などレンダープロップを許容する
      // (コンポーネント定義ではなく描画関数。実コンポーネントの入れ子定義は引き続き検出)。
      'react/no-unstable-nested-components': ['error', { allowAsProps: true }],
      // `server-only` / `client-only` は値を持たない印で、副作用 import で
      // あることそのものが意味 (RSC の実行境界を宣言する)。
      // `virtual:k8ordo/locales` も、アプリの locale の集合を評価させて登録
      // させるためだけに読む。フレームワークの外のアプリ（examples/nextjs）は
      // 同じことを自分の `i18n.ts` を読んで行う。
      'import/no-unassigned-import': [
        'error',
        {
          allow: [
            'server-only',
            'client-only',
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
        // ui と docs は CSS Modules で書き、Tailwind のクラスを持たない。残る
        // 文字列のクラス（writing-v、Markdown の task-list-item、コードの例の
        // 中のクラスなど）は Tailwind のものではないので、Tailwind の規則を当てない
        files: ['packages/ui/**', 'apps/docs/**'],
        rules: Object.fromEntries(
          Object.keys(tailwind.rules ?? {}).map((rule) => [rule, 'off']),
        ),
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
          'no-console': 'off',
          'jest/no-conditional-in-test': 'off',
          'typescript/strict-void-return': 'off',
          'typescript/no-floating-promises': 'off',
          'typescript/no-misused-promises': 'off',
          'typescript/no-non-null-assertion': 'off',
          'typescript/no-unsafe-assignment': 'off',
        },
      },
    ],
  },
  staged: {
    '*': 'vp check --fix',
  },
});
