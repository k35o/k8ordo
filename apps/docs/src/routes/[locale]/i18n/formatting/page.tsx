import { text } from '@k8ordo/i18n';

import { Remark } from '../../../../components/aside';
import { CodeCard } from '../../../../components/code-card';
import { LearnPage, LearnSection } from '../../../../components/learn-page';
import { Rich } from '../../../../components/rich';

const DATE = `import { text } from '@k8ordo/i18n';

import { locales } from '../i18n';

export function Ordered({ date }: { date: Date }) {
  const day = locales
    .dateTimeFormat({ dateStyle: 'long' })
    .format(date);
  return <p>{text({ ja: \`\${day}に注文\`, en: \`Ordered on \${day}\` })}</p>;
}`;

const NUMBER = `import { locales } from '../i18n';

export function Price({ yen }: { yen: number }) {
  const price = locales
    .numberFormat({ style: 'currency', currency: 'JPY' })
    .format(yen);
  return <span>{price}</span>;
}`;

export default function I18nFormattingPage() {
  const dates = text({ ja: '日付', en: 'Dates' });
  const numbersAndPlurals = text({
    ja: '数と複数形',
    en: 'Numbers and plurals',
  });
  return (
    <LearnPage
      introduction={text({
        ja: '日付と数を、現在のロケールの書き方で表示します。',
        en: 'Write dates and numbers the way the current locale writes them.',
      })}
      path="/:locale/i18n/formatting"
    >
      <LearnSection id="date" title={dates}>
        <CodeCard
          code={DATE}
          lang="tsx"
          marks={[7]}
          title="src/components/ordered.tsx"
        />
        <p>
          <Rich>
            {text({
              ja: '`dateTimeFormat`は、現在のロケールの`Intl.DateTimeFormat`を返します。フックではないので、`text`を呼べる場所ならどこでも呼べます。',
              en: '`dateTimeFormat` returns `Intl.DateTimeFormat` for the current locale. It is not a hook, so it works wherever `text` does.',
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: '日付は、ロケールの定義に書いた`timeZone`の時間帯で表示します。`2026-12-09T20:00:00Z`の注文は、`/ja`では`Asia/Tokyo`の日付で「2026年12月10日に注文」と表示されます。`/en`では`UTC`の日付で、「Ordered on December 9, 2026」です。',
              en: 'Dates are written in the `timeZone` the set declares for the locale. An order at `2026-12-09T20:00:00Z` shows “2026年12月10日に注文” on `/ja`, in `Asia/Tokyo`, and “Ordered on December 9, 2026” on `/en`, in `UTC`.',
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: 'サーバーとブラウザが同じ時間帯で書くので、サーバーのHTMLとハイドレーション後の日付が食い違いません。`dateTimeFormat`に`timeZone`を渡すと、型エラーになります。',
              en: 'The server and the browser use the same zone, so the server’s HTML and the hydrated text show the same day. A `timeZone` option is a type error.',
            })}
          </Rich>
        </p>
        <Remark>
          <p>
            <Rich>
              {text({
                ja: 'ユーザーの端末の時間帯で時刻を表示するときは、その部分をブラウザだけでレンダーし、`Intl`を直接使います。',
                en: 'To show a time in the visitor’s own zone, render that part in the browser only and use `Intl` directly.',
              })}
            </Rich>
          </p>
        </Remark>
      </LearnSection>
      <LearnSection id="number" title={numbersAndPlurals}>
        <CodeCard
          code={NUMBER}
          lang="tsx"
          marks={[5]}
          title="src/components/price.tsx"
        />
        <p>
          <Rich>
            {text({
              ja: '`numberFormat`は、現在のロケールの`Intl.NumberFormat`を返します。`yen`が4800なら、`/ja`では全角の円記号で「￥4,800」、`/en`では「¥4,800」と表示されます。',
              en: '`numberFormat` returns `Intl.NumberFormat` for the current locale. With `yen` at 4800, `/ja` shows “￥4,800”, with a full-width yen sign, and `/en` shows “¥4,800”.',
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: '`pluralRules`と`relativeTimeFormat`、`listFormat`も、現在のロケールの`Intl`のオブジェクトを返します。`pluralRules().select(1)`は、`/en`では`one`、`/ja`では`other`です。',
              en: '`pluralRules`, `relativeTimeFormat` and `listFormat` return `Intl` objects for the current locale too. `pluralRules().select(1)` is `one` on `/en` and `other` on `/ja`.',
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: '同じロケールと設定のオブジェクトは使い回され、2回目からは作り直しません。`Intl.Collator`のように、ここに無い`Intl`のAPIには`locales.getLocale()`を渡します。',
              en: 'An object for the same locale and options is reused, never built twice. For an `Intl` API not listed here, such as `Intl.Collator`, pass `locales.getLocale()`.',
            })}
          </Rich>
        </p>
      </LearnSection>
    </LearnPage>
  );
}
