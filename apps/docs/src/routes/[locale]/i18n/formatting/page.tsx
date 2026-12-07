import { text } from '@k8ordo/i18n';

import { Note } from '../../../../components/callout';
import { CodeBlock } from '../../../../components/code-block';
import { DocPage, DocSection } from '../../../../components/doc-page';
import { PageLink } from '../../../../components/page-link';
import { Playground } from '../../../../components/playground';
import { Rich } from '../../../../components/rich';
import { TimeZoneDemo } from '../../../../demos/i18n/formatting/time-zone-demo';

const PRICE = `import { locales } from '../i18n';

export function Price({ amount }: { amount: number }) {
  const yen = locales.numberFormat({
    style: 'currency',
    currency: 'JPY',
  });
  return <span>{yen.format(amount)}</span>;
}`;

const PUBLISHED_AT = `import { locales } from '../i18n';

export function PublishedAt({ date }: { date: Date }) {
  return (
    <time dateTime={date.toISOString()}>
      {locales.dateTimeFormat({ dateStyle: 'medium' }).format(date)}
    </time>
  );
}`;

const CART = `import { text } from '@k8ordo/i18n';

import { locales } from '../i18n';

type Props = { count: number; updated: Date };

export function CartSummary({ count, updated }: Props) {
  const one = locales.pluralRules().select(count) === 'one';
  const date = locales
    .dateTimeFormat({ dateStyle: 'long' })
    .format(updated);

  return (
    <div>
      <p>
        {text({
          ja: \`\${String(count)}件\`,
          en: one ? '1 item' : \`\${String(count)} items\`,
        })}
      </p>
      <p>{text({ ja: \`\${date}に更新\`, en: \`Updated \${date}\` })}</p>
    </div>
  );
}`;

export default function I18nFormattingPage() {
  return (
    <DocPage
      introduction={text({
        ja: '複数形や日付、数値の書式には`Intl`をそのまま使います。ロケールの集合が、今のロケールに合わせた`Intl`のオブジェクトを返します。',
        en: 'Plurals, dates and numbers are formatted with `Intl` itself. The locale set returns the `Intl` object for the current locale.',
      })}
      path="/:locale/i18n/formatting"
    >
      <DocSection
        id="intl"
        title={text({ ja: '`Intl`を返すメンバー', en: '`Intl` members' })}
      >
        <CodeBlock
          callouts={{
            4: text({
              ja: '今のロケールの`Intl.NumberFormat`',
              en: '`Intl.NumberFormat` for the current locale',
            }),
          }}
          code={PRICE}
          lang="tsx"
          marks={{ 4: 'highlight' }}
          title="src/components/price.tsx"
        />
        <p>
          <Rich>
            {text({
              ja: 'そのメンバーは次の5つです。どれもフックではないので、Server ComponentでもClient Componentでも呼べます。',
              en: 'There are five such members. None is a hook, so they work in both Server Components and Client Components.',
            })}
          </Rich>
        </p>
        <ul>
          {[
            text({
              ja: '`dateTimeFormat(options?)`：`Intl.DateTimeFormat`',
              en: '`dateTimeFormat(options?)`: `Intl.DateTimeFormat`',
            }),
            text({
              ja: '`numberFormat(options?)`：`Intl.NumberFormat`',
              en: '`numberFormat(options?)`: `Intl.NumberFormat`',
            }),
            text({
              ja: '`relativeTimeFormat(options?)`：`Intl.RelativeTimeFormat`',
              en: '`relativeTimeFormat(options?)`: `Intl.RelativeTimeFormat`',
            }),
            text({
              ja: '`pluralRules(options?)`：`Intl.PluralRules`',
              en: '`pluralRules(options?)`: `Intl.PluralRules`',
            }),
            text({
              ja: '`listFormat(options?)`：`Intl.ListFormat`',
              en: '`listFormat(options?)`: `Intl.ListFormat`',
            }),
          ].map((item) => (
            <li key={item}>
              <Rich>{item}</Rich>
            </li>
          ))}
        </ul>
        <p>
          <Rich>
            {text({
              ja: '`Intl`のオブジェクトをそのまま返すので、`format`や`formatToParts`、`formatRange`も使えます。オプションも`Intl`のものを渡します。',
              en: 'Each returns the `Intl` object itself, so `format`, `formatToParts` and `formatRange` are all available. The options are `Intl`’s own, too.',
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: 'ここに無い`Intl.Collator`や`Intl.DisplayNames`は、`locales.getLocale()`のタグを渡して自分で作ります。',
              en: 'For an `Intl` API not listed here, such as `Intl.Collator` or `Intl.DisplayNames`, pass the tag from `locales.getLocale()` and make it yourself.',
            })}
          </Rich>
        </p>
      </DocSection>

      <DocSection id="dates" title={text({ ja: '日付', en: 'Dates' })}>
        <CodeBlock
          callouts={{
            6: text({
              ja: 'ロケールの`timeZone`で表示する',
              en: 'Shown in the locale’s `timeZone`',
            }),
          }}
          code={PUBLISHED_AT}
          lang="tsx"
          marks={{ 6: 'highlight' }}
          title="src/components/published-at.tsx"
        />
        <p>
          <Rich>
            {text({
              ja: '`dateTimeFormat`は、ロケールに定義した`timeZone`で日付を表示します。実行環境のタイムゾーンは使いません。サーバーのHTMLとブラウザでの描画で、日付をそろえるためです。',
              en: '`dateTimeFormat` shows a date in the `timeZone` the locale defines, never in the runtime’s own zone. That keeps the date the same in the server’s HTML and in the browser’s render.',
            })}
          </Rich>
          <Rich>
            {text({
              ja: 'ロケールごとのタイムゾーンの決め方は、',
              en: ' Choosing each locale’s time zone is covered under “Time zone” on the ',
            })}
          </Rich>
          <PageLink path="/:locale/i18n/locales" />
          <Rich>
            {text({
              ja: 'のページの「タイムゾーン」を見てください。',
              en: ' page.',
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: 'オプションの型は`timeZone`を受け付けません。`as`で型を通しても、ロケールの`timeZone`で上書きされます。',
              en: 'The options type does not accept `timeZone`. One forced through with `as` is overridden by the locale’s `timeZone`.',
            })}
          </Rich>
        </p>
        <Note>
          <p>
            <Rich>
              {text({
                ja: '訪問者のタイムゾーンでの時刻や、今からの相対時間は、サーバーとブラウザで表示が食い違うことがあります。こうした表示は`Intl`を直接使い、ブラウザだけで描画する部分に置きます。',
                en: 'A time in the visitor’s own zone, or a time relative to now, can differ between the server and the browser. Use `Intl` directly for those, in a part that renders only in the browser.',
              })}
            </Rich>
          </p>
        </Note>
      </DocSection>

      <Playground
        description={text({
          ja: '同じ瞬間（協定世界時の2026年3月5日15時30分）を、ロケールの`timeZone`とブラウザのタイムゾーンで表示して比べます。',
          en: 'One instant, 15:30 UTC on 5 March 2026, shown in the locale’s `timeZone` and in the browser’s time zone.',
        })}
        id="demo"
        steps={[
          text({
            ja: '上の行は、このページのロケールの`timeZone`で表示します。このサイトの`locales`は、`ja`を`Asia/Tokyo`、`en`を`UTC`で定義しています。日本語のページは3月6日、英語のページは3月5日になります。',
            en: 'The first row is shown in the page locale’s `timeZone`. This site defines `ja` as `Asia/Tokyo` and `en` as `UTC`, so the Japanese page shows 6 March and the English page 5 March.',
          }),
          text({
            ja: '下の行は、ブラウザで描画したあとに、このブラウザのタイムゾーンで表示します。ページのタイムゾーンと違えば、時刻や日付が上の行と食い違います。',
            en: 'The second row appears once the browser has rendered, in this browser’s time zone. If that differs from the page’s, the time or the date disagrees with the first row.',
          }),
          text({
            ja: 'ヘッダーの言語の切り替えで別の言語を選ぶと、上の行のタイムゾーンと日付が変わります。下の行のタイムゾーンは変わりません。',
            en: 'Pick the other language in the header. The first row’s time zone and date change; the second row’s do not.',
          }),
        ]}
        title={text({ ja: 'タイムゾーンのデモ', en: 'Time zone demo' })}
      >
        <TimeZoneDemo />
      </Playground>

      <DocSection
        id="in-text"
        title={text({
          ja: '文言の中の複数形と日付',
          en: 'Plurals and dates in text',
        })}
      >
        <CodeBlock
          callouts={{
            8: text({
              ja: '英語の複数形を`Intl.PluralRules`で選ぶ',
              en: 'Picks the English plural with `Intl.PluralRules`',
            }),
          }}
          code={CART}
          lang="tsx"
          marks={{ 8: 'highlight', 10: 'highlight', 18: 'highlight' }}
          title="src/components/cart-summary.tsx"
        />
        <p>
          <Rich>
            {text({
              ja: '複数形や日付は、コンポーネントの中で`Intl`を使って文字列にし、文言に書き込みます。`Intl`のメンバーも`text`と同じく今のロケールを読むので、値と文言のロケールはそろいます。',
              en: 'Turn plurals and dates into strings with `Intl` in the component, then write them into the text. The `Intl` members read the current locale as `text` does, so the values and the text are in the same locale.',
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: '英語の`pluralRules().select(1)`は`one`を返します。日本語では数にかかわらず`other`を返すので、日本語の文は1つで済みます。',
              en: 'In English, `pluralRules().select(1)` returns `one`. In Japanese it returns `other` for every number, so one Japanese form is enough.',
            })}
          </Rich>
        </p>
      </DocSection>

      <DocSection
        id="cache"
        title={text({ ja: 'オブジェクトの再利用', en: 'Object reuse' })}
      >
        <p>
          <Rich>
            {text({
              ja: '`Intl`のオブジェクトは、ロケールとオプションの組ごとに1つだけ作られ、2回目からは同じものを返します。描画のたびに呼んでかまいません。',
              en: 'One `Intl` object is made per locale and options, and the same one is returned after that, so calling it on every render is fine.',
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: 'オプションはJSONの文字列にして、キャッシュのキーにします。同じオプションを違う順に書くと2つ作られますが、結果は変わりません。',
              en: 'Options are keyed by their JSON string. The same options in another order make a second object, but never a different result.',
            })}
          </Rich>
        </p>
      </DocSection>
    </DocPage>
  );
}
