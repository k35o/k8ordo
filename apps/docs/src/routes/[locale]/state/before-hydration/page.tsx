import { text } from '@k8ordo/i18n';

import { Note } from '../../../../components/callout';
import { CodeBlock } from '../../../../components/code-block';
import { DocPage, DocSection } from '../../../../components/doc-page';
import { LocaleAnchor } from '../../../../components/locale-anchor';
import { PageLink } from '../../../../components/page-link';
import { Rich } from '../../../../components/rich';

const THEME = `import { field } from '@k8ordo/field';
import { defineLocalState } from '@k8ordo/state';

export const themeState = defineLocalState('theme', {
  fields: { mode: field.enum(['light', 'dark']) },
});`;

const ACCESSORS = `themeState.storageKey;
// 'k8ordo-state:theme'

themeState.inlineRead();
// '(()=>{try{const v=JSON.parse(localStorage.getItem("k8ordo-state:theme"));…})()'`;

const LAYOUT = `import type { LayoutProps } from '@k8ordo/framework';

import { themeState } from '../state';

const applyTheme = \`(() => {
  const s = \${themeState.inlineRead()};
  if (s && s.mode === 'dark') {
    document.documentElement.classList.add('dark');
  }
})();\`;

export default function RootLayout({
  children,
}: LayoutProps<'/'>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <script>{applyTheme}</script>
      </head>
      <body>{children}</body>
    </html>
  );
}`;

export default function StateBeforeHydrationPage() {
  const see = text({ ja: 'を見てください。', en: '.' });

  return (
    <DocPage
      introduction={text({
        ja: 'テーマのクラスのように、最初の描画より前に`<html>`へ反映したい値を、インラインスクリプトで読めるようになります。`useAppState`はハイドレーションのあとに動くので、それでは間に合いません。',
        en: 'You will be able to read a value from an inline script before the first paint, such as a theme class that has to be on `<html>`. `useAppState` runs after hydration, which is too late for that.',
      })}
      path="/:locale/state/before-hydration"
    >
      <DocSection
        id="why"
        title={text({
          ja: '`storageKey`と`inlineRead()`',
          en: '`storageKey` and `inlineRead()`',
        })}
      >
        <CodeBlock code={THEME} lang="ts" title="src/state.ts" />
        <CodeBlock
          code={ACCESSORS}
          lang="ts"
          marks={{ 1: 'highlight', 4: 'highlight' }}
        />
        <p>
          <Rich>
            {text({
              ja: '1行目の`storageKey`は、ストアがlocalStorageやsessionStorageに書き込むキーです。4行目の`inlineRead()`は、インラインの`<script>`に埋め込むJavaScriptの式を返します。この式をブラウザで評価すると、その置き場所に保存されたオブジェクトになります。',
              en: 'Line 1, `storageKey`, is the key the store writes under in localStorage or sessionStorage. Line 4, `inlineRead()`, returns a JavaScript expression for an inline `<script>`. Evaluated in the browser, it becomes the object stored in that place.',
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: 'キーとJSONの形をスクリプトに直接書くと、どちらかを変えた時点で定義と食い違います。`inlineRead()`の式は定義から作られるので、変更に追従します。',
              en: 'A script with the key and the JSON shape written into it drifts the moment either changes. The expression from `inlineRead()` is built from the definition, so it follows every change.',
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: '`inlineRead()`があるのは、localStorageとsessionStorageの定義だけです。Cookieの状態は、`@k8ordo/framework`のserverモードならフレームワークがリクエストから読み、最初の描画から保存した値を表示できます。',
              en: 'Only local and session definitions have `inlineRead()`. In `@k8ordo/framework`’s server mode, the framework reads a cookie state from the request, so the stored value shows from the first render.',
            })}
          </Rich>
          <Rich>{text({ ja: '詳しくは', en: ' See ' })}</Rich>
          <PageLink path="/:locale/framework/request" />
          <Rich>{see}</Rich>
        </p>
      </DocSection>

      <DocSection
        id="embed"
        title={text({
          ja: '`<script>`への埋め込み',
          en: 'Embedding in a `<script>`',
        })}
      >
        <CodeBlock
          code={LAYOUT}
          lang="tsx"
          marks={{ 6: 'highlight', 16: 'highlight', 18: 'highlight' }}
          title="src/routes/layout.tsx"
        />
        <p>
          <Rich>
            {text({
              ja: '6行目で、式を値として埋め込みます。式は即時実行の関数です。代入の右辺にも関数の引数にも三項演算子の中にも書けます。キーは`<`も含めてエスケープされるので、どんなキーでも埋め込めます。',
              en: 'Line 6 embeds the expression as a value. The expression is a self-invoking function. It fits on the right side of an assignment, as an argument or inside a ternary. The key is escaped, `<` included, so any key can be embedded.',
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: 'スクリプトはReactより先に`<html>`のクラスを変えるので、18行目で`<html>`に`suppressHydrationWarning`を付けます。ハイドレーションのあとは、ストアの値を正として扱います。',
              en: 'The script changes the class of `<html>` before React hydrates it, so line 18 puts `suppressHydrationWarning` on `<html>`. After hydration, the store is the source of truth.',
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: "`@k8ordo/framework`では、スクリプトをルートレイアウトに直接書かず、nonceを受け取る小さな`'use client'`のコンポーネントにします。Server Componentが描いた`<script>`は、本文がすべてのページのペイロードに入るからです。書き方は",
              en: "Under `@k8ordo/framework`, render the script from a small `'use client'` component that takes the nonce, not straight in the root layout. The text of a `<script>` a Server Component renders goes into every page’s payload. See ",
            })}
          </Rich>
          <PageLink path="/:locale/framework/csp" />
          <Rich>{see}</Rich>
        </p>
      </DocSection>

      <DocSection
        id="null"
        title={text({ ja: '`null`になるとき', en: 'When it is `null`' })}
      >
        <p>
          <Rich>
            {text({
              ja: '式がエラーになることはありません。次のときは`null`になります。',
              en: 'The expression never throws. It evaluates to `null` when:',
            })}
          </Rich>
        </p>
        <ul>
          {[
            text({ ja: '何も保存されていない', en: 'nothing is stored' }),
            text({
              ja: '保存されたJSONが壊れている',
              en: 'the stored JSON is corrupt',
            }),
            text({
              ja: '値がオブジェクトではない（数や文字列、配列、`null`）',
              en: 'the value is not an object (a number, a string, an array or `null`)',
            }),
            text({ ja: 'ストレージが読めない', en: 'storage cannot be read' }),
            text({
              ja: '`version`を持つlocalStorageの状態で、ほかのバージョンが書いた値が保存されている',
              en: 'for a local state with a `version`, the stored value was written by another version',
            }),
          ].map((item) => (
            <li key={item}>
              <Rich>{item}</Rich>
            </li>
          ))}
        </ul>
      </DocSection>

      <DocSection
        id="raw"
        title={text({
          ja: 'フィールドを通る前の値',
          en: 'Value before the fields run',
        })}
      >
        <p>
          <Rich>
            {text({
              ja: 'スクリプトが動く時点では、まだモジュールが読み込まれていません。フィールドも`migrate`も走らず、保存された値がそのまま返ってきます。`useAppState`が返す、宣言に合わないフィールドだけを既定値に戻した値とは違います。',
              en: 'When the script runs, no module has loaded yet. Neither the fields nor `migrate` run, and what comes back is the stored value as it is. It is not the value `useAppState` returns, where only a field that does not fit falls back to its default.',
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: "中身を信頼せず、必要なフィールドだけをそれぞれ確かめて読みます。「`<script>`への埋め込み」の例では、`s && s.mode === 'dark'`で確かめています。",
              en: "Treat it as untrusted and read only the fields you need, each with its own check. The example under Embedding in a `<script>` checks with `s && s.mode === 'dark'`.",
            })}
          </Rich>
        </p>
        <Note>
          <p>
            <LocaleAnchor path="/:locale/color-scheme">
              @k8ordo/color-scheme
            </LocaleAnchor>
            <Rich>
              {text({
                ja: 'は、`inlineRead()`で最初の描画の前に`<html>`へクラスを付けています。カラースキームの切り替えなら、このパッケージを使ってください。',
                en: ' puts a class on `<html>` before the first paint with `inlineRead()`. For a colour scheme switch, use that package.',
              })}
            </Rich>
          </p>
        </Note>
      </DocSection>
    </DocPage>
  );
}
