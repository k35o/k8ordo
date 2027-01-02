import { globSync, readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

import { storybookTest } from '@storybook/addon-vitest/vitest-plugin';
import react from '@vitejs/plugin-react';
import { playwright } from '@vitest/browser-playwright';
import { vrt } from 'storybook-addon-vrt/vitest-plugin';
import { defineConfig } from 'vite-plus';
import type { Plugin } from 'vite-plus';
import type { BrowserCommand } from 'vitest/node';

import { cssTarget, lightningcssTargets } from './src/styles/css-target';

// CI はエンジンごとにジョブを分けて並べるので、TEST_BROWSER で 1 つに絞れる
const browsers = (['chromium', 'firefox', 'webkit'] as const).filter(
  (browser) =>
    process.env.TEST_BROWSER === undefined ||
    process.env.TEST_BROWSER === browser,
);

// storybookTest の tags はストーリーを選ぶだけで、ファイルは選ばない（test.include
// は plugin が上書きする）。含めるタグで絞ったプロジェクトも全ストーリーの
// ファイルを 1 つずつ iframe に読み込み、0 件で飛ばしていた。WebKit はその
// iframe をページが閉じるまで手放さないので、タグを書いていないファイルは外す。
const filesWithoutTags = (tags: string[]) =>
  globSync('src/**/*.stories.tsx', { cwd: import.meta.dirname }).filter(
    (file) => {
      const source = readFileSync(new URL(file, import.meta.url), 'utf8');
      return tags.every((tag) => !source.includes(`'${tag}'`));
    },
  );

const storiesProject = ({
  label,
  color,
  tags,
  context,
  initialGlobals,
  engines = browsers,
  withVrt = false,
}: {
  label: string;
  color: 'magenta' | 'red' | 'yellow' | 'cyan';
  tags: { include?: string[]; exclude?: string[] };
  context?: { forcedColors?: 'active'; contrast?: 'more' };
  initialGlobals?: Record<string, unknown>;
  engines?: typeof browsers;
  withVrt?: boolean;
}) => ({
  extends: true,
  plugins: [
    storybookTest({
      storybookScript: 'pnpm storybook --ci',
      configDir: fileURLToPath(new URL('./.storybook', import.meta.url)),
      tags,
      initialGlobals,
    }),
    ...(withVrt ? [vrt()] : []),
  ],
  publicDir: fileURLToPath(new URL('./.storybook/public', import.meta.url)),
  test: {
    name: { label, color },
    // ストーリーは描いたものを自分で片付けるので、ファイルごとにページを作り直さない
    isolate: false,
    ...(tags.include && { exclude: filesWithoutTags(tags.include) }),
    browser: {
      enabled: true,
      provider: playwright({
        contextOptions: { reducedMotion: 'reduce', ...context },
      }),
      headless: true,
      screenshotFailures: false,
      instances: engines.map((browser) => ({ browser })),
    },
  },
});

const emulateMedia: BrowserCommand<[options: { media: 'print' | null }]> = (
  { page },
  options,
) => page.emulateMedia(options);

// 印刷の媒体は contextOptions で敷けないので、試験の中から emulateMedia で
// 切り替える。contrast も同じコマンドで変えられるが、Firefox は contrast だけを
// 変えても計算済みのスタイルを作り直さない（matchMedia だけが切り替わる）。
// contrast は contextOptions で敷き、設定ごとにプロジェクトを分ける
const printProject = ({
  label,
  color,
  context,
}: {
  label: string;
  color: 'white' | 'cyan';
  context?: { contrast: 'more' };
}) => ({
  extends: true,
  test: {
    name: { label, color },
    include: ['src/styles/print.test.tsx'],
    browser: {
      enabled: true,
      instances: browsers.map((browser) => ({ browser })),
      provider: playwright({
        contextOptions: { reducedMotion: 'reduce', ...context },
      }),
      headless: true,
      screenshotFailures: false,
      commands: { emulateMedia },
    },
  },
});

// tokens.css だけを読んだページが OS の配色に従うかは、OS の設定ごとにしか
// 確かめられないので、contextOptions で敷いてプロジェクトを分ける。印刷は
// 媒体を contextOptions で敷けないので、試験の中から emulateMedia で切り替える
const tokensCssProject = (colorScheme: 'light' | 'dark') => ({
  extends: true,
  test: {
    name: { label: `tokens-css-${colorScheme}`, color: 'white' as const },
    include: ['src/styles/tokens-css.test.tsx'],
    browser: {
      enabled: true,
      instances: browsers.map((browser) => ({ browser })),
      provider: playwright({
        contextOptions: { reducedMotion: 'reduce', colorScheme },
      }),
      headless: true,
      screenshotFailures: false,
      commands: { emulateMedia },
    },
  },
});

// 部品の CSS を components レイヤーに入れる。ファイルごとに手で書くと、忘れた
// 部品だけが Tailwind のユーティリティにも利用者の CSS にも勝つ。レイヤーの順も
// 部品ごとに書くのは、styles.css より先に読まれても順が変わらないようにするため。
// 行がずれないよう、元の CSS の 1 行目の前に改行なしで足す
const componentsLayer: Plugin = {
  name: 'k8ordo-ui:components-layer',
  transform: {
    // CSS Modules に変換するプラグイン（Vite と tsdown の組み込み）より先に読む
    order: 'pre',
    filter: { id: /\.module\.css(?:\?|$)/u },
    handler: (code) => ({
      code: `@layer properties, theme, base, components, utilities; @layer components {${code}}`,
      map: null,
    }),
  },
};

export default defineConfig({
  plugins: [react(), componentsLayer],
  // 部品の CSS Modules は @scope (&) で書く。Vite 既定の postcss-modules は
  // @scope の前置きの & で落ちるので、pack（tsdown）と同じ Lightning CSS で組む
  css: {
    transformer: 'lightningcss',
    lightningcss: { targets: lightningcssTargets },
  },
  build: { cssTarget },
  pack: {
    entry: [
      // styles.css。@import をたどって 1 枚にまとめる
      'src/styles/index.css',
      // tokens.css。index.css にもまとまるが、変数だけを読むページのために
      // 単独でも出す
      'src/styles/tokens.css',
      'src/**/*.{ts,tsx}',
      '!src/**/*.stories.tsx',
      '!src/**/*.test.{ts,tsx}',
      '!src/test-locales.d.ts',
    ],
    format: 'esm',
    // 型の宣言は entry ではなく tsconfig のプログラム全体から出す。配らない
    // ストーリーとテストを外した tsconfig を渡し、その型を宣言に書かない
    dts: { tsconfig: 'tsconfig.build.json', tsgo: { runExternalCode: true } },
    outDir: 'dist',
    unbundle: true,
    // インソーステスト（`if (import.meta.vitest)`）を dist から落とす。バンドラは
    // define なしに `import.meta.vitest` を畳めないため、テスト本体が利用者の
    // バンドルに残ってしまう。
    define: { 'import.meta.vitest': 'undefined' },
    // tailwind.css は Tailwind の構文で書いた入口なので、組まずに利用者の
    // Tailwind に渡す。中の `@import './index.css'` は隣の styles.css を指す
    copy: [{ from: 'src/styles/tailwind.css', to: 'dist/styles' }],
    plugins: [componentsLayer],
    css: {
      target: cssTarget,
      // 各部品の .module.mjs が自分の CSS を import する。利用者は部品を
      // import するだけで、使う部品の CSS だけを読み込む
      inject: true,
      // クラス名のハッシュをこのディレクトリからの相対パスで作る。無いと
      // 絶対パスで作られ、ビルドする場所ごとにクラス名が変わる
      lightningcss: { projectRoot: import.meta.dirname },
    },
    deps: { alwaysBundle: ['@k8ordo/contracts'] },
  },
  test: {
    // vitest はブラウザのプロジェクトごとに（コア数 - 1）枚のページを開く。
    // 自分だけが走っている前提の数なので、6 つが同時に走る 4 コアの CI では
    // WebKit のページが 18 枚並び、描画の更新が 1 秒以上止まって waitFor が
    // 切れていた。WebKit だけはプロジェクトごとに 1 枚にする。
    ...(process.env.TEST_BROWSER === 'webkit' && { maxWorkers: 1 }),
    projects: [
      storiesProject({
        label: 'components',
        color: 'magenta',
        tags: { exclude: ['forced-colors', 'contrast-more'] },
        withVrt: true,
      }),
      // Storybook が Vitest を起動するとき（VITEST_STORYBOOK）は、ストーリーの
      // プロジェクトに config dir から名前を付け直して 1 つを選ぶ。同じ config dir の
      // プロジェクトが並ぶと名前が重なって起動しないので、components だけを作る
      ...(process.env.VITEST_STORYBOOK === 'true'
        ? []
        : [
            // axe の color-contrast はそのとき描かれている配色しか見ないので、
            // ダークでも全ストーリーを走らせる。コントラストは解決した色から計算し、
            // その色はどのエンジンでも同じなので、Chromium だけで走らせる。
            // light-dark() の解決は tokens-css-* が全エンジンで確かめる。エンジンの
            // 無いプロジェクトは作れないので、ほかに絞ったときは外す
            ...(browsers.includes('chromium')
              ? [
                  storiesProject({
                    label: 'components-dark',
                    color: 'red',
                    tags: { exclude: ['forced-colors', 'contrast-more'] },
                    initialGlobals: { theme: 'dark' },
                    engines: ['chromium'],
                  }),
                ]
              : []),
            // OS の配色設定はストーリーごとには切り替えられないので、設定ごとに
            // プロジェクトを分け、その設定で確かめるストーリーだけを走らせる
            storiesProject({
              label: 'components-forced-colors',
              color: 'yellow',
              tags: { include: ['forced-colors'] },
              context: { forcedColors: 'active' },
            }),
            // Windows のコントラストテーマは強制カラーと prefers-contrast: more を
            // 両方効かせ、片方ずつのときと規則の勝ち負けが変わる
            storiesProject({
              label: 'components-forced-colors-contrast-more',
              color: 'yellow',
              tags: { include: ['forced-colors'] },
              context: { forcedColors: 'active', contrast: 'more' },
            }),
            storiesProject({
              label: 'components-contrast-more',
              color: 'cyan',
              tags: { include: ['contrast-more'] },
              context: { contrast: 'more' },
            }),
          ]),
      // ストーリーの play からは絵を撮れないので、撮って比べる試験は
      // ストーリーの外に置き、同じ強制カラーで走らせる
      {
        extends: true,
        test: {
          name: { label: 'forced-colors', color: 'yellow' },
          include: ['src/styles/forced-colors.test.tsx'],
          browser: {
            enabled: true,
            instances: browsers.map((browser) => ({ browser })),
            provider: playwright({
              contextOptions: {
                reducedMotion: 'reduce',
                forcedColors: 'active',
              },
            }),
            headless: true,
            screenshotFailures: false,
          },
        },
      },
      printProject({ label: 'print', color: 'white' }),
      printProject({
        label: 'print-contrast-more',
        color: 'cyan',
        context: { contrast: 'more' },
      }),
      tokensCssProject('light'),
      tokensCssProject('dark'),
      {
        extends: true,
        test: {
          name: { label: 'hooks', color: 'green' },
          include: [
            'src/hooks/**/*.test.{ts,tsx}',
            // ブラウザで動く内部 hook のテスト（src/internal の .tsx テストのみ）
            'src/internal/**/*.test.tsx',
          ],
          browser: {
            enabled: true,
            instances: browsers.map((browser) => ({ browser })),
            provider: playwright({
              contextOptions: { reducedMotion: 'reduce' },
            }),
            headless: true,
            screenshotFailures: false,
          },
        },
      },
      {
        extends: true,
        test: {
          name: { label: 'form', color: 'yellow' },
          include: [
            'src/components/form/**/*.test.tsx',
            'src/components/_internal/**/*.test.tsx',
            'src/components/buttons/**/*.test.tsx',
            'src/components/overlays/**/*.test.tsx',
          ],
          exclude: ['src/components/**/*.no-js.test.tsx'],
          // ストーリーの play では確かめられないものだけを、Playwright の本物の
          // 入力で操作する。Firefox はファイルごとのページを並べると、押された
          // ページが前に出るたびにほかのページのフォーカスを奪い、欄に blur が
          // 届く。1 ページずつ流せば奪い合いが起きない
          fileParallelism: false,
          browser: {
            enabled: true,
            instances: browsers.map((browser) => ({ browser })),
            provider: playwright({
              contextOptions: { reducedMotion: 'reduce' },
            }),
            headless: true,
            screenshotFailures: false,
          },
        },
      },
      // ストーリーは描いたあと必ず hydrate するので、スクリプトが動く前の
      // ページはストーリーの外で確かめる
      {
        extends: true,
        test: {
          name: { label: 'no-js', color: 'blue' },
          include: ['src/components/**/*.no-js.test.tsx'],
          browser: {
            enabled: true,
            instances: browsers.map((browser) => ({ browser })),
            provider: playwright({
              contextOptions: { reducedMotion: 'reduce' },
            }),
            headless: true,
            screenshotFailures: false,
          },
        },
      },
      {
        extends: true,
        test: {
          name: { label: 'catalog', color: 'green' },
          include: ['src/catalog/**/*.browser.test.tsx'],
          browser: {
            enabled: true,
            instances: browsers.map((browser) => ({ browser })),
            provider: playwright({
              contextOptions: { reducedMotion: 'reduce', locale: 'en-US' },
            }),
            headless: true,
            screenshotFailures: false,
          },
        },
      },
      {
        extends: true,
        test: {
          name: { label: 'helpers', color: 'blue' },
          exclude: [
            'src/catalog/**/*.browser.test.tsx',
            'src/components/**/*.no-js.test.tsx',
          ],
          include: [
            'src/helpers/**/*.test.{ts,tsx}',
            'src/internal/**/*.test.ts',
            'src/components/**/*.test.ts',
            'src/components/*.test.tsx',
            'src/catalog/**/*.test.{ts,tsx}',
            'src/i18n/**/*.test.ts',
            'src/styles/**/*.test.ts',
            'scripts/**/*.test.ts',
          ],
          includeSource: [
            'src/helpers/**/*.{ts,tsx}',
            'src/internal/**/*.{ts,tsx}',
            'src/components/**/*.ts',
          ],
        },
      },
    ],
  },
});
