import { text } from '@k8ordo/i18n';

import { Remark } from '../../../../components/aside';
import { CodeCard } from '../../../../components/code-card';
import { LearnPage, LearnSection } from '../../../../components/learn-page';
import { LocaleAnchor } from '../../../../components/locale-anchor';
import { InlineCode, Rich } from '../../../../components/rich';

const SCHEME = `:root {
  color-scheme: light dark;
}

[data-color-scheme='light'] {
  color-scheme: light;
}

[data-color-scheme='dark'] {
  color-scheme: dark;
}

body {
  background-color: light-dark(#ffffff, #1f2933);
  color: light-dark(#1f2933, #f3f4f6);
}`;

const SELECTOR = `[data-color-scheme='dark'] .logo-light {
  display: none;
}

@media (prefers-color-scheme: dark) {
  :root:not([data-color-scheme='light']) .logo-light {
    display: none;
  }
}`;

const TAILWIND = `@import 'tailwindcss';

@custom-variant dark {
  &:where([data-color-scheme='dark'], [data-color-scheme='dark'] *) {
    @slot;
  }

  @media (prefers-color-scheme: dark) {
    &:where(:not([data-color-scheme='light'], [data-color-scheme='light'] *)) {
      @slot;
    }
  }
}`;

export default function ColorSchemeStylingPage() {
  const colorSchemeAndLightDark = text({
    ja: 'color-schemeとlight-dark()',
    en: 'color-scheme and light-dark()',
  });
  const notAColour = text({
    ja: '色ではない書き分け',
    en: 'Styling that is not a colour',
  });
  const tailwindCss = text({ ja: 'Tailwind CSS', en: 'Tailwind CSS' });
  return (
    <LearnPage
      introduction={text({
        ja: 'OSの設定と、`<html>`の`data-color-scheme`に合わせて、色を書き分けます。',
        en: 'Write the colours for each scheme from the OS setting and `data-color-scheme` on `<html>`.',
      })}
      path="/:locale/color-scheme/styling"
    >
      <LearnSection id="scheme" title={colorSchemeAndLightDark}>
        <CodeCard
          code={SCHEME}
          lang="css"
          marks={[2, 6, 10, 14, 15]}
          title="src/styles.css"
        />
        <p>
          <Rich>
            {text({
              ja: "`<html>`に`data-color-scheme`が付くのは、配色を固定したときだけです。値は`light`か`dark`です。ユーザーが選んでいなくて`defaultPreference`が`'system'`のときは属性が無く、OSの設定に従うのはCSSの役目です。",
              en: "`<html>` carries `data-color-scheme` only while a scheme is pinned, as `light` or `dark`. While the visitor has chosen nothing and `defaultPreference` is `'system'`, there is no attribute, and following the OS setting is the stylesheet’s job.",
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: '`:root`の`color-scheme`を`light dark`にすると、ブラウザはOSの設定で配色を選びます。属性に合わせて`color-scheme`を上書きすれば、ユーザーが選んだ配色が勝ちます。`light-dark()`で書いた色も、フォームの部品やスクロールバーも、どちらにも従います。',
              en: 'With `color-scheme: light dark` on `:root`, the browser picks by the OS setting, and overriding `color-scheme` under the attribute lets the visitor’s choice win. Colours written with `light-dark()`, form controls and scrollbars all follow either.',
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: 'JavaScriptが動かない訪問者にも、OSの設定どおりの配色で表示されます。',
              en: 'A visitor without JavaScript still sees the OS’s scheme.',
            })}
          </Rich>
        </p>
        <p>
          <LocaleAnchor path="/:locale/ui">
            <InlineCode>@k8ordo/ui</InlineCode>
          </LocaleAnchor>
          <Rich>
            {text({
              ja: 'のトークンも、この仕組みで色が変わります。`@k8ordo/ui/styles.css`を読み込んでいるときは、`color-scheme`の指定は要りません。',
              en: '’s tokens work this way too. An app that loads `@k8ordo/ui/styles.css` needs no `color-scheme` rule of its own.',
            })}
          </Rich>
        </p>
        <Remark>
          <p>
            <Rich>
              {text({
                ja: 'コントラストを上げる設定と強制カラーは、OSの設定です。このパッケージは保存しません。これらに合わせるスタイルは、どちらの配色でも`prefers-contrast`と`forced-colors`のメディアクエリで書きます。',
                en: 'More contrast and forced colors are OS settings, and this package does not store them. Style for them with the `prefers-contrast` and `forced-colors` media queries, in either scheme.',
              })}
            </Rich>
          </p>
        </Remark>
      </LearnSection>
      <LearnSection id="selector" title={notAColour}>
        <CodeCard
          code={SELECTOR}
          lang="css"
          marks={[1, 5, 6]}
          title="src/styles.css"
        />
        <p>
          <Rich>
            {text({
              ja: '色ではないもの、たとえば配色ごとに違うロゴは、属性と`prefers-color-scheme`の両方を読みます。ダークに固定したときと、何も固定せずにOSがダークのときがダークです。',
              en: 'What is not a colour, such as a logo drawn for each scheme, reads both the attribute and `prefers-color-scheme`. It is dark when dark is pinned, and when nothing is pinned and the OS is dark.',
            })}
          </Rich>
        </p>
      </LearnSection>
      <LearnSection id="tailwind" title={tailwindCss}>
        <CodeCard
          code={TAILWIND}
          lang="css"
          marks={[3, 4, 8, 9]}
          title="src/styles.css"
        />
        <p>
          <Rich>
            {text({
              ja: 'Tailwind CSS 4の`dark:`は、そのままでは`prefers-color-scheme`だけを読み、ユーザーが選んだ配色を読みません。`@custom-variant`で、属性とOSの設定の両方を読むバリアントに変えます。',
              en: 'Tailwind CSS 4’s `dark:` reads only `prefers-color-scheme` by default, never the visitor’s choice. `@custom-variant` turns it into a variant that reads both the attribute and the OS setting.',
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: '`@k8ordo/ui/tailwind.css`は、同じように両方を読む`dark:`と`light:`を宣言しています。読み込んでいるときは、この指定は要りません。',
              en: '`@k8ordo/ui/tailwind.css` declares a `dark:` and a `light:` that read both, so an app that loads it needs no such rule.',
            })}
          </Rich>
        </p>
      </LearnSection>
    </LearnPage>
  );
}
