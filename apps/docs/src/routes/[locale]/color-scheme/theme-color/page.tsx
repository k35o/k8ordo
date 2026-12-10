import { text } from '@k8ordo/i18n';

import { Caution } from '../../../../components/aside';
import { CodeCard } from '../../../../components/code-card';
import { LearnPage, LearnSection } from '../../../../components/learn-page';
import { Rich } from '../../../../components/rich';

const THEME = `import { defineColorScheme } from '@k8ordo/color-scheme';

export const colorScheme = defineColorScheme({
  themeColor: { light: '#f3f4f6', dark: '#1f2933' },
});`;

const SYSTEM = `<meta
  name="theme-color"
  content="#f3f4f6"
  data-color-scheme="light"
  media="(prefers-color-scheme: light)"
/>
<meta
  name="theme-color"
  content="#1f2933"
  data-color-scheme="dark"
  media="(prefers-color-scheme: dark)"
/>`;

export default function ColorSchemeThemeColorPage() {
  const passingTheColours = text({
    ja: 'ライトとダークの色',
    en: 'Passing the colours',
  });
  const switchingTheMeta = text({
    ja: '`<meta>`の切り替え',
    en: 'Switching the `<meta>`',
  });
  return (
    <LearnPage
      introduction={text({
        ja: 'スマートフォンのアドレスバーなど、ブラウザのUIの色を選んだ配色に合わせます。',
        en: 'Match the colour of the browser’s own UI, such as a phone’s address bar, to the chosen scheme.',
      })}
      path="/:locale/color-scheme/theme-color"
    >
      <LearnSection id="color" title={passingTheColours}>
        <CodeCard
          code={THEME}
          lang="ts"
          marks={[4]}
          title="src/color-scheme.ts"
        />
        <p>
          <Rich>
            {text({
              ja: '`themeColor`にライトとダークの色を渡すと、スクリプトが`<head>`に`<meta name="theme-color">`を2つ書きます。',
              en: 'Pass light and dark colours to `themeColor`, and the script writes two `<meta name="theme-color">` into `<head>`.',
            })}
          </Rich>
        </p>
      </LearnSection>
      <LearnSection id="follow" title={switchingTheMeta}>
        <CodeCard code={SYSTEM} lang="html" marks={[5, 11]} />
        <p>
          <Rich>
            {text({
              ja: '何も選んでいないときは、それぞれの`media`は`prefers-color-scheme`のメディアクエリです。OSの設定が変わると、JavaScriptを待たずにブラウザが色を切り替えます。',
              en: 'While nothing is chosen, each `media` is a `prefers-color-scheme` query. When the OS setting changes, the browser switches colours without waiting for JavaScript.',
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: "ユーザーがダークを選ぶと、ダークの`<meta>`の`media`は`all`に、ライトの方は`not all`になります。`defaultPreference`が`'dark'`のときも同じです。",
              en: "When the visitor chooses dark, the dark `<meta>` gets `media` `all` and the light one `not all`. The same goes for a `defaultPreference` of `'dark'`.",
            })}
          </Rich>
        </p>
        <Caution>
          <p>
            <Rich>
              {text({
                ja: 'theme-colorの`<meta>`をアプリでも書くと、ブラウザはその中のどれかの色を使います。色は`themeColor`にだけ書きます。',
                en: 'With a theme-color `<meta>` of the app’s own, the browser picks one of them. Write the colours in `themeColor` alone.',
              })}
            </Rich>
          </p>
        </Caution>
      </LearnSection>
    </LearnPage>
  );
}
