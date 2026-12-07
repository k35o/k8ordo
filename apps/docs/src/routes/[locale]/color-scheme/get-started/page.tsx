import { text } from '@k8ordo/i18n';

import { Note } from '../../../../components/callout';
import { CodeBlock } from '../../../../components/code-block';
import { DocPage, DocSection } from '../../../../components/doc-page';
import { PackageInstall } from '../../../../components/install';
import { PageLink } from '../../../../components/page-link';
import { Playground } from '../../../../components/playground';
import { Rich } from '../../../../components/rich';
import { ToggleDemo } from '../../../../demos/color-scheme/get-started/toggle-demo';

const DEFINE = `import { defineColorScheme } from '@k8ordo/color-scheme';

export const colorScheme = defineColorScheme();`;

const LAYOUT = `import {
  ColorSchemeProvider,
  ColorSchemeScript,
} from '@k8ordo/color-scheme';
import type { ReactNode } from 'react';

import { colorScheme } from './color-scheme';

export default function RootLayout({
  children,
}: {
  children: ReactNode;
}) {
  return (
    <html lang="en" suppressHydrationWarning>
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

const CSS = `:root {
  color-scheme: light;
  --page-bg: #ffffff;
  --page-fg: #1f1f1f;
}

:root.dark {
  color-scheme: dark;
  --page-bg: #1f1f1f;
  --page-fg: #f5f5f5;
}

body {
  background: var(--page-bg);
  color: var(--page-fg);
}`;

const TOGGLE = `'use client';

import { useColorScheme } from '@k8ordo/color-scheme';

export function SchemeToggle() {
  const [{ scheme }, update] = useColorScheme();
  const next = scheme === 'dark' ? 'light' : 'dark';

  return (
    <button
      onClick={() => {
        update({ preference: next });
      }}
      type="button"
    >
      Switch to {next}
    </button>
  );
}`;

export default function ColorSchemeGetStartedPage() {
  return (
    <DocPage
      introduction={text({
        ja: '`@k8ordo/color-scheme`で、ライトとダークを切り替えるボタンを1つ作ります。',
        en: 'Build one button that switches between light and dark with `@k8ordo/color-scheme`.',
      })}
      path="/:locale/color-scheme/get-started"
    >
      <DocSection
        id="install"
        title={text({ ja: 'インストール', en: 'Install' })}
      >
        <PackageInstall name="@k8ordo/color-scheme" />
        <Note>
          <p>
            <Rich>
              {text({
                ja: 'プロバイダは、選んだ配色を`@k8ordo/state`のローカル状態としてlocalStorageに保存するので、`@k8ordo/state`も入れます。保存の形は',
                en: 'The provider stores the chosen scheme in localStorage as an `@k8ordo/state` local state, which is why `@k8ordo/state` is installed too. What is stored is described in ',
              })}
            </Rich>
            <PageLink path="/:locale/color-scheme/storage" />
            <Rich>{text({ ja: 'を見てください。', en: '.' })}</Rich>
          </p>
        </Note>
      </DocSection>

      <DocSection
        id="define"
        title={text({ ja: '配色の定義', en: 'Defining the scheme' })}
      >
        <CodeBlock code={DEFINE} lang="ts" title="src/color-scheme.ts" />
        <p>
          <Rich>
            {text({
              ja: '配色の設定は、`defineColorScheme`で1つだけ定義します。スクリプトとプロバイダの両方に、この定義を渡します。定義は関数を持たないデータなので、Server Componentのルートレイアウトからpropsで渡せます。',
              en: 'Define the color scheme once, with `defineColorScheme`, and hand that one definition to both the script and the provider. It is plain data with no functions, so a root layout that is a Server Component passes it as a prop.',
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: '何も渡さなければ、訪問者が選ぶまではOSの設定に従います。最初の配色を決める`defaultPreference`と、ブラウザのUIの色を決める`themeColor`も、この定義に書きます。',
              en: 'With no options, a visitor follows the OS setting until they choose. `defaultPreference`, the scheme to start from, and `themeColor`, the color of the browser’s own UI, go in this definition too.',
            })}
          </Rich>
        </p>
      </DocSection>

      <DocSection
        id="provider"
        title={text({ ja: 'レイアウトへの配置', en: 'In the root layout' })}
      >
        <CodeBlock
          callouts={{
            15: text({
              ja: 'スクリプトが付けるクラスについての警告を止める',
              en: 'Silences the warning about the class the script adds',
            }),
            17: text({
              ja: '最初の描画の前にクラスを付ける',
              en: 'Puts the class on before the first paint',
            }),
            20: text({ ja: 'ページ全体を包む', en: 'Wraps the whole page' }),
          }}
          code={LAYOUT}
          lang="tsx"
          marks={{ 15: 'highlight', 17: 'highlight', 20: 'highlight' }}
          title="layout.tsx"
        />
        <Note>
          <p>
            <Rich>
              {text({
                ja: '`@k8ordo/framework`では、`src/color-scheme.ts`を見つけたフレームワークがスクリプトとプロバイダを置くので、ルートレイアウトには何も書きません。詳しくは',
                en: 'Under `@k8ordo/framework`, the framework finds `src/color-scheme.ts` and places the script and the provider, so the root layout writes neither. See ',
              })}
            </Rich>
            <PageLink path="/:locale/framework/routing" />
            <Rich>{text({ ja: 'を見てください。', en: '.' })}</Rich>
          </p>
        </Note>
        <p>
          <Rich>
            {text({
              ja: 'ルートレイアウトの`<head>`に`<ColorSchemeScript>`を置きます。`<body>`の中には`<ColorSchemeProvider>`を置き、ページ全体を包みます。どちらにも、同じ定義を`scheme`として渡します。プロバイダはClient Componentですが、ルートレイアウトはServer Componentのままで構いません。',
              en: 'Put `<ColorSchemeScript>` in the root layout’s `<head>`, and `<ColorSchemeProvider>` inside its `<body>`, around the whole page. Both take the same definition as `scheme`. The provider is a Client Component, but the root layout can stay a Server Component.',
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: '`ColorSchemeScript`は、インラインの`<script>`を出力します。このスクリプトは保存した選択を読みます。選択が無ければOSの設定に従い、ダークなら最初の描画の前に`<html>`へ`dark`クラスを付けます。',
              en: '`ColorSchemeScript` renders an inline `<script>`. The script reads the stored choice, or follows the OS setting when nothing is stored. When that is dark, it puts the `dark` class on `<html>` before the first paint.',
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: 'このクラスはサーバーのHTMLにはありません。`<html>`に`suppressHydrationWarning`を付けないと、開発時のReactがハイドレーションの食い違いとして報告します。',
              en: 'The class is not in the server’s HTML. Without `suppressHydrationWarning` on `<html>`, React reports a hydration mismatch in development.',
            })}
          </Rich>
        </p>
        <Note>
          <p>
            <Rich>
              {text({
                ja: 'スクリプトは、どのスタイルシートよりも前にある必要があります。後ろにあると、スタイルシートの読み込みを待つ間にライトの画面が描かれることがあります。',
                en: 'The script has to come before every stylesheet. After one, it waits for that stylesheet to load, and the browser may paint the page light in the meantime.',
              })}
            </Rich>
          </p>
        </Note>
      </DocSection>

      <DocSection
        id="color"
        title={text({
          ja: '`dark`クラスの色',
          en: 'Colors for the `dark` class',
        })}
      >
        <CodeBlock
          callouts={{
            7: text({
              ja: '`dark`クラスが付いたときの色',
              en: 'The colors while the `dark` class is on',
            }),
          }}
          code={CSS}
          lang="css"
          marks={{ 7: 'highlight', 8: 'highlight' }}
          title="globals.css"
        />
        <p>
          <Rich>
            {text({
              ja: 'このパッケージが変えるのは、`<html>`の`dark`クラスだけです。何色にするかは、スタイルシートで決めます。',
              en: 'All this package changes is the `dark` class on `<html>`. The stylesheet decides the colors.',
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: '`color-scheme`も一緒に切り替えると、スクロールバーやフォーム部品のようにブラウザが描く部品も、選んだ配色になります。',
              en: 'Switch `color-scheme` along with the colors, and what the browser draws itself, such as scrollbars and form controls, follows the chosen scheme too.',
            })}
          </Rich>
        </p>
        <Note>
          <p>
            <Rich>
              {text({
                ja: '`@k8ordo/ui`のスタイルシートを読み込んでいれば、トークンも`color-scheme`もすでにこのクラスで切り替わります。Tailwind CSSの`dark:`と合わせる書き方は',
                en: 'With `@k8ordo/ui`’s stylesheet loaded, its tokens and `color-scheme` already switch on this class. Using it with Tailwind CSS’s `dark:` is covered in ',
              })}
            </Rich>
            <PageLink path="/:locale/color-scheme/styling" />
            <Rich>{text({ ja: 'を見てください。', en: '.' })}</Rich>
          </p>
        </Note>
      </DocSection>

      <DocSection
        id="switch"
        title={text({
          ja: 'フックでの切り替え',
          en: 'Switching with the hook',
        })}
      >
        <CodeBlock
          callouts={{
            6: text({
              ja: '`scheme`は表示中の配色',
              en: '`scheme` is what is on screen',
            }),
            12: text({
              ja: '選んだ配色を保存する',
              en: 'Stores the chosen scheme',
            }),
          }}
          code={TOGGLE}
          lang="tsx"
          marks={{ 6: 'highlight', 12: 'highlight' }}
          title="scheme-toggle.tsx"
        />
        <p>
          <Rich>
            {text({
              ja: 'Client Componentで`useColorScheme()`を呼ぶと、`[{ scheme, preference }, update]`が返ります。`scheme`は表示中の配色です。配色を変えるときは、`update`で`preference`を保存します。保存した配色はlocalStorageに残り、プロバイダが`<html>`のクラスを付け替えます。',
              en: 'Call `useColorScheme()` in a Client Component, and it returns `[{ scheme, preference }, update]`. `scheme` is the scheme on screen. To change it, store a `preference` with `update`. The preference is kept in localStorage, and the provider swaps the class on `<html>`.',
            })}
          </Rich>
        </p>
        <Note>
          <p>
            <Rich>
              {text({
                ja: 'ボタンの文言は`scheme`から決めています。ハイドレーションが終わるまでは、サーバーで描画した既定の配色に合わせた文言になります。これを避ける方法は',
                en: 'The label comes from `scheme`. Until hydration, it matches the default scheme of the server render. How to avoid that is covered in ',
              })}
            </Rich>
            <PageLink path="/:locale/color-scheme/switcher" />
            <Rich>{text({ ja: 'を見てください。', en: '.' })}</Rich>
          </p>
        </Note>
      </DocSection>

      <Playground
        description={text({
          ja: 'ここまでで作ったボタンを、このサイトのプロバイダにつないでいます。',
          en: 'The button built on this page, wired to this site’s provider.',
        })}
        id="try"
        steps={[
          text({
            ja: 'ボタンを押すと、このサイト全体の配色が切り替わります。ボタンの文言も反対の配色に変わります。',
            en: 'Press the button. The whole site switches, and the label flips to the other scheme.',
          }),
          text({
            ja: 'ヘッダーの配色の切り替えボタンを押すと、こちらのボタンの文言も一緒に変わります。どちらのボタンも同じプロバイダを読んでいます。',
            en: 'Press the color scheme switch in the header. This button’s label changes with it: both read the same provider.',
          }),
          text({
            ja: 'ダークにした状態でページを再読み込みすると、白い画面を挟まずに最初からダークで表示されます。',
            en: 'With the site dark, reload the page. It comes back dark from the start, with no white flash.',
          }),
        ]}
        title={text({ ja: '切り替えのデモ', en: 'Switch demo' })}
      >
        <ToggleDemo />
      </Playground>
    </DocPage>
  );
}
