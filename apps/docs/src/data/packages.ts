import { text } from '@k8ordo/i18n';

import type { ReferenceTopicPath, SitePath } from '../links';

const getStarted = () => text({ ja: 'クイックスタート', en: 'Quick start' });

/** The reference group's heading, in the sidebar and on a reference page. */
export const referenceLabel = () =>
  text({ ja: 'リファレンス', en: 'Reference' });

export type PackageSection = { path: SitePath; label: () => string };

/** A heading in the package's sidebar, with its pages in reading order. */
export type PackageGroup = {
  label: () => string;
  sections: [PackageSection, ...PackageSection[]];
};

export type PackageEntry = {
  /** The published name, e.g. `@k8ordo/router`. */
  name: string;
  /** The short name the header shows. */
  label: string;
  path: SitePath;
  /** What the home page says about it. */
  description: () => string;
  /** In reading order: the sidebar and the pager both follow it. */
  groups: [PackageGroup, ...PackageGroup[]];
  /** Where the site draws the package's shipped `docs/`: its guide, then each topic. */
  reference?: { path: SitePath; topic: ReferenceTopicPath };
};

const gettingStarted = () =>
  text({
    ja: 'はじめに',
    en: 'Getting started',
  });

const learn = () => text({ ja: 'ガイド', en: 'Guides' });

const testing = () => text({ ja: 'テストの書き方', en: 'Testing' });

/**
 * The site's first level. Every place that lists packages or a package's
 * sections reads this, so adding a page is one line here and nothing else.
 */
export const PACKAGES: PackageEntry[] = [
  {
    name: '@k8ordo/ui',
    label: 'UI',
    path: '/:locale/ui',
    description: () =>
      text({
        ja: '見た目まで作り込んだ、縦書きとアクセシビリティにも気を配ったコンポーネントです。',
        en: 'Components crafted down to their look, with care for vertical writing and accessibility.',
      }),
    groups: [
      {
        label: gettingStarted,
        sections: [{ path: '/:locale/ui/get-started', label: getStarted }],
      },
      {
        label: learn,
        sections: [
          {
            path: '/:locale/ui/styling',
            label: () => text({ ja: 'デザイントークン', en: 'Design tokens' }),
          },
          {
            path: '/:locale/ui/dark-mode',
            label: () =>
              text({
                ja: 'ダークモードと高コントラスト',
                en: 'Dark mode and high contrast',
              }),
          },
          {
            path: '/:locale/ui/forms',
            label: () =>
              text({ ja: 'フォームのフィールド', en: 'Form fields' }),
          },
          {
            path: '/:locale/ui/i18n',
            label: () =>
              text({
                ja: '多言語対応と文言の変更',
                en: 'Localization and wording',
              }),
          },
        ],
      },
      {
        label: () =>
          text({
            ja: 'カタログ',
            en: 'Catalog',
          }),
        sections: [
          {
            path: '/:locale/ui/components',
            label: () => text({ ja: 'コンポーネント', en: 'Components' }),
          },
          { path: '/:locale/ui/ai', label: () => 'AI' },
        ],
      },
    ],
    reference: {
      path: '/:locale/ui/reference',
      topic: '/:locale/ui/reference/:topic',
    },
  },
  {
    name: '@k8ordo/form',
    label: 'Form',
    path: '/:locale/form',
    description: () =>
      text({
        ja: '必須や文字数のような入力のルールを1か所に書き、ブラウザとサーバーの両方で確かめるフォームを作れます。',
        en: 'Write input rules such as required and length in one place, and build forms that check them in both the browser and the server.',
      }),
    groups: [
      {
        label: gettingStarted,
        sections: [{ path: '/:locale/form/get-started', label: getStarted }],
      },
      {
        label: learn,
        sections: [
          {
            path: '/:locale/form/errors',
            label: () =>
              text({ ja: 'エラーと成功の表示', en: 'Errors and success' }),
          },
          {
            path: '/:locale/form/i18n',
            label: () =>
              text({
                ja: '多言語対応と文言の変更',
                en: 'Localization and wording',
              }),
          },
          {
            path: '/:locale/form/lists',
            label: () =>
              text({ ja: '入れ子とリスト', en: 'Nested fields and lists' }),
          },
          {
            path: '/:locale/form/checks',
            label: () =>
              text({
                ja: 'ルールとサーバーへの確認',
                en: 'Rules and server checks',
              }),
          },
          {
            path: '/:locale/form/values',
            label: () => text({ ja: 'フォームの初期値', en: 'Initial values' }),
          },
        ],
      },
    ],
    reference: {
      path: '/:locale/form/reference',
      topic: '/:locale/form/reference/:topic',
    },
  },
  {
    name: '@k8ordo/state',
    label: 'State',
    path: '/:locale/state',
    description: () =>
      text({
        ja: 'URLのクエリやlocalStorage、Cookieにある値を、`useState`と同じように読み書きできます。',
        en: 'Read and write values in the URL query, localStorage or a cookie, the same way as `useState`.',
      }),
    groups: [
      {
        label: gettingStarted,
        sections: [{ path: '/:locale/state/get-started', label: getStarted }],
      },
      {
        label: learn,
        sections: [
          {
            path: '/:locale/state/kinds',
            label: () => text({ ja: 'stateの種類', en: 'Kinds of state' }),
          },
          {
            path: '/:locale/state/page',
            label: () => text({ ja: 'URLと履歴', en: 'URL and history' }),
          },
          {
            path: '/:locale/state/storage',
            label: () =>
              text({ ja: 'ストレージとCookie', en: 'Storage and cookies' }),
          },
          {
            path: '/:locale/state/server',
            label: () =>
              text({ ja: 'サーバーレンダリング', en: 'Server rendering' }),
          },
          {
            path: '/:locale/state/testing',
            label: testing,
          },
        ],
      },
    ],
    reference: {
      path: '/:locale/state/reference',
      topic: '/:locale/state/reference/:topic',
    },
  },
  {
    name: '@k8ordo/router',
    label: 'Router',
    path: '/:locale/router',
    description: () =>
      text({
        ja: 'Navigation APIで動くReactのルーターです。ページの切り替えは、ふつうの`<a>`タグで書きます。リンク先のパスには、URLとページの対応表から型が付きます。',
        en: 'A React router that runs on the Navigation API. Pages change through a plain `<a>`, and the table of URLs and pages types every link.',
      }),
    groups: [
      {
        label: gettingStarted,
        sections: [{ path: '/:locale/router/get-started', label: getStarted }],
      },
      {
        label: learn,
        sections: [
          {
            path: '/:locale/router/routes',
            label: () =>
              text({
                ja: 'URLとページの対応表',
                en: 'The route table',
              }),
          },
          {
            path: '/:locale/router/links',
            label: () =>
              text({
                ja: 'リンクと現在地',
                en: 'Links and location',
              }),
          },
          {
            path: '/:locale/router/navigation',
            label: () =>
              text({
                ja: 'ページの切り替え',
                en: 'Page changes',
              }),
          },
          {
            path: '/:locale/router/boundaries',
            label: () =>
              text({
                ja: '読み込み中とエラーの表示',
                en: 'Loading and error states',
              }),
          },
          {
            path: '/:locale/router/leaving',
            label: () =>
              text({
                ja: 'ページを離れる前の確認',
                en: 'Asking before leaving',
              }),
          },
          {
            path: '/:locale/router/page-views',
            label: () =>
              text({ ja: 'ページビューの計測', en: 'Page view tracking' }),
          },
          {
            path: '/:locale/router/testing',
            label: testing,
          },
        ],
      },
    ],
    reference: {
      path: '/:locale/router/reference',
      topic: '/:locale/router/reference/:topic',
    },
  },
  {
    name: '@k8ordo/framework',
    label: 'Framework',
    path: '/:locale/framework',
    description: () =>
      text({
        ja: 'Viteで動くReact Server Componentsのフレームワークです。同じ書き方のまま、サーバーなしかサーバーありかを選べます。',
        en: 'A React Server Components framework on Vite. The same code runs with or without a server.',
      }),
    groups: [
      {
        label: gettingStarted,
        sections: [
          { path: '/:locale/framework/get-started', label: getStarted },
        ],
      },
      {
        label: learn,
        sections: [
          {
            path: '/:locale/framework/pages',
            label: () => text({ ja: 'ルーティング', en: 'Routing' }),
          },
          {
            path: '/:locale/framework/static',
            label: () => text({ ja: '静的なサイト', en: 'A static site' }),
          },
          {
            path: '/:locale/framework/server',
            label: () =>
              text({ ja: 'サーバーで動くサイト', en: 'A site on a server' }),
          },
          {
            path: '/:locale/framework/env',
            label: () => text({ ja: '環境変数', en: 'Environment' }),
          },
          {
            path: '/:locale/framework/fonts',
            label: () => text({ ja: 'フォント', en: 'Fonts' }),
          },
          {
            path: '/:locale/framework/images',
            label: () => text({ ja: '画像', en: 'Images' }),
          },
          {
            path: '/:locale/framework/service-worker',
            label: () => text({ ja: 'Service Worker', en: 'Service worker' }),
          },
          {
            path: '/:locale/framework/csp',
            label: () => text({ ja: 'CSP', en: 'CSP' }),
          },
          {
            path: '/:locale/framework/deploy',
            label: () => text({ ja: 'デプロイ', en: 'Deploying' }),
          },
        ],
      },
    ],
    reference: {
      path: '/:locale/framework/reference',
      topic: '/:locale/framework/reference/:topic',
    },
  },
  {
    name: '@k8ordo/i18n',
    label: 'i18n',
    path: '/:locale/i18n',
    description: () =>
      text({
        ja: '`/ja`や`/en`のようなURLのロケールで、文言と、日付や数の書き方を切り替えます。',
        en: 'Switches text, dates and numbers to the language in the URL, such as `/ja` or `/en`.',
      }),
    groups: [
      {
        label: gettingStarted,
        sections: [{ path: '/:locale/i18n/get-started', label: getStarted }],
      },
      {
        label: learn,
        sections: [
          {
            path: '/:locale/i18n/text',
            label: () => text({ ja: '文言の書き方', en: 'Writing text' }),
          },
          {
            path: '/:locale/i18n/formatting',
            label: () =>
              text({ ja: '日付と数の書式', en: 'Dates and numbers' }),
          },
          {
            path: '/:locale/i18n/urls',
            label: () =>
              text({
                ja: 'URLのロケール',
                en: 'The locale in the URL',
              }),
          },
          {
            path: '/:locale/i18n/negotiation',
            label: () =>
              text({
                ja: '言語の判定とリダイレクト',
                en: 'Language detection',
              }),
          },
          {
            path: '/:locale/i18n/nextjs',
            label: () => text({ ja: 'Next.js', en: 'Next.js' }),
          },
          {
            path: '/:locale/i18n/testing',
            label: testing,
          },
        ],
      },
    ],
    reference: {
      path: '/:locale/i18n/reference',
      topic: '/:locale/i18n/reference/:topic',
    },
  },
  {
    name: '@k8ordo/color-scheme',
    label: 'Color scheme',
    path: '/:locale/color-scheme',
    description: () =>
      text({
        ja: 'ユーザーが選んだ配色を保存し、ページを開いた瞬間からその配色で表示します。',
        en: 'Keeps the color scheme a visitor chose, and shows it from the first paint.',
      }),
    groups: [
      {
        label: gettingStarted,
        sections: [
          {
            path: '/:locale/color-scheme/get-started',
            label: getStarted,
          },
        ],
      },
      {
        label: learn,
        sections: [
          {
            path: '/:locale/color-scheme/switcher',
            label: () => text({ ja: '切り替えのUI', en: 'Switchers' }),
          },
          {
            path: '/:locale/color-scheme/styling',
            label: () =>
              text({ ja: 'ダークモードのスタイル', en: 'Dark mode styles' }),
          },
          {
            path: '/:locale/color-scheme/first-paint',
            label: () => text({ ja: 'ちらつきの防止', en: 'Flash prevention' }),
          },
          {
            path: '/:locale/color-scheme/theme-color',
            label: () =>
              text({
                ja: 'ブラウザのUIの色',
                en: 'The browser’s UI color',
              }),
          },
          {
            path: '/:locale/color-scheme/testing',
            label: testing,
          },
        ],
      },
    ],
    reference: {
      path: '/:locale/color-scheme/reference',
      topic: '/:locale/color-scheme/reference/:topic',
    },
  },
  {
    name: '@k8ordo/effects',
    label: 'Effects',
    path: '/:locale/effects',
    description: () =>
      text({
        ja: '`useEffect`を書かずに、ウィンドウのイベントやタイマー、データの読み込みを扱います。',
        en: 'Window events, timers and data loading, without writing `useEffect`.',
      }),
    groups: [
      {
        label: gettingStarted,
        sections: [{ path: '/:locale/effects/get-started', label: getStarted }],
      },
      {
        label: learn,
        sections: [
          {
            path: '/:locale/effects/browser-state',
            label: () => text({ ja: 'ブラウザの状態', en: 'Browser state' }),
          },
          {
            path: '/:locale/effects/events',
            label: () =>
              text({
                ja: 'イベントとタブ間のメッセージ',
                en: 'Events and cross-tab messages',
              }),
          },
          {
            path: '/:locale/effects/time',
            label: () => text({ ja: 'タイマー', en: 'Timers' }),
          },
          {
            path: '/:locale/effects/polling',
            label: () => text({ ja: 'ポーリング', en: 'Polling' }),
          },
          {
            path: '/:locale/effects/resources',
            label: () => text({ ja: 'データの読み込み', en: 'Loading data' }),
          },
          {
            path: '/:locale/effects/testing',
            label: testing,
          },
        ],
      },
    ],
    reference: {
      path: '/:locale/effects/reference',
      topic: '/:locale/effects/reference/:topic',
    },
  },
  {
    name: '@k8ordo/field',
    label: 'Field',
    path: '/:locale/field',
    description: () =>
      text({
        ja: 'stateやフォームに渡す値の種類と制約を、1つの宣言で書きます。',
        en: "Declare a value's kind and constraints once, for state and forms alike.",
      }),
    groups: [
      {
        label: gettingStarted,
        sections: [{ path: '/:locale/field/get-started', label: getStarted }],
      },
      {
        label: learn,
        sections: [
          {
            path: '/:locale/field/values',
            label: () =>
              text({ ja: '宣言の書き方', en: 'Writing declarations' }),
          },
          {
            path: '/:locale/field/messages',
            label: () => text({ ja: 'エラーの文言', en: 'Error messages' }),
          },
          {
            path: '/:locale/field/sharing',
            label: () => text({ ja: '宣言の共有', en: 'Sharing declarations' }),
          },
          {
            path: '/:locale/field/reading',
            label: () =>
              text({
                ja: '宣言だけでの読み書き',
                en: 'Declarations on their own',
              }),
          },
        ],
      },
    ],
    reference: {
      path: '/:locale/field/reference',
      topic: '/:locale/field/reference/:topic',
    },
  },
  {
    name: '@k8ordo/lint',
    label: 'Lint',
    path: '/:locale/lint',
    description: () =>
      text({
        ja: '型では見つけられない書き方を、oxlintのルールで見つけます。',
        en: 'Oxlint rules for what no type can catch in an application.',
      }),
    groups: [
      {
        label: gettingStarted,
        sections: [{ path: '/:locale/lint/get-started', label: getStarted }],
      },
      {
        label: learn,
        sections: [
          {
            path: '/:locale/lint/links',
            label: () =>
              text({ ja: 'リンクとリダイレクト', en: 'Links and redirects' }),
          },
          {
            path: '/:locale/lint/outside-table',
            label: () =>
              text({
                ja: '対応表に無いパス',
                en: 'Paths outside the table',
              }),
          },
          {
            path: '/:locale/lint/text',
            label: () =>
              text({
                ja: 'モジュールのトップレベルの文言',
                en: 'Text at module scope',
              }),
          },
          {
            path: '/:locale/lint/baseline',
            label: () =>
              text({
                ja: 'Baselineの外の機能',
                en: 'Features outside Baseline',
              }),
          },
        ],
      },
    ],
    reference: {
      path: '/:locale/lint/reference',
      topic: '/:locale/lint/reference/:topic',
    },
  },
  {
    name: '@k8ordo/css-modules',
    label: 'CSS Modules',
    path: '/:locale/css-modules',
    description: () =>
      text({
        ja: 'CSS Modulesのクラス名に型を付け、使っていないクラスやトークンに無い値を見つけます。',
        en: 'Types for the classes of CSS Modules, and a check for unused classes and values outside the tokens.',
      }),
    groups: [
      {
        label: gettingStarted,
        sections: [
          { path: '/:locale/css-modules/get-started', label: getStarted },
        ],
      },
      {
        label: learn,
        sections: [
          {
            path: '/:locale/css-modules/tokens',
            label: () => text({ ja: 'デザイントークン', en: 'Design tokens' }),
          },
          {
            path: '/:locale/css-modules/usage',
            label: () =>
              text({ ja: '使っていないクラス', en: 'Unused classes' }),
          },
          {
            path: '/:locale/css-modules/outside',
            label: () =>
              text({
                ja: '外に当たるスタイル',
                en: 'Styles that reach outside',
              }),
          },
          {
            path: '/:locale/css-modules/baseline',
            label: () =>
              text({ ja: 'Baselineの外のCSS', en: 'CSS outside Baseline' }),
          },
          {
            path: '/:locale/css-modules/disable',
            label: () =>
              text({ ja: 'ルールを無効にする', en: 'Disabling a rule' }),
          },
          {
            path: '/:locale/css-modules/tools',
            label: () =>
              text({ ja: 'ほかのツールとCI', en: 'Other tools and CI' }),
          },
        ],
      },
    ],
    reference: {
      path: '/:locale/css-modules/reference',
      topic: '/:locale/css-modules/reference/:topic',
    },
  },
];

/** A package's pages in reading order, across its groups. */
export const sectionsOf = (pkg: PackageEntry): PackageSection[] =>
  pkg.groups.flatMap((group) => group.sections);

/**
 * Where a section page sits: its package, its group, itself, and its
 * neighbours in reading order. The first section's previous page is the
 * package's landing.
 */
export const locateSection = (
  path: SitePath,
): {
  pkg: PackageEntry;
  group: PackageGroup;
  section: PackageSection;
  previous: PackageSection;
  next: PackageSection | undefined;
} => {
  for (const pkg of PACKAGES) {
    const sections = sectionsOf(pkg);
    const index = sections.findIndex((section) => section.path === path);
    // at(-1) は末尾を返すので、見つからない場合と先頭の前は index で弾く
    const section = index === -1 ? undefined : sections.at(index);
    if (section === undefined) continue;
    const group = pkg.groups.find((entry) => entry.sections.includes(section));
    if (group === undefined) continue;
    return {
      pkg,
      group,
      section,
      previous:
        (index === 0 ? undefined : sections.at(index - 1)) ??
        ({ path: pkg.path, label: () => pkg.name } satisfies PackageSection),
      next: sections.at(index + 1),
    };
  }
  throw new Error(`${path} is not a section of any package in PACKAGES`);
};

/** The name `PACKAGES` gives a guide page, as its links and headings show it. */
export const labelOf = (path: SitePath): string =>
  locateSection(path).section.label();
