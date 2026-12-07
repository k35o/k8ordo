import { text } from '@k8ordo/i18n';

import type { SitePath } from '../links';

const groupStart = () => text({ ja: 'はじめに', en: 'Getting started' });

const getStarted = () => text({ ja: 'はじめる', en: 'Get Started' });

const groupGuides = () => text({ ja: 'ガイド', en: 'Guides' });

const groupConcepts = () => text({ ja: '仕組み', en: 'Concepts' });

const groupReference = () => text({ ja: 'リファレンス', en: 'Reference' });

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
};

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
        ja: 'ボタンもダイアログもServer Componentに置けるReactのコンポーネント集です。メニューやツールチップはPopover APIで最前面に開くので、`z-index`を調整する必要はありません。',
        en: 'React components, buttons and dialogs included, that you can place in a Server Component. Menus and tooltips open in the top layer through the Popover API, with no `z-index` to tune.',
      }),
    groups: [
      {
        label: groupStart,
        sections: [{ path: '/:locale/ui/get-started', label: getStarted }],
      },
      {
        label: groupGuides,
        sections: [
          {
            path: '/:locale/ui/theming',
            label: () => text({ ja: 'テーマ', en: 'Theming' }),
          },
          {
            path: '/:locale/ui/i18n',
            label: () => text({ ja: 'コンポーネントの文言', en: 'i18n' }),
          },
          {
            path: '/:locale/ui/form',
            label: () => text({ ja: 'フォーム', en: 'Forms' }),
          },
        ],
      },
      {
        label: () => text({ ja: 'カタログ', en: 'Catalog' }),
        sections: [
          {
            path: '/:locale/ui/components',
            label: () => text({ ja: 'コンポーネント', en: 'Components' }),
          },
          {
            path: '/:locale/ui/ai',
            label: () => text({ ja: 'AI', en: 'AI' }),
          },
        ],
      },
    ],
  },
  {
    name: '@k8ordo/form',
    label: 'Form',
    path: '/:locale/form',
    description: () =>
      text({
        ja: '`field`で入力欄を宣言した`defineForm`の定義1つから、HTMLの制約属性とサーバーでの読み取りを作るReactのフォームライブラリです。制約はHTMLの属性に入るので、JavaScriptの読み込み前からブラウザが入力を確かめます。',
        en: 'A React form library that derives HTML constraint attributes and the server’s reading of a submission from one `defineForm` definition, its fields declared with `field`. The constraints are HTML attributes, so the browser checks input before JavaScript loads.',
      }),
    groups: [
      {
        label: groupStart,
        sections: [{ path: '/:locale/form/get-started', label: getStarted }],
      },
      {
        label: groupGuides,
        sections: [
          {
            path: '/:locale/form/field-types',
            label: () => text({ ja: '入力欄の種類', en: 'Field types' }),
          },
          {
            path: '/:locale/form/nested',
            label: () =>
              text({
                ja: '入れ子と繰り返し行',
                en: 'Nested and repeated rows',
              }),
          },
          {
            path: '/:locale/form/errors',
            label: () => text({ ja: 'エラーの表示', en: 'Errors' }),
          },
          {
            path: '/:locale/form/rules',
            label: () =>
              text({ ja: '複数の入力欄の検証', en: 'Cross-field rules' }),
          },
          {
            path: '/:locale/form/edit',
            label: () => text({ ja: '既存データの編集', en: 'Editing' }),
          },
          {
            path: '/:locale/form/async-check',
            label: () =>
              text({ ja: 'サーバーへの問い合わせ', en: 'Async checks' }),
          },
          {
            path: '/:locale/form/custom-inputs',
            label: () => text({ ja: '独自の入力部品', en: 'Custom inputs' }),
          },
          {
            path: '/:locale/form/multi-step',
            label: () =>
              text({ ja: '複数ステップのフォーム', en: 'Multi-step forms' }),
          },
          {
            path: '/:locale/form/search',
            label: () => text({ ja: '検索フォーム', en: 'Search forms' }),
          },
        ],
      },
      {
        label: groupConcepts,
        sections: [
          {
            path: '/:locale/form/how-it-works',
            label: () => text({ ja: '仕組み', en: 'How it works' }),
          },
        ],
      },
      {
        label: groupReference,
        sections: [
          {
            path: '/:locale/form/reference/server',
            label: () => text({ ja: 'サーバーAPI', en: 'Server API' }),
          },
          {
            path: '/:locale/form/reference/client',
            label: () => text({ ja: 'クライアントAPI', en: 'Client API' }),
          },
          {
            path: '/:locale/form/reference/schema',
            label: () => text({ ja: '入力欄の宣言', en: 'Field declarations' }),
          },
          {
            path: '/:locale/form/troubleshooting',
            label: () =>
              text({ ja: 'トラブルシューティング', en: 'Troubleshooting' }),
          },
        ],
      },
    ],
  },
  {
    name: '@k8ordo/state',
    label: 'State',
    path: '/:locale/state',
    description: () =>
      text({
        ja: 'URLや履歴エントリ、localStorage、Cookieの値を`useState`のように読み書きします。どこに置いた値も`field`で宣言して型付けし、同じフックで扱えます。',
        en: 'Reads and writes values in the URL, the history entry, localStorage and cookies like `useState`. Wherever a value lives, `field` declares and types it, and one hook handles it.',
      }),
    groups: [
      {
        label: groupStart,
        sections: [{ path: '/:locale/state/get-started', label: getStarted }],
      },
      {
        label: groupGuides,
        sections: [
          {
            path: '/:locale/state/places',
            label: () => text({ ja: '置き場所', en: 'Places' }),
          },
          {
            path: '/:locale/state/url',
            label: () => text({ ja: 'URL', en: 'URL' }),
          },
          {
            path: '/:locale/state/entry',
            label: () => text({ ja: '履歴エントリ', en: 'History entry' }),
          },
          {
            path: '/:locale/state/hash',
            label: () => text({ ja: 'フラグメント', en: 'Fragment' }),
          },
          {
            path: '/:locale/state/storage',
            label: () =>
              text({ ja: 'ストレージとメモリ', en: 'Storage and memory' }),
          },
          {
            path: '/:locale/state/cookie',
            label: () => text({ ja: 'Cookie', en: 'Cookie' }),
          },
          {
            path: '/:locale/state/updates',
            label: () => text({ ja: '更新', en: 'Updates' }),
          },
          {
            path: '/:locale/state/links',
            label: () => text({ ja: 'リンク', en: 'Links' }),
          },
          {
            path: '/:locale/state/nextjs',
            label: () => text({ ja: 'Next.js', en: 'Next.js' }),
          },
          {
            path: '/:locale/state/migrate',
            label: () => text({ ja: 'マイグレーション', en: 'Migration' }),
          },
          {
            path: '/:locale/state/before-hydration',
            label: () =>
              text({ ja: 'ハイドレーション前', en: 'Before hydration' }),
          },
          {
            path: '/:locale/state/testing',
            label: () => text({ ja: 'テスト', en: 'Testing' }),
          },
        ],
      },
      {
        label: groupConcepts,
        sections: [
          {
            path: '/:locale/state/how-it-works',
            label: () => text({ ja: '仕組み', en: 'How it works' }),
          },
        ],
      },
      {
        label: groupReference,
        sections: [
          {
            path: '/:locale/state/reference',
            label: () => text({ ja: 'API', en: 'API' }),
          },
          {
            path: '/:locale/state/troubleshooting',
            label: () =>
              text({ ja: 'トラブルシューティング', en: 'Troubleshooting' }),
          },
        ],
      },
    ],
  },
  {
    name: '@k8ordo/router',
    label: 'Router',
    path: '/:locale/router',
    description: () =>
      text({
        ja: 'Navigation APIでページを切り替えるReactのルーターです。`href`はルート表の型で検査され、リンクは`<a>`のまま、コードからの遷移は`navigation.navigate()`のまま書けます。',
        en: 'A React router that switches pages through the Navigation API. `href` is typed by the route table, links stay plain `<a>` elements, and a page change from code stays `navigation.navigate()`.',
      }),
    groups: [
      {
        label: groupStart,
        sections: [{ path: '/:locale/router/get-started', label: getStarted }],
      },
      {
        label: groupGuides,
        sections: [
          {
            path: '/:locale/router/routes',
            label: () => text({ ja: 'ルート表', en: 'Route table' }),
          },
          {
            path: '/:locale/router/boundaries',
            label: () =>
              text({ ja: 'エラーと読み込み中', en: 'Errors and loading' }),
          },
          {
            path: '/:locale/router/links',
            label: () =>
              text({ ja: 'リンクと遷移', en: 'Links and navigation' }),
          },
          {
            path: '/:locale/router/location',
            label: () => text({ ja: '現在地', en: 'Location' }),
          },
          {
            path: '/:locale/router/bind-params',
            label: () => text({ ja: '共通のparam', en: 'Bound params' }),
          },
          {
            path: '/:locale/router/typed-paths',
            label: () => text({ ja: 'パスの型検査', en: 'Typed paths' }),
          },
          {
            path: '/:locale/router/base',
            label: () => text({ ja: 'ベースパス', en: 'Base path' }),
          },
          {
            path: '/:locale/router/animate',
            label: () =>
              text({ ja: '切り替えのアニメーション', en: 'Transitions' }),
          },
          {
            path: '/:locale/router/testing',
            label: () => text({ ja: 'テスト', en: 'Testing' }),
          },
        ],
      },
      {
        label: groupConcepts,
        sections: [
          {
            path: '/:locale/router/how-it-works',
            label: () => text({ ja: '仕組み', en: 'How it works' }),
          },
        ],
      },
      {
        label: groupReference,
        sections: [
          {
            path: '/:locale/router/reference',
            label: () => text({ ja: 'API', en: 'API' }),
          },
          {
            path: '/:locale/router/troubleshooting',
            label: () =>
              text({ ja: 'トラブルシューティング', en: 'Troubleshooting' }),
          },
        ],
      },
    ],
  },
  {
    name: '@k8ordo/framework',
    label: 'Framework',
    path: '/:locale/framework',
    description: () =>
      text({
        ja: "React Server ComponentsのアプリをViteでビルドするフレームワークです。同じ書き方のまま、`mode: 'static'`でサーバーなしのアプリに、`mode: 'server'`でサーバーありのアプリにできます。`src/routes/`のディレクトリが、そのままURLになります。",
        en: "A framework that builds a React Server Components app with Vite. The same code becomes an app with no server under `mode: 'static'`, or one with a server under `mode: 'server'`. The directories under `src/routes/` are the URLs.",
      }),
    groups: [
      {
        label: groupStart,
        sections: [
          { path: '/:locale/framework/get-started', label: getStarted },
          {
            path: '/:locale/framework/modes',
            label: () => text({ ja: 'モードの選び方', en: 'Choosing a mode' }),
          },
        ],
      },
      {
        label: groupGuides,
        sections: [
          {
            path: '/:locale/framework/routing',
            label: () => text({ ja: 'ルーティング', en: 'Routing' }),
          },
          {
            path: '/:locale/framework/params',
            label: () => text({ ja: 'パラメータ', en: 'Parameters' }),
          },
          {
            path: '/:locale/framework/errors',
            label: () =>
              text({ ja: 'エラーとリダイレクト', en: 'Errors and redirects' }),
          },
          {
            path: '/:locale/framework/boundaries',
            label: () =>
              text({
                ja: 'サーバーとブラウザの境界',
                en: 'Server and browser',
              }),
          },
          {
            path: '/:locale/framework/actions',
            label: () => text({ ja: 'Server Action', en: 'Server Actions' }),
          },
          {
            path: '/:locale/framework/guards',
            label: () => text({ ja: 'guard.ts', en: 'Guards' }),
          },
          {
            path: '/:locale/framework/request',
            label: () =>
              text({ ja: 'リクエストとCookie', en: 'Request and cookies' }),
          },
          {
            path: '/:locale/framework/csp',
            label: () => text({ ja: 'CSP', en: 'CSP' }),
          },
          {
            path: '/:locale/framework/env',
            label: () => text({ ja: '環境変数', en: 'Environment' }),
          },
          {
            path: '/:locale/framework/deploy',
            label: () => text({ ja: 'デプロイ', en: 'Deployment' }),
          },
        ],
      },
      {
        label: groupConcepts,
        sections: [
          {
            path: '/:locale/framework/how-it-works',
            label: () => text({ ja: '仕組み', en: 'How it works' }),
          },
        ],
      },
      {
        label: groupReference,
        sections: [
          {
            path: '/:locale/framework/reference',
            label: () =>
              text({ ja: '設定とファイル', en: 'Options and files' }),
          },
          {
            path: '/:locale/framework/troubleshooting',
            label: () =>
              text({ ja: 'トラブルシューティング', en: 'Troubleshooting' }),
          },
        ],
      },
    ],
  },
  {
    name: '@k8ordo/i18n',
    label: 'i18n',
    path: '/:locale/i18n',
    description: () =>
      text({
        ja: '文言を関数として書き、Server ComponentでもClient Componentでも同じ1行で呼ぶReactの国際化です。`defineLocales`に書いたロケールの一覧で、訳し忘れを型で検査します。言語の選択とURLのロケールの付け外しも、この一覧を使います。',
        en: 'React i18n with messages written as functions, called the same way in Server and Client Components. The locale list in `defineLocales` lets the types catch a missing translation. Choosing a language, and adding or removing the locale in a URL, use the same list.',
      }),
    groups: [
      {
        label: groupStart,
        sections: [{ path: '/:locale/i18n/get-started', label: getStarted }],
      },
      {
        label: groupGuides,
        sections: [
          {
            path: '/:locale/i18n/locales',
            label: () => text({ ja: 'ロケール', en: 'Locales' }),
          },
          {
            path: '/:locale/i18n/messages',
            label: () => text({ ja: '文言', en: 'Messages' }),
          },
          {
            path: '/:locale/i18n/formatting',
            label: () => text({ ja: '日付と数値の書式', en: 'Formatting' }),
          },
          {
            path: '/:locale/i18n/routing',
            label: () => text({ ja: '今のロケール', en: 'Current locale' }),
          },
          {
            path: '/:locale/i18n/switch',
            label: () => text({ ja: '言語の切り替え', en: 'Switching' }),
          },
          {
            path: '/:locale/i18n/negotiate',
            label: () => text({ ja: '最初の言語', en: 'Negotiation' }),
          },
          {
            path: '/:locale/i18n/nextjs',
            label: () => text({ ja: 'Next.js', en: 'Next.js' }),
          },
          {
            path: '/:locale/i18n/testing',
            label: () => text({ ja: 'テスト', en: 'Testing' }),
          },
        ],
      },
      {
        label: groupConcepts,
        sections: [
          {
            path: '/:locale/i18n/how-it-works',
            label: () => text({ ja: '仕組み', en: 'How it works' }),
          },
        ],
      },
      {
        label: groupReference,
        sections: [
          {
            path: '/:locale/i18n/reference',
            label: () => text({ ja: 'API', en: 'API' }),
          },
          {
            path: '/:locale/i18n/troubleshooting',
            label: () =>
              text({ ja: 'トラブルシューティング', en: 'Troubleshooting' }),
          },
        ],
      },
    ],
  },
  {
    name: '@k8ordo/color-scheme',
    label: 'Color scheme',
    path: '/:locale/color-scheme',
    description: () =>
      text({
        ja: '訪問者が選んだ配色をlocalStorageに保存し、OSの設定と合わせて`<html>`の`dark`クラスに反映するReactのダークモードです。`<head>`に置くスクリプトが、最初の描画の前に`dark`クラスを付けます。そのあとはプロバイダが、OSの設定や保存した選択の変化に合わせてクラスを更新します。',
        en: 'React dark mode that stores the visitor’s choice in localStorage, resolves it against the OS setting, and puts the `dark` class on `<html>`. A script in `<head>` sets the `dark` class before the first paint, and a provider updates it when the OS setting or the saved preference changes.',
      }),
    groups: [
      {
        label: groupStart,
        sections: [
          {
            path: '/:locale/color-scheme/get-started',
            label: getStarted,
          },
        ],
      },
      {
        label: groupGuides,
        sections: [
          {
            path: '/:locale/color-scheme/styling',
            label: () => text({ ja: 'darkクラスのスタイル', en: 'Styling' }),
          },
          {
            path: '/:locale/color-scheme/switcher',
            label: () => text({ ja: '切り替えボタン', en: 'Switch' }),
          },
          {
            path: '/:locale/color-scheme/storage',
            label: () => text({ ja: '設定の保存先', en: 'Storage' }),
          },
          {
            path: '/:locale/color-scheme/csp',
            label: () => text({ ja: 'CSP', en: 'CSP' }),
          },
          {
            path: '/:locale/color-scheme/testing',
            label: () => text({ ja: 'テスト', en: 'Testing' }),
          },
        ],
      },
      {
        label: groupConcepts,
        sections: [
          {
            path: '/:locale/color-scheme/how-it-works',
            label: () => text({ ja: '仕組み', en: 'How it works' }),
          },
        ],
      },
      {
        label: groupReference,
        sections: [
          {
            path: '/:locale/color-scheme/reference',
            label: () => text({ ja: 'API', en: 'API' }),
          },
          {
            path: '/:locale/color-scheme/troubleshooting',
            label: () =>
              text({ ja: 'トラブルシューティング', en: 'Troubleshooting' }),
          },
        ],
      },
    ],
  },
  {
    name: '@k8ordo/effects',
    label: 'Effects',
    path: '/:locale/effects',
    description: () =>
      text({
        ja: 'ブラウザの状態やイベント、ほかのタブ、タイマーとの同期を`useEffect`なしで書けるReactのフック集です。値を返すフックはハイドレーションの描画でサーバーと同じ値を返すので、食い違いが起きません。',
        en: 'React hooks that synchronize with the browser’s state and events, other tabs and timers, so components write no `useEffect`. Value hooks return the server’s value while hydrating, so hydration never mismatches.',
      }),
    groups: [
      {
        label: groupStart,
        sections: [{ path: '/:locale/effects/get-started', label: getStarted }],
      },
      {
        label: groupGuides,
        sections: [
          {
            path: '/:locale/effects/browser-state',
            label: () => text({ ja: 'ブラウザの状態', en: 'Browser state' }),
          },
          {
            path: '/:locale/effects/events',
            label: () => text({ ja: 'イベント', en: 'Events' }),
          },
          {
            path: '/:locale/effects/tabs',
            label: () => text({ ja: 'ほかのタブ', en: 'Other tabs' }),
          },
          {
            path: '/:locale/effects/timers',
            label: () => text({ ja: 'タイマー', en: 'Timers' }),
          },
          {
            path: '/:locale/effects/polling',
            label: () => text({ ja: 'ポーリング', en: 'Polling' }),
          },
          {
            path: '/:locale/effects/resources',
            label: () => text({ ja: 'リソース', en: 'Resources' }),
          },
          {
            path: '/:locale/effects/instead',
            label: () =>
              text({ ja: 'Effectの代わり', en: 'Instead of Effects' }),
          },
          {
            path: '/:locale/effects/testing',
            label: () => text({ ja: 'テスト', en: 'Testing' }),
          },
        ],
      },
      {
        label: groupConcepts,
        sections: [
          {
            path: '/:locale/effects/how-it-works',
            label: () => text({ ja: '仕組み', en: 'How it works' }),
          },
        ],
      },
      {
        label: groupReference,
        sections: [
          {
            path: '/:locale/effects/reference',
            label: () => text({ ja: 'API', en: 'API' }),
          },
        ],
      },
    ],
  },
  {
    name: '@k8ordo/field',
    label: 'Field',
    path: '/:locale/field',
    description: () =>
      text({
        ja: '値の種類と制約、既定値、フォームに出す文言を1回だけ宣言します。宣言はただのデータで、`@k8ordo/state`はURLやストレージの値として、`@k8ordo/form`は入力欄として、`@k8ordo/framework`はパラメータや環境変数として読みます。',
        en: 'Declare a value once: its kind, its constraints, its default, and the words a form shows. The declaration is plain data, which `@k8ordo/state` reads as a URL or stored value, `@k8ordo/form` as a field, and `@k8ordo/framework` as a parameter or an environment variable.',
      }),
    groups: [
      {
        label: groupStart,
        sections: [{ path: '/:locale/field/get-started', label: getStarted }],
      },
      {
        label: groupGuides,
        sections: [
          {
            path: '/:locale/field/kinds',
            label: () => text({ ja: '種類', en: 'Kinds' }),
          },
          {
            path: '/:locale/field/reading',
            label: () => text({ ja: '読み取り', en: 'Reading' }),
          },
        ],
      },
      {
        label: groupReference,
        sections: [
          {
            path: '/:locale/field/reference',
            label: () => text({ ja: 'API', en: 'API' }),
          },
        ],
      },
    ],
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

/** What `PACKAGES` names the page at `path`, in the current locale. */
export const labelOf = (path: SitePath): string =>
  locateSection(path).section.label();
