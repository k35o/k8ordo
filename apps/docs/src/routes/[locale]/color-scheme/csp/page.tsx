import { text } from '@k8ordo/i18n';

import { Note, Pitfall } from '../../../../components/callout';
import { CodeBlock } from '../../../../components/code-block';
import { DocPage, DocSection } from '../../../../components/doc-page';
import { LocaleAnchor } from '../../../../components/locale-anchor';
import { Rich } from '../../../../components/rich';

const LAYOUT = `import {
  ColorSchemeProvider,
  ColorSchemeScript,
} from '@k8ordo/color-scheme';
import type { ReactNode } from 'react';

import { colorScheme } from './color-scheme';
import { requestNonce } from './csp';

export default async function RootLayout({
  children,
}: {
  children: ReactNode;
}) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <ColorSchemeScript
          nonce={await requestNonce()}
          scheme={colorScheme}
        />
      </head>
      <body>
        <ColorSchemeProvider scheme={colorScheme}>
          {children}
        </ColorSchemeProvider>
      </body>
    </html>
  );
}`;

const HASH = `import { colorSchemeScriptHash } from '@k8ordo/color-scheme';

import { colorScheme } from './color-scheme';

const hash = await colorSchemeScriptHash(colorScheme);
const policy = \`script-src 'self' \${hash}\`;`;

const DEFINITION = `export const colorScheme = defineColorScheme({
  defaultPreference: 'dark',
  themeColor: { light: '#ffffff', dark: '#18181b' },
});`;

export default function ColorSchemeCspPage() {
  return (
    <DocPage
      introduction={text({
        ja: '`ColorSchemeScript`は、最初の描画の前にインラインスクリプトを実行します。Content-Security-Policy（CSP）の下では、nonceかハッシュをポリシーに書いて許可します。',
        en: '`ColorSchemeScript` runs an inline script before the first paint. Allow it under a Content-Security-Policy (CSP) with a nonce or a hash.',
      })}
      path="/:locale/color-scheme/csp"
    >
      <Note>
        <p>
          <Rich>
            {text({
              ja: '`@k8ordo/framework`では、フレームワークがスクリプトを置き、自分の書くポリシーで許可します。serverモードではnonceで、staticモードではハッシュで許可するので、このページのことは何も書きません。詳しくは',
              en: 'Under `@k8ordo/framework`, the framework places the script and allows it in the policy it writes, by nonce in server mode and by hash in static mode, so nothing on this page is written. See ',
            })}
          </Rich>
          <LocaleAnchor path="/:locale/framework/csp">
            {text({
              ja: '@k8ordo/frameworkのCSP',
              en: 'CSP in @k8ordo/framework',
            })}
          </LocaleAnchor>
          <Rich>{text({ ja: 'を見てください。', en: '.' })}</Rich>
        </p>
      </Note>
      <DocSection
        id="blocked"
        title={text({
          ja: '許可しないときの動作',
          en: 'Behavior when blocked',
        })}
      >
        <p>
          <Rich>
            {text({
              ja: 'ポリシーが許可していないスクリプトは実行されず、ブラウザは違反をコンソールに出します。ハイドレーションのあとでプロバイダのeffectがクラスを付けるので、最終的な配色は正しくなります。',
              en: 'The browser does not run a script the policy has not allowed, and reports the violation in the console. After hydration the provider’s effect puts the class on, so the page ends up in the right scheme.',
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: 'それまでは`<html>`に`dark`クラスが付かないので、ライトの配色で描かれます。ダークになる訪問者には、ライトの画面が一瞬見えます。定義に`themeColor`があっても、`theme-color`の`meta`は書かれません。',
              en: 'Until then `<html>` has no `dark` class, so the page is painted light. A visitor who gets dark briefly sees the light scheme. Even with `themeColor` in the definition, no `theme-color` `<meta>` is written.',
            })}
          </Rich>
        </p>
        <Pitfall>
          <p>
            <Rich>
              {text({
                ja: "`'unsafe-inline'`を足せば動きますが、ページにあるほかのインラインスクリプトもすべて動きます。このスクリプトだけを、nonceかハッシュで許可してください。",
                en: "`'unsafe-inline'` makes it run, along with every other inline script that reaches the page. Allow only this script, by nonce or hash.",
              })}
            </Rich>
          </p>
        </Pitfall>
      </DocSection>

      <DocSection
        id="nonce"
        title={text({ ja: 'nonceでの許可', en: 'Allowing by nonce' })}
      >
        <CodeBlock
          callouts={{
            19: text({
              ja: '応答ごとのnonce。ポリシーに書いた値と同じもの',
              en: 'The per-response nonce, the same value the policy names',
            }),
          }}
          code={LAYOUT}
          lang="tsx"
          marks={{ 19: 'highlight' }}
          title="layout.tsx"
        />
        <p>
          <Rich>
            {text({
              ja: "ポリシーに書いたnonceを、`ColorSchemeScript`の`nonce` propに渡します。スクリプトの`nonce`属性にその値が付き、`script-src 'nonce-…'`の下で実行されます。",
              en: "Pass the nonce the policy names to `ColorSchemeScript`’s `nonce` prop. The script gets it as its `nonce` attribute and runs under `script-src 'nonce-…'`.",
            })}
          </Rich>
        </p>
      </DocSection>

      <DocSection
        id="hash"
        title={text({ ja: 'ハッシュでの許可', en: 'Allowing by hash' })}
      >
        <CodeBlock
          code={HASH}
          lang="ts"
          marks={{ 5: 'highlight' }}
          title="csp.ts"
        />
        <p>
          <Rich>
            {text({
              ja: "`colorSchemeScriptHash()`は、渡した定義で描くスクリプトのSHA-256を、CSPのソースの形（`'sha256-…'`）で返します。戻り値はPromiseなので`await`します。静的なファイルとして配信するページのように応答ごとのnonceが無いときは、この値を`script-src`に書きます。",
              en: "`colorSchemeScriptHash()` returns the SHA-256 of the script the given definition renders, as a CSP source, `'sha256-…'`. The return value is a Promise, so `await` it. When a page has no per-response nonce, such as a page served as a static file, put this value in `script-src`.",
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: 'ハッシュの値は書き写さず、ポリシーを組み立てるコードの中で毎回計算します。スクリプトの文字列はインストールしたバージョンのもので、更新で変わることがあります。',
              en: 'Compute the hash in the code that builds the policy, every time, rather than copying its value. The script’s text is the installed version’s, and an update may change it.',
            })}
          </Rich>
        </p>
      </DocSection>

      <DocSection
        id="default"
        title={text({
          ja: '定義とハッシュ',
          en: 'The definition and the hash',
        })}
      >
        <CodeBlock
          code={DEFINITION}
          lang="ts"
          marks={{ 2: 'highlight', 3: 'highlight' }}
          title="src/color-scheme.ts"
        />
        <p>
          <Rich>
            {text({
              ja: 'スクリプトの文字列には、定義の既定値と`themeColor`の色が入ります。そのため、ハッシュは定義ごとに違います。`colorSchemeScriptHash()`には、`ColorSchemeScript`に渡すのと同じ定義を渡します。',
              en: 'The definition’s default and `themeColor` colors are written into the script, so each definition gives a different hash. Give `colorSchemeScriptHash()` the same definition `ColorSchemeScript` is given.',
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: '定義を1つのモジュールに置き、ルートレイアウトとポリシーを組み立てるコードの両方からimportします。こうすると、スクリプトとハッシュが食い違うことはありません。',
              en: 'Keep the definition in one module that both the root layout and the code building the policy import, and the script and the hash cannot drift apart.',
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: 'nonceで許可しているときは、既定値や色を変えてもポリシーはそのままです。',
              en: 'A policy that allows the script by nonce does not change with the default or the colors.',
            })}
          </Rich>
        </p>
      </DocSection>
    </DocPage>
  );
}
