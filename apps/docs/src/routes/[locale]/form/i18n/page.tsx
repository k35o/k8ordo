import { text } from '@k8ordo/i18n';

import { CodeCard } from '../../../../components/code-card';
import { LearnPage, LearnSection } from '../../../../components/learn-page';
import { LocaleAnchor } from '../../../../components/locale-anchor';
import { InlineCode, Rich } from '../../../../components/rich';

const LOCALE = `import { defineLocales } from '@k8ordo/i18n';

export const locales = defineLocales({
  locales: {
    ja: { timeZone: 'Asia/Tokyo', dir: 'ltr' },
    en: { timeZone: 'UTC', dir: 'ltr' },
  },
});`;

const REWORD = `import { en, registerMessages } from '@k8ordo/form/i18n';

registerMessages('en', {
  ...en,
  valueMissing: () => 'Required.',
});`;

export default function FormI18nPage() {
  const followingTheLocale = text({
    ja: 'ロケールごとの文言',
    en: 'Following the locale',
  });
  const rewording = text({ ja: '文言の言い換え', en: 'Rewording' });
  return (
    <LearnPage
      introduction={text({
        ja: 'エラーの組み込みの文言を、ページの言語に合わせたり、言い換えたりします。',
        en: 'Make the built-in error words follow the page’s language, or reword them.',
      })}
      path="/:locale/form/i18n"
    >
      <LearnSection id="locale" title={followingTheLocale}>
        <CodeCard code={LOCALE} lang="ts" title="src/i18n.ts" />
        <p>
          <Rich>
            {text({
              ja: '「入力してください」のような組み込みの文言は、',
              en: 'Without ',
            })}
          </Rich>
          <LocaleAnchor path="/:locale/i18n">
            <InlineCode>@k8ordo/i18n</InlineCode>
          </LocaleAnchor>
          <Rich>
            {text({
              ja: 'が無いと日本語になります。',
              en: ', the built-in words, such as the one for a missing value, are Japanese.',
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: '`@k8ordo/i18n`でロケールを定義すると、`/en`のようにURLの先頭にあるロケールの文言になります。`ja`と`en`の文言は最初から入っています。',
              en: 'Once the locales are defined with `@k8ordo/i18n`, the words follow the locale at the start of the URL, such as `/en`. `ja` and `en` ship built in.',
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: '英語だけのアプリは、`en`だけのロケールを定義します。',
              en: 'An English-only app defines `en` alone.',
            })}
          </Rich>
        </p>
      </LearnSection>
      <LearnSection id="reword" title={rewording}>
        <CodeCard
          code={REWORD}
          lang="ts"
          marks={[3, 4, 5]}
          title="src/i18n.ts"
        />
        <p>
          <Rich>
            {text({
              ja: '`registerMessages`で登録した辞書は、そのロケールの組み込みの辞書の代わりに使われます。一部の文言だけを変えるときは、組み込みの辞書を展開してから書き換えます。',
              en: 'A dictionary registered with `registerMessages` is used in place of the built-in one for that locale. To change only some words, spread the built-in dictionary and override them.',
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: '`@k8ordo/i18n`が無いアプリで言い換えるときは、`ja`の辞書を登録します。',
              en: 'Without `@k8ordo/i18n`, reword by registering `ja`.',
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: '登録は、`prepareForm`と`parseForm`より先にサーバーで読み込まれるモジュールに書きます。辞書を読むのはサーバーだけで、ブラウザでは読み込まなくても動きます。',
              en: 'Register in a module the server loads before `prepareForm` and `parseForm` run. Only the server reads the dictionaries, so the browser does not need it. Under ',
            })}
          </Rich>
          <LocaleAnchor path="/:locale/framework">
            <InlineCode>@k8ordo/framework</InlineCode>
          </LocaleAnchor>
          <Rich>
            {text({
              ja: 'では、`src/i18n.ts`がどのページよりも先に読み込まれます。',
              en: ', `src/i18n.ts` is loaded before any page.',
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: '`ja`と`en`以外のロケールでは、すべての制約の名前に文言を書いて登録します。登録していないロケールで文言が要ると、`prepareForm`と`parseForm`はエラーを投げます。',
              en: 'A locale other than `ja` and `en` is registered with words for every constraint name. A locale with no words makes `prepareForm` and `parseForm` throw when they need one.',
            })}
          </Rich>
        </p>
      </LearnSection>
    </LearnPage>
  );
}
