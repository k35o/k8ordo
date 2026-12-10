import { text } from '@k8ordo/i18n';

import { Remark } from '../../../../components/aside';
import { CodeCard } from '../../../../components/code-card';
import { LearnPage, LearnSection } from '../../../../components/learn-page';
import { LocaleAnchor } from '../../../../components/locale-anchor';
import { InlineCode, Rich } from '../../../../components/rich';

const CLASS = `:root {
  --page: #ffffff;
  --text: #1f2933;
}

.dark {
  --page: #1f2933;
  --text: #f3f4f6;
}`;

const SCHEME = `:root {
  color-scheme: light;
}

.dark {
  color-scheme: dark;
}`;

const TAILWIND = `@import 'tailwindcss';

@custom-variant dark (&:where(.dark, .dark *));`;

export default function ColorSchemeStylingPage() {
  const stylingByTheClass = text({
    ja: 'クラスでの書き分け',
    en: 'Styling by the class',
  });
  const formControlsAndScrollbars = text({
    ja: 'フォームの部品とスクロールバー',
    en: 'Form controls and scrollbars',
  });
  const tailwindCss = text({ ja: 'Tailwind CSS', en: 'Tailwind CSS' });
  return (
    <LearnPage
      introduction={text({
        ja: '`<html>`の`dark`クラスに合わせて、色を書き分けます。',
        en: 'Write the colours for each scheme from the `dark` class on `<html>`.',
      })}
      path="/:locale/color-scheme/styling"
    >
      <LearnSection id="class" title={stylingByTheClass}>
        <CodeCard code={CLASS} lang="css" marks={[6]} title="src/styles.css" />
        <p>
          <Rich>
            {text({
              ja: 'ダークのときだけ、`<html>`に`dark`クラスが付きます。例では、`.dark`の中で`--page`と`--text`をダークの色にします。',
              en: 'Only in dark does `<html>` have the `dark` class. Here, `.dark` sets `--page` and `--text` to the dark colours.',
            })}
          </Rich>
        </p>
        <p>
          <LocaleAnchor path="/:locale/ui">
            <InlineCode>@k8ordo/ui</InlineCode>
          </LocaleAnchor>
          <Rich>
            {text({
              ja: 'のトークンも、このクラスで色が変わります。`@k8ordo/ui/styles.css`を読み込めば、コンポーネントもダークの色になります。',
              en: '’s tokens change with this class too. Load `@k8ordo/ui/styles.css`, and its components turn dark with the page.',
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
      <LearnSection id="scheme" title={formControlsAndScrollbars}>
        <CodeCard
          code={SCHEME}
          lang="css"
          marks={[2, 6]}
          title="src/styles.css"
        />
        <p>
          <Rich>
            {text({
              ja: 'CSSの`color-scheme`もクラスに合わせると、フォームの部品やスクロールバーもユーザーが選んだ配色になります。',
              en: 'Set the CSS `color-scheme` from the class too, and form controls and scrollbars follow the visitor’s choice.',
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: '`color-scheme: light dark`と書くと、ブラウザはOSの設定で配色を選びます。ユーザーがライトを選んでも、OSがダークならフォームの部品はダークになります。',
              en: 'With `color-scheme: light dark`, the browser picks by the OS setting. A visitor who chose light still gets dark form controls on a dark OS.',
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: '`@k8ordo/ui`のトークンのCSSは、`:root`に`color-scheme: light`を、`.dark`に`color-scheme: dark`を書いています。読み込んでいるときは、この指定は要りません。',
              en: '`@k8ordo/ui`’s token CSS already sets `color-scheme: light` on `:root` and `color-scheme: dark` on `.dark`, so an app that loads it needs no such rule.',
            })}
          </Rich>
        </p>
      </LearnSection>
      <LearnSection id="tailwind" title={tailwindCss}>
        <CodeCard
          code={TAILWIND}
          lang="css"
          marks={[3]}
          title="src/styles.css"
        />
        <p>
          <Rich>
            {text({
              ja: 'Tailwind CSS 4の`dark:`は、そのままでは`prefers-color-scheme`のメディアクエリで切り替わります。`@custom-variant`で、`dark`クラスで切り替わるバリアントに変えます。',
              en: 'Tailwind CSS 4’s `dark:` reads the OS setting by default. `@custom-variant` turns it into a variant that reads the `dark` class.',
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: '`@k8ordo/ui/tailwind.css`は、`dark`クラスで切り替わる`dark:`を宣言しています。読み込んでいるときは、この行は要りません。',
              en: '`@k8ordo/ui/tailwind.css` declares a `dark:` that reads the class, so an app that loads it needs no such line.',
            })}
          </Rich>
        </p>
      </LearnSection>
    </LearnPage>
  );
}
