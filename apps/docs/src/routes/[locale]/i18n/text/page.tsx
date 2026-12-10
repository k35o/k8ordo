import { text } from '@k8ordo/i18n';

import { Caution } from '../../../../components/aside';
import { CodeCard } from '../../../../components/code-card';
import { LearnPage, LearnSection } from '../../../../components/learn-page';
import { LocaleAnchor } from '../../../../components/locale-anchor';
import { PageLink } from '../../../../components/page-link';
import { InlineCode, Rich } from '../../../../components/rich';

const VALUES = `import { text } from '@k8ordo/i18n';

export function CartCount({ count }: { count: number }) {
  return (
    <p>
      {text({
        ja: \`\${String(count)}点\`,
        en: count === 1 ? '1 item' : \`\${String(count)} items\`,
      })}
    </p>
  );
}`;

const ELEMENTS = `import { text } from '@k8ordo/i18n';

export function ReturnsNote() {
  return (
    <p>
      {text({
        ja: (
          <>
            返品は<a href="/help">ヘルプ</a>を見てください。
          </>
        ),
        en: (
          <>
            For returns, see <a href="/help">help</a>.
          </>
        ),
      })}
    </p>
  );
}`;

const SHARED = `import { text } from '@k8ordo/i18n';

export const added = (name: string) =>
  text({ ja: \`\${name}を追加しました\`, en: \`Added \${name}\` });`;

const DATA = `import { text } from '@k8ordo/i18n';

export const nav = [
  { href: '/', label: () => text({ ja: 'ホーム', en: 'Home' }) },
  { href: '/news', label: () => text({ ja: 'お知らせ', en: 'News' }) },
];`;

const CLIENT = `import { text } from '@k8ordo/i18n';

import { Dialog } from '../../../components/dialog';

export default function SettingsPage() {
  return <Dialog title={text({ ja: '設定', en: 'Settings' })} />;
}`;

export default function I18nTextPage() {
  const withValues = text({ ja: '値の入った文言', en: 'Text with values' });
  const withLinks = text({ ja: 'リンクの入った文言', en: 'Text with links' });
  const shared = text({ ja: '共有する文言', en: 'Shared text' });
  const inData = text({ ja: 'データの中の文言', en: 'Text in data' });
  const intoAClientComponent = text({
    ja: 'Client Componentに渡す文言',
    en: 'Into a Client Component',
  });
  return (
    <LearnPage
      introduction={text({
        ja: '値やリンクの入った文言と、いくつものコンポーネントが表示する文言を書きます。',
        en: 'Write text with values and links, and text that several components show.',
      })}
      path="/:locale/i18n/text"
    >
      <LearnSection id="values" title={withValues}>
        <CodeCard
          code={VALUES}
          lang="tsx"
          marks={[7, 8]}
          title="src/components/cart-count.tsx"
        />
        <p>
          <Rich>
            {text({
              ja: 'ロケールごとの文言には、テンプレートリテラルで値を入れます。`count`が3なら、`/ja`では「3点」、`/en`では「3 items」と表示されます。',
              en: 'Put values into each locale’s text with a template literal. With `count` at 3, `/ja` shows “3点” and `/en` shows “3 items”.',
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: '単数と複数の書き分けは、それが要るロケールの文言の中に三項演算子で書きます。プレースホルダーの書式はありません。',
              en: 'Singular and plural are a condition inside the locale that needs one. There is no placeholder syntax.',
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: '日付や数は、文字列にしてから入れます。書き方は、',
              en: 'A date or a number is formatted into a string first, as ',
            })}
          </Rich>
          <PageLink path="/:locale/i18n/formatting" />
          <Rich>
            {text({
              ja: 'にあります。',
              en: ' shows.',
            })}
          </Rich>
        </p>
      </LearnSection>
      <LearnSection id="elements" title={withLinks}>
        <CodeCard
          code={ELEMENTS}
          lang="tsx"
          marks={[7, 12]}
          title="src/components/returns-note.tsx"
        />
        <p>
          <Rich>
            {text({
              ja: 'リンクのようなタグの入った文言は、どのロケールもReactの要素1つで書きます。`text`は、現在のロケールの要素を返します。',
              en: 'Text that holds markup, such as a link, is one React element in every locale, and `text` returns the current locale’s element.',
            })}
          </Rich>
        </p>
      </LearnSection>
      <LearnSection id="shared" title={shared}>
        <CodeCard
          code={SHARED}
          lang="ts"
          marks={[3]}
          title="src/lib/cart-text.ts"
        />
        <p>
          <Rich>
            {text({
              ja: '2つ以上のコンポーネントが表示する文言は、`text`を呼ぶ関数にしてexportします。表示するコンポーネントでは、このモジュールからimportして呼びます。',
              en: 'Text that two or more components show is a function that calls `text`, exported from a module they both import.',
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: "`added('Tea')`は、`/ja`では「Teaを追加しました」を、`/en`では「Added Tea」を返します。",
              en: "`added('Tea')` returns “Teaを追加しました” on `/ja` and “Added Tea” on `/en`.",
            })}
          </Rich>
        </p>
      </LearnSection>
      <LearnSection id="data" title={inData}>
        <CodeCard code={DATA} lang="ts" marks={[4, 5]} title="src/lib/nav.ts" />
        <p>
          <Rich>
            {text({
              ja: 'モジュールのトップレベルに置くデータには、文言の代わりに`() => text(…)`を入れます。表示するときに`label()`を呼ぶと、そのときのロケールの文言になります。',
              en: 'Data at the top level of a module holds `() => text(…)` instead of the text. Calling `label()` as it is shown gives the text of the locale at that moment.',
            })}
          </Rich>
        </p>
        <Caution>
          <p>
            <Rich>
              {text({
                ja: 'トップレベルで`text`を直接呼ぶと、モジュールを読み込んだときに1回だけ動きます。文言はその時点のロケールのまま変わらず、サーバーではデフォルトのロケールになります。実行時のエラーにはなりません。',
                en: 'Calling `text` directly at the top level runs it once, as the module loads. The text stays in that moment’s locale, which on a server is the default. Nothing throws at run time.',
              })}
            </Rich>
          </p>
          <p>
            <LocaleAnchor path="/:locale/lint">
              <InlineCode>@k8ordo/lint</InlineCode>
            </LocaleAnchor>
            <Rich>
              {text({
                ja: 'の`i18n`プリセットを入れると、この呼び出しはlintのエラーになります。',
                en: '’s `i18n` preset reports such a call as a lint error.',
              })}
            </Rich>
          </p>
        </Caution>
      </LearnSection>
      <LearnSection id="client" title={intoAClientComponent}>
        <CodeCard
          code={CLIENT}
          lang="tsx"
          marks={[6]}
          title="src/routes/[locale]/settings/page.tsx"
        />
        <p>
          <Rich>
            {text({
              ja: '`text`が返す文字列や要素は、Server ComponentからClient Componentへpropsで渡せます。例の`Dialog`はClient Componentで、`title`を`string`で受け取ります。',
              en: 'The string or element `text` returns goes from a Server Component to a Client Component as a prop. `Dialog` here is a Client Component that takes `title` as a `string`.',
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: 'Server Componentの文言はサーバーでレンダーされ、ブラウザのJSには含まれません。Client Componentで`text`を呼ぶと、すべてのロケールの文言がJSに含まれます。',
              en: 'A Server Component’s text is rendered on the server and never reaches the browser’s script. A `text` call in a Client Component carries every locale’s text in the script.',
            })}
          </Rich>
        </p>
        <Caution>
          <p>
            <Rich>
              {text({
                ja: '`() => text(…)`は関数なので、propsで渡せません。呼んだ結果を渡します。',
                en: 'A `() => text(…)` is a function, so it cannot be passed as a prop. Call it and pass the result.',
              })}
            </Rich>
          </p>
        </Caution>
      </LearnSection>
    </LearnPage>
  );
}
