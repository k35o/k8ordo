import { text } from '@k8ordo/i18n';

import { CodeCard } from '../../../../components/code-card';
import { LearnPage, LearnSection } from '../../../../components/learn-page';
import { Rich } from '../../../../components/rich';

const LAYERS = `@layer properties, theme, base, components, utilities;`;

const READ = `.panel {
  border-radius: var(--radius-xl);
  background-color: var(--color-bg-raised);
  color: var(--color-fg-mute);
  padding: calc(var(--spacing) * 6);
}`;

const OVERRIDE = `@import '@k8ordo/ui/styles.css';

:root {
  --color-primary-bg: light-dark(
    oklch(52% 0.12 180),
    oklch(72% 0.1 180)
  );
}`;

const TAILWIND = `@import 'tailwindcss';
@import '@k8ordo/ui/tailwind.css';`;

export default function UiStylingPage() {
  const layersTitle = text({ ja: 'レイヤー', en: 'Layers' });
  const readingTokens = text({ ja: 'トークンの参照', en: 'Reading tokens' });
  const changingTokens = text({
    ja: 'トークンの変更',
    en: 'Changing tokens',
  });
  const tailwindCss = text({ ja: 'Tailwind CSS', en: 'Tailwind CSS' });
  return (
    <LearnPage
      introduction={text({
        ja: 'アプリからも、CSS変数やTailwind\u00A0CSSでトークンを参照できます。',
        en: 'Your app can reference the tokens too, as CSS variables or through Tailwind CSS.',
      })}
      path="/:locale/ui/styling"
    >
      <LearnSection id="layers" title={layersTitle}>
        <CodeCard code={LAYERS} lang="css" title="@k8ordo/ui/styles.css" />
        <p>
          <Rich>
            {text({
              ja: 'ライブラリのCSSは、どれもこのレイヤーの中にあります。`base`にはリセットとページ全体のスタイル、`components`には各コンポーネントのスタイルが入ります。',
              en: 'All of the library’s CSS sits in these layers: the reset and the page-wide styles in `base`, and each component’s styles in `components`.',
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: 'レイヤーの外に書いたアプリのCSSは、どのレイヤーよりも優先されます。',
              en: 'Your CSS outside any layer wins over every layer.',
            })}
          </Rich>
        </p>
      </LearnSection>
      <LearnSection id="read" title={readingTokens}>
        <CodeCard code={READ} lang="css" title="panel.module.css" />
        <p>
          <Rich>
            {text({
              ja: 'トークンは`:root`のカスタムプロパティです。アプリのCSSも、値を直接書かずにトークンを読みます。',
              en: 'The tokens are custom properties at `:root`. Your CSS reads them too, rather than raw values.',
            })}
          </Rich>
        </p>
      </LearnSection>
      <LearnSection id="override" title={changingTokens}>
        <CodeCard
          code={OVERRIDE}
          lang="css"
          marks={[3, 4, 5, 6, 7, 8]}
          title="src/app.css"
        />
        <p>
          <Rich>
            {text({
              ja: 'トークンを変えることは、おすすめしません。見た目がライブラリのデザインから外れ、コントラストなどのアクセシビリティが崩れるおそれもあります。',
              en: 'Changing the tokens is not recommended: the look leaves the library’s design, and accessibility such as contrast may break.',
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: 'トークンはレイヤーの外にあるので、`styles.css`の後に`:root`で宣言し直すと変わります。',
              en: 'The tokens are outside any layer, so declaring one again at `:root` after `styles.css` changes it.',
            })}
          </Rich>
        </p>
      </LearnSection>
      <LearnSection id="tailwind" title={tailwindCss}>
        <CodeCard code={TAILWIND} lang="css" title="src/app.css" />
        <p>
          <Rich>
            {text({
              ja: 'Tailwind\u00A0CSS\u00A04では、`styles.css`の代わりに、Tailwindの後で`tailwind.css`を読み込みます。',
              en: 'With Tailwind CSS 4, import `tailwind.css` after Tailwind, in place of `styles.css`.',
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: '`bg-bg-base`や`p-6`のようなユーティリティが、トークンを読みます。',
              en: 'Utilities such as `bg-bg-base` and `p-6` read the tokens.',
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: '色や影、文字の大きさのようなテーマは、トークンに置き換わります。`bg-red-500`や`text-base`など、デフォルトのテーマにあるユーティリティは使えません。',
              en: 'Theme values such as colors, shadows and font sizes are replaced by the tokens. Utilities from Tailwind CSS’s default theme, such as `bg-red-500` and `text-base`, no longer exist.',
            })}
          </Rich>
        </p>
      </LearnSection>
    </LearnPage>
  );
}
