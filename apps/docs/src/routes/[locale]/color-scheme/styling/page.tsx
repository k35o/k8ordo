import { text } from '@k8ordo/i18n';

import { Pitfall } from '../../../../components/callout';
import { CodeBlock } from '../../../../components/code-block';
import { DocPage, DocSection } from '../../../../components/doc-page';
import { LocaleAnchor } from '../../../../components/locale-anchor';
import { PageLink } from '../../../../components/page-link';
import { Rich } from '../../../../components/rich';

const HTML_CLASS = `<html class="dark">`;

const TAILWIND_CSS = `@import 'tailwindcss';

@custom-variant dark (&:where(.dark, .dark *));`;

const PLAIN_CSS = `:root {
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

const PROPERTY = `:root {
  color-scheme: light dark;
  color-scheme: light;
}

.dark {
  color-scheme: dark;
}`;

const THEME_COLOR = `export const colorScheme = defineColorScheme({
  themeColor: { light: '#ffffff', dark: '#1f1f1f' },
});`;

const CONTRAST = `@media (prefers-contrast: more) {
  :root {
    --page-fg: #000000;
  }

  :root.dark {
    --page-fg: #ffffff;
  }
}`;

export default function ColorSchemeStylingPage() {
  const uiThemingLink = text({
    ja: '@k8ordo/uiのテーマ',
    en: 'Theming in @k8ordo/ui',
  });

  return (
    <DocPage
      introduction={text({
        ja: '`<html>`に付く`dark`クラスをスタイルシートで読み、ダークの色に切り替えます。Tailwind CSSでも素のCSSでも書けます。',
        en: 'Read the `dark` class on `<html>` in your stylesheet to switch to the dark colors. It works with Tailwind CSS or plain CSS.',
      })}
      path="/:locale/color-scheme/styling"
    >
      <DocSection
        id="class"
        title={text({ ja: 'クラスが付く場所', en: 'Where the class goes' })}
      >
        <CodeBlock code={HTML_CLASS} lang="html" />
        <p>
          <Rich>
            {text({
              ja: '配色がダークに決まったときだけ、`<html>`に`dark`クラスが付きます。ライトのときは何も付かず、`light`というクラスはありません。クラスの名前も付ける要素も変えられません。',
              en: 'The `dark` class goes on `<html>` only when the scheme resolves to dark. Light adds nothing, and there is no `light` class. Neither the name nor the element can be changed.',
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: '最初の描画の前に`ColorSchemeScript`がクラスを付けます。そのあとは`ColorSchemeProvider`が付け外しします。スタイルシートはこのクラスを読むだけで、訪問者の選択に従います。',
              en: '`ColorSchemeScript` adds the class before the first paint, and `ColorSchemeProvider` adds and removes it after that. A stylesheet only has to read the class to follow the visitor’s choice.',
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: '`@k8ordo/ui`のトークンと、`tailwind.css`の`dark:`と`light:`のバリアントはこのクラスを読みます。詳しくは',
              en: '`@k8ordo/ui`’s tokens and the `dark:` and `light:` variants of its `tailwind.css` read this class. See ',
            })}
          </Rich>
          <LocaleAnchor path="/:locale/ui/theming">
            {uiThemingLink}
          </LocaleAnchor>
          <Rich>
            {text({
              ja: 'の「ダークモード」を見てください。',
              en: ' under “Dark mode”.',
            })}
          </Rich>
        </p>
      </DocSection>

      <DocSection
        id="tailwind"
        title={text({ ja: 'Tailwind CSSのみ', en: 'With Tailwind CSS alone' })}
      >
        <CodeBlock
          callouts={{
            3: text({
              ja: '`dark:`がクラスを読むように宣言し直す',
              en: 'Redeclares `dark:` to read the class',
            }),
          }}
          code={TAILWIND_CSS}
          lang="css"
          marks={{ 3: 'add' }}
          title="globals.css"
        />
        <p>
          <Rich>
            {text({
              ja: 'Tailwind CSS 4の`dark:`は、既定では`prefers-color-scheme`を読みます。そのままではOSの設定に従い、訪問者の選択を無視します。',
              en: 'Tailwind CSS 4’s `dark:` reads `prefers-color-scheme` by default, so it follows the OS and ignores the visitor’s choice.',
            })}
          </Rich>
        </p>
      </DocSection>

      <DocSection
        id="plain"
        title={text({ ja: '素のCSS', en: 'With plain CSS' })}
      >
        <CodeBlock
          callouts={{
            7: text({
              ja: '`:root`より詳細度が高い',
              en: 'More specific than `:root`',
            }),
          }}
          code={PLAIN_CSS}
          lang="css"
          marks={{ 7: 'highlight' }}
          title="globals.css"
        />
        <p>
          <Rich>
            {text({
              ja: '色をカスタムプロパティに置き、`:root.dark`で値を切り替えます。`.dark`だけだと`:root`と詳細度が同じで、後に書いたほうが優先されます。`:root.dark`なら、ライトの値を後に書いてもダークの値が優先されます。',
              en: 'Keep the colors in custom properties and switch them under `:root.dark`. A bare `.dark` is as specific as `:root`, so whichever comes later wins. With `:root.dark`, the dark values take precedence even when the light ones come later.',
            })}
          </Rich>
        </p>
      </DocSection>

      <DocSection
        id="property"
        title={text({
          ja: '`color-scheme`プロパティ',
          en: 'The `color-scheme` property',
        })}
      >
        <CodeBlock
          code={PROPERTY}
          lang="css"
          marks={{ 2: 'remove', 3: 'add', 6: 'add', 7: 'add', 8: 'add' }}
          title="globals.css"
        />
        <p>
          <Rich>
            {text({
              ja: '`color-scheme`プロパティは、スクロールバーやフォーム部品など、ブラウザが自分で描くものの配色を決めます。このパッケージは設定しません。`@k8ordo/ui`を使わないなら、色と一緒に自分で宣言します。',
              en: 'The `color-scheme` property sets the scheme of what the browser draws itself, such as scrollbars and form controls. This package does not set it. Without `@k8ordo/ui`, declare it yourself next to your colors.',
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: '`light dark`と書くと、ブラウザが`prefers-color-scheme`で配色を選びます。OSがダークで訪問者がライトを選んでいると、スクロールバーやフォーム部品がダークで描かれ、選んだ配色とずれます。そのため、色と同じクラスで切り替えます。',
              en: 'With `light dark`, the browser picks the scheme from `prefers-color-scheme`. With the OS on dark and the visitor on light, scrollbars and form controls are drawn dark, against the visitor’s choice. Switch it with the same class as the colors.',
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: '`color-scheme`がクラスに従っていれば、`light-dark()`関数もクラスに従います。`color: light-dark(#1f1f1f, #f5f5f5)`のように、1つの宣言にライトとダークの値を書けます。',
              en: 'Once `color-scheme` follows the class, the `light-dark()` function does too. It takes the light and dark values in one declaration, as in `color: light-dark(#1f1f1f, #f5f5f5)`.',
            })}
          </Rich>
        </p>
      </DocSection>

      <DocSection
        id="theme-color"
        title={text({ ja: 'ブラウザのUIの色', en: 'The browser’s own UI' })}
      >
        <CodeBlock
          code={THEME_COLOR}
          lang="ts"
          marks={{ 2: 'highlight' }}
          title="src/color-scheme.ts"
        />
        <p>
          <Rich>
            {text({
              ja: 'アドレスバーやステータスバーの色は、`<meta name="theme-color">`で決まります。`media`で`prefers-color-scheme`を指定した`meta`はOSの設定に従い、訪問者の選択とずれます。',
              en: 'The address bar and the status bar take their color from `<meta name="theme-color">`. One whose `media` names a `prefers-color-scheme` follows the OS, not the visitor’s choice.',
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: '`defineColorScheme`の`themeColor`にライトとダークの色を書くと、`ColorSchemeScript`がクラスと同時に`theme-color`の`meta`を書きます。ハイドレーションのあとは、`ColorSchemeProvider`が選択に合わせて書き換えます。',
              en: 'Give `defineColorScheme`’s `themeColor` the light and dark colors, and `ColorSchemeScript` writes the `theme-color` `<meta>` along with the class. After hydration, `ColorSchemeProvider` updates them as the choice changes.',
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: "訪問者が配色を選んでいるか、既定値が`'light'`か`'dark'`なら、OSの設定にかかわらずその配色の色になります。既定値が`'system'`で何も選んでいない間は、配色ごとの`meta`がOSの設定に従います。",
              en: "Once the visitor chooses, or with a `'light'` or `'dark'` default, that scheme’s color applies whatever the OS says. With a `'system'` default and nothing chosen, a `<meta>` per scheme follows the OS.",
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: '色はスクリプトの文字列に入ります。ハッシュで許可するときの定義の渡し方は',
              en: 'The colors are written into the script. How to hand the definition over when allowing it by hash is covered in ',
            })}
          </Rich>
          <PageLink path="/:locale/color-scheme/csp" />
          <Rich>{text({ ja: 'を見てください。', en: '.' })}</Rich>
        </p>
        <Pitfall>
          <p>
            <Rich>
              {text({
                ja: 'ページでは`theme-color`の`meta`を書かないでください。Reactは`<meta>`をスタイルシートの後ろに書くので、スクリプトが書いた`meta`より後ろになり、使われません。',
                en: 'Do not render a `theme-color` `<meta>` of your own. React writes `<meta>` after the stylesheets, behind the ones the script wrote, so it never applies.',
              })}
            </Rich>
          </p>
        </Pitfall>
      </DocSection>

      <DocSection
        id="contrast"
        title={text({
          ja: 'OSのコントラストの設定',
          en: 'OS contrast settings',
        })}
      >
        <CodeBlock code={CONTRAST} lang="css" title="globals.css" />
        <p>
          <Rich>
            {text({
              ja: '`prefers-contrast: more`と`forced-colors: active`はOSの設定で、このパッケージは保存も切り替えもしません。自分のCSSで対応するときは、ライトとダークの両方に値を用意します。',
              en: '`prefers-contrast: more` and `forced-colors: active` are OS settings; this package neither stores nor toggles them. When your own CSS supports them, give values for both light and dark.',
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: '`@k8ordo/ui`のスタイルシートは、`@media (prefers-contrast: more)`の中の`:root`に、ハイコントラストの値を`light-dark()`の組で1回だけ書いています。組のどちらを使うかは、クラスから決まる`color-scheme`が選びます。そのため、ライトとダークのどちらを選んでいても効きます。詳しくは',
              en: '`@k8ordo/ui`’s stylesheet declares its high-contrast values once, on `:root` inside `@media (prefers-contrast: more)`, each as a `light-dark()` pair. The `color-scheme` set from the class picks one of the pair, so they apply in either scheme. See ',
            })}
          </Rich>
          <LocaleAnchor path="/:locale/ui/theming">
            {uiThemingLink}
          </LocaleAnchor>
          <Rich>
            {text({
              ja: 'の「ハイコントラスト」を見てください。',
              en: ' under “High contrast”.',
            })}
          </Rich>
        </p>
      </DocSection>
    </DocPage>
  );
}
