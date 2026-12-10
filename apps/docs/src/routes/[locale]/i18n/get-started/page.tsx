import { text } from '@k8ordo/i18n';

import { Remark, TryIt } from '../../../../components/aside';
import { CodeCard } from '../../../../components/code-card';
import {
  getStartedIntroduction,
  PackageInstall,
} from '../../../../components/install';
import { LearnPage, LearnSection } from '../../../../components/learn-page';
import { LocaleAnchor } from '../../../../components/locale-anchor';
import { PageLink } from '../../../../components/page-link';
import { InlineCode, Rich } from '../../../../components/rich';
import { LocaleSwitch } from '../../../../demos/i18n/get-started/locale-switch';

const DEFINE = `import { defineLocales } from '@k8ordo/i18n';

export const locales = defineLocales({
  locales: {
    ja: { timeZone: 'Asia/Tokyo', dir: 'ltr' },
    en: { timeZone: 'UTC', dir: 'ltr' },
  },
});`;

const TEXT = `import { text } from '@k8ordo/i18n';

export default function Page() {
  return <h1>{text({ ja: 'ホーム', en: 'Home' })}</h1>;
}`;

export default function I18nGetStartedPage() {
  return (
    <LearnPage
      introduction={getStartedIntroduction('@k8ordo/i18n')}
      path="/:locale/i18n/get-started"
    >
      <LearnSection
        id="install"
        title={text({ ja: 'インストール', en: 'Install' })}
      >
        <PackageInstall name="@k8ordo/i18n" />
        <p>
          <LocaleAnchor path="/:locale/field">
            <InlineCode>@k8ordo/field</InlineCode>
          </LocaleAnchor>
          <Rich>
            {text({
              ja: 'は、パスの`[locale]`の読み方を宣言する`locales.params`に使います。',
              en: ' declares how the `[locale]` segment is read, in `locales.params`.',
            })}
          </Rich>
        </p>
      </LearnSection>
      <LearnSection
        id="define"
        title={text({
          ja: 'ロケールを定義する',
          en: 'Define the locales',
        })}
      >
        <CodeCard code={DEFINE} lang="ts" marks={[3, 5]} title="src/i18n.ts" />
        <p>
          <Rich>
            {text({
              ja: '`src/i18n.ts`で`defineLocales`を呼び、`locales`という名前でexportします。最初に書いた`ja`が、デフォルトのロケールです。',
              en: 'Call `defineLocales` in `src/i18n.ts` and export it as `locales`. The first locale, `ja`, is the default.',
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: '`timeZone`は、そのロケールで日付を書く時間帯です。`dir`は`<html dir>`に入れる値です。どちらも省けません。',
              en: '`timeZone` is the zone that locale’s dates are written in, and `dir` is the value for `<html dir>`. Neither can be left out.',
            })}
          </Rich>
        </p>
        <p>
          <LocaleAnchor path="/:locale/framework">
            <InlineCode>@k8ordo/framework</InlineCode>
          </LocaleAnchor>
          <Rich>
            {text({
              ja: 'は、このファイルを読み、`text`の引数を確かめる型を生成します。パスの`[locale]`の値は、現在のロケールになります。',
              en: ' reads this file and generates the type that checks every `text` call. The value of the `[locale]` segment becomes the current locale.',
            })}
          </Rich>
        </p>
        <Remark>
          <p>
            <Rich>
              {text({
                ja: 'フレームワークを使わないアプリでは、`text`の型を決める`Register`を`src/i18n.ts`に書きます。`src/i18n.ts`は、サーバーとブラウザのどちらでも、`text`より先にimportします。Next.jsのアプリでの書き方は、',
                en: 'Without the framework, the application writes the `Register` that types `text` into `src/i18n.ts`, and imports that file before any `text` call on both the server and the browser. For Next.js, see ',
              })}
            </Rich>
            <PageLink path="/:locale/i18n/nextjs" />
            <Rich>
              {text({
                ja: 'のページにあります。',
                en: '.',
              })}
            </Rich>
          </p>
        </Remark>
      </LearnSection>
      <LearnSection
        id="text"
        title={text({
          ja: '文言を書く',
          en: 'Write the text',
        })}
      >
        <CodeCard
          code={TEXT}
          lang="tsx"
          marks={[4]}
          title="src/routes/[locale]/page.tsx"
        />
        <p>
          <Rich>
            {text({
              ja: '`text`には、ロケールごとの文言を渡します。`/ja`ではホーム、`/en`ではHomeと表示され、`/fr`は404になります。',
              en: 'Pass `text` the words for every locale. `/ja` shows ホーム, `/en` shows Home, and `/fr` is a 404.',
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: '文言は、それを表示するコンポーネントの中に書きます。どれかのロケールが欠けていると、型エラーになります。',
              en: 'Write the words in the component that shows them. A missing locale is a type error.',
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: 'Client Componentでも、同じように呼べます。Providerもフックも要りません。',
              en: 'A Client Component calls it the same way, with no provider and no hook.',
            })}
          </Rich>
        </p>
      </LearnSection>
      <TryIt
        steps={[
          text({
            ja: '`en`を押すと、URLが`/en/i18n/get-started`に変わり、ページ全体が英語になります。',
            en: 'Press `en`. The URL becomes `/en/i18n/get-started`, and the whole page turns English.',
          }),
        ]}
        title={text({
          ja: 'このサイトの言語',
          en: 'This site’s language',
        })}
      >
        <LocaleSwitch />
      </TryIt>
    </LearnPage>
  );
}
