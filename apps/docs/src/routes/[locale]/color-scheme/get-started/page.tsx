import { text } from '@k8ordo/i18n';

import { TryIt } from '../../../../components/aside';
import { CodeCard } from '../../../../components/code-card';
import {
  getStartedIntroduction,
  PackageInstall,
} from '../../../../components/install';
import { LearnPage, LearnSection } from '../../../../components/learn-page';
import { LocaleAnchor } from '../../../../components/locale-anchor';
import { PageLink } from '../../../../components/page-link';
import { InlineCode, Rich } from '../../../../components/rich';
import { SchemeSwitch } from '../../../../demos/color-scheme/get-started/scheme-switch';

const DEFINE = `import { defineColorScheme } from '@k8ordo/color-scheme';

export const colorScheme = defineColorScheme();`;

const LAYOUT = `import {
  ColorSchemeProvider,
  ColorSchemeScript,
} from '@k8ordo/color-scheme';

import { colorScheme } from '../src/color-scheme';

export default function RootLayout({ children }: LayoutProps<'/'>) {
  return (
    <html lang="ja" suppressHydrationWarning>
      <head>
        <ColorSchemeScript scheme={colorScheme} />
      </head>
      <body>
        <ColorSchemeProvider scheme={colorScheme}>
          {children}
        </ColorSchemeProvider>
      </body>
    </html>
  );
}`;

const TOGGLE = `'use client';

import { useColorScheme } from '@k8ordo/color-scheme';

export function SchemeToggle() {
  const [{ scheme }, update] = useColorScheme();
  return (
    <button
      onClick={() =>
        update({ preference: scheme === 'dark' ? 'light' : 'dark' })
      }
      type="button"
    >
      {scheme === 'dark' ? 'Light' : 'Dark'}
    </button>
  );
}`;

export default function ColorSchemeGetStartedPage() {
  return (
    <LearnPage
      introduction={getStartedIntroduction('@k8ordo/color-scheme')}
      path="/:locale/color-scheme/get-started"
    >
      <LearnSection
        id="install"
        title={text({ ja: 'インストール', en: 'Install' })}
      >
        <PackageInstall name="@k8ordo/color-scheme" />
        <p>
          <Rich>
            {text({
              ja: 'このパッケージは、選んだ配色を',
              en: 'The choice is saved in `localStorage` through ',
            })}
          </Rich>
          <LocaleAnchor path="/:locale/state">
            <InlineCode>@k8ordo/state</InlineCode>
          </LocaleAnchor>
          <Rich>
            {text({
              ja: 'で`localStorage`に保存し、その値を',
              en: ', and the saved value is declared with ',
            })}
          </Rich>
          <LocaleAnchor path="/:locale/field">
            <InlineCode>@k8ordo/field</InlineCode>
          </LocaleAnchor>
          <Rich>
            {text({
              ja: 'で宣言します。',
              en: '.',
            })}
          </Rich>
        </p>
      </LearnSection>
      <LearnSection
        id="define"
        title={text({
          ja: '配色を定義する',
          en: 'Define the scheme',
        })}
      >
        <CodeCard
          code={DEFINE}
          lang="ts"
          marks={[3]}
          title="src/color-scheme.ts"
        />
        <p>
          <Rich>
            {text({
              ja: '`defineColorScheme`は、配色の定義を返します。`src/color-scheme.ts`から、`colorScheme`という名前でexportします。',
              en: '`defineColorScheme` returns the scheme’s definition. Export it from `src/color-scheme.ts` as `colorScheme`.',
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: '引数を省くと、ユーザーが選ぶまではOSの設定に従います。',
              en: 'With no options, the page follows the OS until the visitor chooses.',
            })}
          </Rich>
        </p>
        <p>
          <LocaleAnchor path="/:locale/framework">
            <InlineCode>@k8ordo/framework</InlineCode>
          </LocaleAnchor>
          <Rich>
            {text({
              ja: 'は、このファイルを見つけて、スクリプトとプロバイダをページに置きます。一番外側のレイアウトには、何も書く必要がありません。',
              en: ' finds this file and places the script and the provider on every page. The root layout needs nothing more.',
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: 'exportの名前が`colorScheme`でないと、フレームワークは何も置きません。ビルドと`vite dev`が警告を出します。',
              en: 'Under another export name, the framework places nothing, and the build and `vite dev` warn.',
            })}
          </Rich>
        </p>
      </LearnSection>
      <LearnSection
        id="place"
        title={text({
          ja: 'スクリプトとプロバイダを置く',
          en: 'Place the script and the provider',
        })}
      >
        <CodeCard
          code={LAYOUT}
          lang="tsx"
          marks={[10, 12, 15]}
          title="app/layout.tsx"
        />
        <p>
          <Rich>
            {text({
              ja: '`@k8ordo/framework`を使わないときは、一番外側のレイアウトにスクリプトとプロバイダを置きます。どちらにも同じ`colorScheme`を渡します。',
              en: 'Without `@k8ordo/framework`, place the script and the provider in the root layout. Both take the same `colorScheme`.',
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: '`ColorSchemeScript`は、ページが表示される前に、ユーザーが選んだ配色を`<html>`の`data-color-scheme`に書きます。何も選んでいないときは書かず、OSの設定に従うのはCSSに任せます。サーバーがレンダーしなかった属性が付くので、`<html>`に`suppressHydrationWarning`を付けます。',
              en: '`ColorSchemeScript` writes the visitor’s choice on `<html>` as `data-color-scheme` before the page paints. With nothing chosen it writes nothing, and the stylesheet follows the OS setting. That is an attribute the server did not render, so put `suppressHydrationWarning` on `<html>`.',
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: '`ColorSchemeProvider`は`<body>`の中でページ全体を囲み、選んだ配色が変わるたびに属性を書き換えます。',
              en: '`ColorSchemeProvider` wraps everything inside `<body>` and rewrites the attribute whenever the choice changes.',
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: 'スクリプトを置く位置と、一番外側のレイアウトをサーバーでレンダーする理由は、',
              en: 'Where the script goes, and why the root layout has to render on the server, are in ',
            })}
          </Rich>
          <PageLink path="/:locale/color-scheme/first-paint" />
          <Rich>
            {text({
              ja: 'にあります。',
              en: '.',
            })}
          </Rich>
        </p>
      </LearnSection>
      <LearnSection
        id="use"
        title={text({
          ja: 'コンポーネントで切り替える',
          en: 'Switch it in a component',
        })}
      >
        <CodeCard
          code={TOGGLE}
          lang="tsx"
          marks={[6, 10]}
          title="src/components/scheme-toggle.tsx"
        />
        <p>
          <Rich>
            {text({
              ja: "`useColorScheme`は、`useState`と同じく値と更新する関数の組を返します。`scheme`は画面に出ている配色で、`'light'`か`'dark'`です。",
              en: "Like `useState`, `useColorScheme` returns the values and a function that updates them. `scheme` is the scheme on screen, `'light'` or `'dark'`.",
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: '`update`に渡した`preference`は、ユーザーが選んだ配色として`localStorage`に保存されます。開いているほかのタブも、同じ配色に変わります。',
              en: 'The `preference` passed to `update` is saved in `localStorage` as the visitor’s choice. Every other open tab changes to it too.',
            })}
          </Rich>
        </p>
      </LearnSection>
      <TryIt
        steps={[
          text({
            ja: '「ダーク」を押すと、このページの配色が変わります。',
            en: 'Press Dark, and this page changes scheme.',
          }),
          text({
            ja: '再読み込みしても、選んだ配色のままです。',
            en: 'Reload, and the choice stays.',
          }),
          text({
            ja: '「システム」を押すと、OSの設定に従う状態に戻ります。',
            en: 'Press System, and the page follows the OS again.',
          }),
        ]}
        title={text({
          ja: 'このページの配色',
          en: 'This page’s scheme',
        })}
      >
        <SchemeSwitch />
      </TryIt>
    </LearnPage>
  );
}
