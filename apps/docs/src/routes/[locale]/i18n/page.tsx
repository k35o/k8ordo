import { text } from '@k8ordo/i18n';

import { CodeCard } from '../../../components/code-card';
import { CodeToggle } from '../../../components/code-toggle';
import { codeLines } from '../../../components/code-tokens';
import {
  LandingSection,
  PackageLanding,
} from '../../../components/package-landing';
import { I18nDemo } from '../../../demos/i18n/i18n-demo';
import type { Order } from '../../../demos/i18n/i18n-demo';
import { locales } from '../../../i18n';

const DEFINE = `import { defineLocales } from '@k8ordo/i18n';

export const locales = defineLocales({
  locales: {
    ja: { timeZone: 'Asia/Tokyo', dir: 'ltr' },
    en: { timeZone: 'UTC', dir: 'ltr' },
  },
});`;

const BEFORE = `const dictionary = {
  ja: { 'order.title': '注文の確認' },
  en: { 'order.title': 'Review your order' },
};

function OrderTitle() {
  const t = useTranslation();
  return <h1>{t('order.title')}</h1>;
}`;

const DEMO = `<h1>{text({ ja: '注文の確認', en: 'Review your order' })}</h1>
<p>{text({ ja: \`\${count}点\`, en: \`\${count} items\` })}</p>`;

const AFTER = `function OrderTitle() {
  return <h1>{text({ ja: '注文の確認', en: 'Review your order' })}</h1>;
}`;

const SHIP_SERVER = `export function OrderTitle() {
  return <h1>{text({ ja: '注文の確認', en: 'Review your order' })}</h1>;
}`;

const SHIP_CLIENT = `'use client';

export function PayButton() {
  return <button>{text({ ja: '支払う', en: 'Pay' })}</button>;
}`;

export default async function I18nPage() {
  const comparedWithTheCode = text({
    ja: 'これまでのコードと比べる',
    en: 'Compared with the code before',
  });
  const whatTheBrowserReceives = text({
    ja: 'ブラウザに送る文言',
    en: 'What the browser receives',
  });
  // ブラウザでは URL がロケールなので、ほかのロケールの文言は作れない。日付と
  // 金額の書式も ICU の版でエンジンごとに綴りが違い、ハイドレーションが食い違う。
  // そのため両方のロケールの注文をサーバーで作り、文字列で渡す
  const orders = Object.fromEntries(
    locales.all.map((locale) => [
      locale,
      locales.run(locale, () => {
        const date = locales
          .dateTimeFormat({ dateStyle: 'medium', timeStyle: 'short' })
          .format(new Date('2026-12-05T23:30:00Z'));
        return {
          title: text({ ja: '注文の確認', en: 'Review your order' }),
          ordered: text({ ja: `${date}に注文`, en: `Ordered on ${date}` }),
          items: text({ ja: '3点', en: '3 items' }),
          total: locales
            .numberFormat({ style: 'currency', currency: 'JPY' })
            .format(4800),
        };
      }),
    ]),
  ) as Record<(typeof locales.all)[number], Order>;
  const code = await codeLines(DEMO);
  return (
    <PackageLanding
      demo={<I18nDemo code={code} orders={orders} />}
      install="pnpm add @k8ordo/i18n @k8ordo/field"
      name="@k8ordo/i18n"
      start="/:locale/i18n/get-started"
      tagline={text({
        ja: '`/ja`や`/en`のようなURLの言語で、文言と日付、数の書き方を切り替えます。',
        en: 'Switches text, dates and numbers to the language in the URL, such as `/ja` or `/en`.',
      })}
    >
      <LandingSection
        body={text({
          ja: 'ロケールの一覧と時間帯は、1回だけ書きます。',
          en: 'The locales and their time zones are written once.',
        })}
        title={text({
          ja: 'ロケールの定義',
          en: 'The locale set',
        })}
      >
        <CodeCard
          code={DEFINE}
          lang="ts"
          notes={{
            defineLocales: text({
              ja: 'パスの[locale]と言語の振り分け、文言の型は、この定義から決まる',
              en: 'The [locale] route, negotiation and the type of every text() read this set',
            }),
            timeZone: text({
              ja: 'このロケールの日付を書く時間帯。サーバーでもブラウザでも同じ',
              en: 'The time zone this locale’s dates are written in, on the server and in the browser',
            }),
          }}
          title="src/i18n.ts"
        />
      </LandingSection>
      <LandingSection
        body={text({
          ja: '辞書とキーで書くと、訳し忘れは動かすまで分かりません。`text()`では、訳を使う場所に並べて書きます。訳し忘れは型エラーになります。',
          en: 'With a dictionary and keys, a missing translation shows only when the code runs. `text()` keeps the translations where they are used, and a missing one is a type error.',
        })}
        title={comparedWithTheCode}
      >
        <CodeToggle
          defaultId="after"
          label={comparedWithTheCode}
          options={[
            {
              id: 'before',
              label: text({ ja: 'これまで', en: 'Before' }),
              content: <CodeCard code={BEFORE} lang="tsx" />,
            },
            {
              id: 'after',
              label: '@k8ordo/i18n',
              content: <CodeCard code={AFTER} lang="tsx" />,
            },
          ]}
        />
      </LandingSection>
      <LandingSection
        body={text({
          ja: 'Server\u00A0Componentで書いた文言は、ブラウザのJSに含まれません。Client\u00A0Componentで書いた文言は、jaとenの両方が含まれます。',
          en: 'Text written in a Server Component is not part of the browser’s JS. Text written in a Client Component is, in every locale.',
        })}
        title={whatTheBrowserReceives}
      >
        <CodeToggle
          defaultId="server"
          label={whatTheBrowserReceives}
          options={[
            {
              id: 'server',
              label: 'Server Component',
              content: (
                <CodeCard
                  code={SHIP_SERVER}
                  lang="tsx"
                  notes={{
                    text: text({
                      ja: '表示する言語の文言だけがHTMLに含まれる',
                      en: 'Only the text in the language shown is in the HTML',
                    }),
                  }}
                  title="src/components/order-title.tsx"
                />
              ),
            },
            {
              id: 'client',
              label: 'Client Component',
              content: (
                <CodeCard
                  code={SHIP_CLIENT}
                  lang="tsx"
                  notes={{
                    'use client': text({
                      ja: 'このコンポーネントでは、jaとenの両方の文言がJSに含まれる',
                      en: 'Here the text in every locale is in the JS',
                    }),
                  }}
                  title="src/components/pay-button.tsx"
                />
              ),
            },
          ]}
        />
      </LandingSection>
    </PackageLanding>
  );
}
