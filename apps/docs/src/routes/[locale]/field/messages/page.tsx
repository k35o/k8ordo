import { text } from '@k8ordo/i18n';

import { CodeCard } from '../../../../components/code-card';
import { LearnPage, LearnSection } from '../../../../components/learn-page';
import { LocaleAnchor } from '../../../../components/locale-anchor';
import { InlineCode, Rich } from '../../../../components/rich';

const FLAGS = `const page = field.integer({
  min: 1,
  messages: {
    rangeUnderflow: 'Pick page 1 or later',
    badInput: 'Enter a number',
  },
});`;

const LOCALE = `import { field } from '@k8ordo/field';
import { text } from '@k8ordo/i18n';

const page = field.integer({
  min: 1,
  messages: {
    rangeUnderflow: () =>
      text({
        ja: '1以上のページを選んでください',
        en: 'Pick page 1 or later',
      }),
  },
});`;

export default function FieldMessagesPage() {
  const wordsByRefusal = text({ ja: '理由ごとの文言', en: 'Words by refusal' });
  const followingTheLanguage = text({
    ja: '言語ごとの文言',
    en: 'Following the language',
  });
  return (
    <LearnPage
      introduction={text({
        ja: 'フォームが見せるエラーの文言を、理由ごとに宣言に書きます。',
        en: 'Write the words a form shows into the declaration, one per refusal.',
      })}
      path="/:locale/field/messages"
    >
      <LearnSection id="flag" title={wordsByRefusal}>
        <CodeCard code={FLAGS} lang="ts" marks={[4, 5]} />
        <p>
          <Rich>
            {text({
              ja: '`messages`には、エラーの理由の名前ごとに文言を書きます。リストの数を確かめる`tooFew`と`tooMany`のほかは、ブラウザの`ValidityState`と同じ名前です。',
              en: '`messages` holds the words for each refusal, by name. Apart from `tooFew` and `tooMany`, which count a list’s items, the names are those of the browser’s `ValidityState`.',
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: '書かなかった理由には、',
              en: 'A refusal left out here gets ',
            })}
          </Rich>
          <LocaleAnchor path="/:locale/form">
            <InlineCode>@k8ordo/form</InlineCode>
          </LocaleAnchor>
          <Rich>
            {text({
              ja: 'の組み込みの文言か、登録した辞書の文言を使います。',
              en: '’s built-in words, or those of a dictionary you registered.',
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: '`messages`を書けるのは、フォームのフィールドと、ページstateの`url`だけです。`url`の宣言で作ったGETのフォームが、その文言を見せます。localStorageに保存するstateや、パスのパラメータの宣言に書くと、エラーになります。',
              en: 'Only a form’s fields and a page state’s `url` take `messages`; a GET form built from the `url` declaration shows them. A state kept in localStorage, or a route’s params, refuses them with an error.',
            })}
          </Rich>
        </p>
      </LearnSection>
      <LearnSection id="locale" title={followingTheLanguage}>
        <CodeCard code={LOCALE} lang="ts" marks={[7, 8]} />
        <p>
          <Rich>
            {text({
              ja: '文言には、文字列の代わりに関数も渡せます。関数は、文言を見せるときに呼ばれます。',
              en: 'A function can stand in for a string. It is called where the words are shown.',
            })}
          </Rich>
        </p>
        <p>
          <LocaleAnchor path="/:locale/i18n">
            <InlineCode>@k8ordo/i18n</InlineCode>
          </LocaleAnchor>
          <Rich>
            {text({
              ja: 'の`text`を呼ぶ関数を渡すと、文言を見せるときのロケールで文言を選びます。',
              en: '’s `text` inside the function picks the words for the locale current where they are shown.',
            })}
          </Rich>
        </p>
      </LearnSection>
    </LearnPage>
  );
}
