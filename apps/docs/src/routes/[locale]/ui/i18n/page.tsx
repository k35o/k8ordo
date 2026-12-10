import { text } from '@k8ordo/i18n';

import { CodeCard } from '../../../../components/code-card';
import { LearnPage, LearnSection } from '../../../../components/learn-page';
import { LocaleAnchor } from '../../../../components/locale-anchor';
import { ReferenceAnchor } from '../../../../components/reference-anchor';
import { InlineCode, Rich } from '../../../../components/rich';

const LOCALE = `import { defineLocales } from '@k8ordo/i18n';

export const locales = defineLocales({
  locales: {
    ja: { timeZone: 'Asia/Tokyo', dir: 'ltr' },
    en: { timeZone: 'UTC', dir: 'ltr' },
  },
});`;

const REWORD = `import { en, registerMessages } from '@k8ordo/ui/i18n';

registerMessages('en', { ...en, close: 'Dismiss' });`;

export default function UiI18nPage() {
  const followingTheLocale = text({
    ja: 'ロケールごとの文言',
    en: 'Following the locale',
  });
  const rewording = text({ ja: '文言の言い換え', en: 'Rewording' });
  return (
    <LearnPage
      introduction={text({
        ja: 'コンポーネントに組み込まれた文言を、ページの言語に合わせたり、言い換えたりします。',
        en: 'Match the words built into the components to the page’s language, or reword them.',
      })}
      path="/:locale/ui/i18n"
    >
      <LearnSection id="locale" title={followingTheLocale}>
        <CodeCard code={LOCALE} lang="ts" title="src/i18n.ts" />
        <p>
          <Rich>
            {text({
              ja: '「閉じる」や「必須」のような組み込みの文言は、',
              en: 'Without ',
            })}
          </Rich>
          <LocaleAnchor path="/:locale/i18n">
            <InlineCode>@k8ordo/i18n</InlineCode>
          </LocaleAnchor>
          <Rich>
            {text({
              ja: 'が無いと日本語になります。',
              en: ', the built-in words, such as a close button’s label, are Japanese.',
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: '`@k8ordo/i18n`でロケールを定義すると、`/en`のようにURLの先頭にあるロケールの文言になります。先頭にロケールが無いURLでは、デフォルトのロケールの文言です。`ja`と`en`の文言は最初から入っています。',
              en: 'Once the locales are defined with `@k8ordo/i18n`, the words follow the locale at the start of the URL, such as `/en`. A URL that starts with no locale gets the default locale’s words. `ja` and `en` ship built in.',
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: 'ロケールを定義するモジュールは、ブラウザでもimportします。importしないと、ブラウザでは文言が日本語になり、サーバーが返したHTMLと食い違います。',
              en: 'Load the module that defines the locales in the browser too. Without it, the browser shows the words in Japanese, which disagrees with the server’s HTML. Under ',
            })}
          </Rich>
          <LocaleAnchor path="/:locale/framework">
            <InlineCode>@k8ordo/framework</InlineCode>
          </LocaleAnchor>
          <Rich>
            {text({
              ja: 'では、`src/i18n.ts`がブラウザでもレンダーの前にimportされます。',
              en: ', `src/i18n.ts` is loaded in the browser before anything renders.',
            })}
          </Rich>
        </p>
      </LearnSection>
      <LearnSection id="reword" title={rewording}>
        <CodeCard code={REWORD} lang="ts" title="src/i18n.ts" />
        <p>
          <Rich>
            {text({
              ja: '`registerMessages`で登録した辞書は、そのロケールの組み込みの辞書の代わりに使われます。一部のキーだけを変えるときは、組み込みの辞書を展開してから書き換えます。',
              en: 'A dictionary registered with `registerMessages` is used in place of the built-in one for that locale. To change only some keys, spread the built-in dictionary and override them.',
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: '`@k8ordo/i18n`が無いアプリで言い換えるときは、`ja`の辞書を登録します。`ja`と`en`以外のロケールでは、すべてのキーを書いて登録します。',
              en: 'Without `@k8ordo/i18n`, reword by registering `ja`. A locale other than `ja` and `en` is registered with every key. ',
            })}
          </Rich>
          <ReferenceAnchor
            hash="i18n-message-dictionary"
            path="/:locale/ui/reference/:topic"
            topic="components"
          >
            {text({
              ja: 'キーの一覧はリファレンスにあります。',
              en: 'The keys are listed in the reference.',
            })}
          </ReferenceAnchor>
        </p>
        <p>
          <Rich>
            {text({
              ja: '`Spinner`の`label`のように、コンポーネントにpropsで渡した文言は、どの辞書よりも優先されます。',
              en: 'Wording passed to a component as a prop, such as `Spinner`’s `label`, wins over any dictionary.',
            })}
          </Rich>
        </p>
      </LearnSection>
    </LearnPage>
  );
}
