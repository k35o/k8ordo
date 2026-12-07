import { text } from '@k8ordo/i18n';
import { Code } from '@k8ordo/ui';
import { en, ja } from '@k8ordo/ui/i18n';
import type { Messages } from '@k8ordo/ui/i18n';
import generated from '@k8ordo/ui/props.json';

import { Pitfall } from '../../../../components/callout';
import { CodeBlock } from '../../../../components/code-block';
import { DocPage, DocSection } from '../../../../components/doc-page';
import { PageLink } from '../../../../components/page-link';
import { Rich } from '../../../../components/rich';

import page from '../../../../styles/page.module.css';
import styles from '../../../../styles/pages/ui/i18n.module.css';

type MessageRow = {
  key: keyof Messages;
  usedBy: string;
  jaValue: string;
  enValue: string;
};

const isMessageKey = (key: string): key is keyof Messages =>
  Object.hasOwn(en, key);

const MESSAGE_ROWS: readonly MessageRow[] = generated.messages.map(
  ({ key, usedBy }) => {
    if (!isMessageKey(key)) {
      throw new Error(
        `"${key}" in @k8ordo/ui/props.json is not a key of Messages. Run \`pnpm --filter @k8ordo/ui generate:props\`.`,
      );
    }
    return {
      key,
      usedBy: usedBy.join(' / '),
      jaValue: ja[key],
      enValue: en[key],
    };
  },
);

const LOCALES = `import { defineLocales } from '@k8ordo/i18n';

export const locales = defineLocales({
  locales: {
    ja: { timeZone: 'Asia/Tokyo', dir: 'ltr' },
    en: { timeZone: 'UTC', dir: 'ltr' },
  },
});`;

const JAPANESE_ONLY = `import { defineLocales } from '@k8ordo/i18n';

export const locales = defineLocales({
  locales: { ja: { timeZone: 'Asia/Tokyo', dir: 'ltr' } },
});`;

const FRENCH = `import type { Messages } from '@k8ordo/ui/i18n';

export const fr: Messages = {
  close: 'Fermer',
  required: 'Requis',
  loading: 'Chargement',
  // ...
};`;

const REGISTER = `import { defineLocales } from '@k8ordo/i18n';
import { registerMessages } from '@k8ordo/ui/i18n';

import { fr } from './lib/ui-fr';

export const locales = defineLocales({
  locales: {
    ja: { timeZone: 'Asia/Tokyo', dir: 'ltr' },
    fr: { timeZone: 'Europe/Paris', dir: 'ltr' },
  },
});

registerMessages('fr', fr);`;

const OVERRIDE = `import { en, ja, registerMessages } from '@k8ordo/ui/i18n';

registerMessages('ja', { ...ja, close: '閉じる (Esc)' });
registerMessages('en', { ...en, autocompleteEmpty: 'No matches' });`;

const READ = `import { getMessages } from '@k8ordo/ui/i18n';

export function DismissButton({ onDismiss }) {
  const { close } = getMessages();
  return (
    <button aria-label={close} onClick={onDismiss} type="button">
      ×
    </button>
  );
}`;

const PROPS = `import { text } from '@k8ordo/i18n';
import { Button } from '@k8ordo/ui';

export function AddToCart() {
  return (
    <Button>
      {text({ ja: 'カートに入れる', en: 'Add to cart' })}
    </Button>
  );
}`;

export default function UiI18nPage() {
  const usedByColumn = text({ ja: '使うコンポーネント', en: 'Used by' });
  const termSeparator = text({ ja: '：', en: ': ' });
  const jaColumn = text({ ja: 'ja', en: 'ja' });
  const enColumn = text({
    ja: 'en（一覧が無いとき）',
    en: 'en (no locale set)',
  });

  return (
    <DocPage
      introduction={text({
        ja: '閉じるボタンのラベルや必須の印のように、コンポーネントが自分で表示する文言は、`@k8ordo/i18n`の現在のロケールに従います。ほかの言語の登録や一部の差し替えをして、自作の要素からも同じ文言を読めるようになります。',
        en: 'The wording a component renders by itself, such as a close button’s label or the required marker, follows `@k8ordo/i18n`’s current locale. Here you register another language, replace a few entries, and read the same wording from your own elements.',
      })}
      path="/:locale/ui/i18n"
    >
      <DocSection
        id="locale"
        title={text({ ja: 'ロケールの決まり方', en: 'Locale selection' })}
      >
        <CodeBlock code={LOCALES} lang="ts" title="src/i18n.ts" />
        <p>
          <Rich>
            {text({
              ja: 'アプリが`defineLocales`でロケールの一覧を定義していれば、コンポーネントはアプリの文言と同じロケールで表示します。URLにロケールがあればそのロケールで、無ければ一覧の既定のロケールです。プロバイダも、渡す設定もありません。',
              en: 'When the application defines its locale set with `defineLocales`, the components render in the same locale as its own text: the one in the URL, or the set’s default. There is no provider and nothing to pass.',
            })}
          </Rich>
        </p>
        <Pitfall>
          <p>
            <Rich>
              {text({
                ja: '一覧を定義したモジュールは、ブラウザでも読み込まれている必要があります。ブラウザに一覧が無いとコンポーネントが英語で表示するので、ハイドレーションでサーバーのHTMLと食い違います。`@k8ordo/framework`は、何かを描く前にブラウザで`src/i18n.ts`を読み込みます。ほかのフレームワークでは、ルートが描くClient Componentからimportします。',
                en: 'The module that defines the set has to load in the browser too. Without the set in the browser, the components render in English and no longer match the server’s HTML during hydration. `@k8ordo/framework` loads `src/i18n.ts` in the browser before anything renders; elsewhere, import it from a Client Component the root renders.',
              })}
            </Rich>
          </p>
        </Pitfall>
      </DocSection>

      <DocSection
        id="english"
        title={text({
          ja: '一覧が無いアプリ',
          en: 'Apps without a locale set',
        })}
      >
        <CodeBlock code={JAPANESE_ONLY} lang="ts" title="src/i18n.ts" />
        <p>
          <Rich>
            {text({
              ja: '日本語だけのアプリは、このようにロケールが1つだけの一覧を定義します。',
              en: 'A Japanese-only application defines a set with a single locale, like this.',
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: '`@k8ordo/i18n`でロケールの一覧を定義していないアプリでは、コンポーネントは英語で表示します。Next.jsや素のViteのアプリなどがこれにあたります。URLが`/ja/`で始まっていても変わらないので、サーバーとブラウザは食い違いません。',
              en: 'An application that defines no locale set with `@k8ordo/i18n`, such as a Next.js or plain Vite app, renders the components in English. The URL starting with `/ja/` changes nothing, so the server and the browser agree.',
            })}
          </Rich>
        </p>
      </DocSection>

      <DocSection
        id="register"
        title={text({
          ja: 'ほかの言語の登録',
          en: 'Registering another language',
        })}
      >
        <CodeBlock code={FRENCH} lang="ts" title="src/lib/ui-fr.ts" />
        <p>
          <Rich>
            {text({
              ja: '日本語と英語の辞書はライブラリが持ちます。ほかのロケールは、`@k8ordo/ui/i18n`の`registerMessages`で辞書を登録します。辞書に`Messages`型を付けると、キーの過不足が型エラーになります。ライブラリにキーが増えたときも型で気づけます。',
              en: 'The library ships the Japanese and English dictionaries. Any other locale is registered with `registerMessages` from `@k8ordo/ui/i18n`. Annotate the dictionary with `Messages`, and a missing or extra key is a type error, including a key the library adds later.',
            })}
          </Rich>
        </p>
        <CodeBlock
          code={REGISTER}
          lang="ts"
          marks={{ 13: 'highlight' }}
          title="src/i18n.ts"
        />
        <p>
          <Rich>
            {text({
              ja: '`registerMessages`は、ロケールの一覧を定義するモジュールで呼びます。ロケールの型は`@k8ordo/i18n`の`RegisteredLocale`なので、一覧に無いロケールは型エラーになります。',
              en: 'Call `registerMessages` in the module that defines the locale set. Its locale is typed as `@k8ordo/i18n`’s `RegisteredLocale`, so a locale outside the set is a type error.',
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: '`en-US`のように地域の付いたタグは、そのタグの辞書が無ければ言語（`en`）の辞書を使います。登録も組み込みの辞書も無いロケールで表示しようとすると、エラーになります。エラー文はそのロケールを挙げて（`no built-in text for "de"`）、`registerMessages`での登録を促します。',
              en: 'A regional tag such as `en-US` uses its language’s dictionary (`en`) when it has none of its own. Rendering in a locale with neither a registered nor a built-in dictionary fails with an error that names the locale, such as `no built-in text for "de"`, and asks you to register it with `registerMessages`.',
            })}
          </Rich>
        </p>
      </DocSection>

      <DocSection
        id="override"
        title={text({ ja: '一部の差し替え', en: 'Replacing a few entries' })}
      >
        <CodeBlock code={OVERRIDE} lang="ts" title="src/i18n.ts" />
        <p>
          <Rich>
            {text({
              ja: '組み込みの`ja`や`en`を展開し、変えたいキーだけを重ねて登録します。',
              en: 'Spread the built-in `ja` or `en`, put the keys you want to change on top, and register the result.',
            })}
          </Rich>
        </p>
      </DocSection>

      <DocSection
        id="priority"
        title={text({ ja: '優先順位', en: 'Precedence' })}
      >
        <p>
          <Rich>
            {text({
              ja: '1つの文言は、次の順に決まります。',
              en: 'Each piece of wording comes from the first of these that has it:',
            })}
          </Rich>
        </p>
        <ol>
          <li>
            <Rich>
              {text({
                ja: 'コンポーネントのprops：`Spinner`の`label`のような、文言を受け取るprops',
                en: 'A component prop: a prop that takes wording, such as `Spinner`’s `label`',
              })}
            </Rich>
          </li>
          <li>
            <Rich>
              {text({
                ja: '登録した辞書：`registerMessages`で登録した辞書',
                en: 'A registered dictionary: one passed to `registerMessages`',
              })}
            </Rich>
          </li>
          <li>
            <Rich>
              {text({
                ja: '組み込みの辞書：ライブラリが持つ日本語と英語の辞書',
                en: 'A built-in dictionary: the Japanese and English the library ships',
              })}
            </Rich>
          </li>
        </ol>
        <p>
          <Rich>
            {text({
              ja: '1か所だけ変えるときは、propsを使います。',
              en: 'To change the wording in one place only, use the prop.',
            })}
          </Rich>
        </p>
      </DocSection>

      <DocSection
        id="read"
        title={text({
          ja: '自作の要素の文言',
          en: 'Wording in your own elements',
        })}
      >
        <CodeBlock code={READ} lang="tsx" title="dismiss-button.tsx" />
        <p>
          <Rich>
            {text({
              ja: '`@k8ordo/ui/i18n`の`getMessages()`は、現在のロケールの文言を返します。フックではないので、Server ComponentからもClient Componentからも呼べます。',
              en: '`getMessages()` from `@k8ordo/ui/i18n` returns the wording for the current locale. It is not a hook, so you can call it from Server and Client Components alike.',
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: '`renderItem`で返す要素や自作のコンポーネントで`getMessages()`から読めば、言語も差し替えもコンポーネントとそろいます。',
              en: 'Read from `getMessages()` in an element returned from `renderItem` or in a component of your own, and the language and any replacements match the components.',
            })}
          </Rich>
        </p>
      </DocSection>

      <DocSection
        id="props"
        title={text({ ja: 'propsの文言', en: 'Wording in props' })}
      >
        <CodeBlock
          code={PROPS}
          lang="tsx"
          marks={{ 7: 'highlight' }}
          title="src/components/add-to-cart.tsx"
        />
        <p>
          <Rich>
            {text({
              ja: '`@k8ordo/i18n`の`text`は今のロケールの文を返すので、そのままpropsに渡します。書き方は',
              en: '`text` from `@k8ordo/i18n` returns the text in the current locale, so pass it to the prop as it is. See ',
            })}
          </Rich>
          <PageLink path="/:locale/i18n/messages" />
          <Rich>{text({ ja: 'を見てください。', en: '.' })}</Rich>
        </p>
      </DocSection>

      <DocSection id="keys" title={text({ ja: 'キーの一覧', en: 'Key list' })}>
        <p>
          <Rich>
            {text({
              ja: '`Messages`が持つすべてのキーです。値はライブラリの辞書から読み込んでいます。',
              en: 'Every key `Messages` holds. The values are read from the library’s own dictionaries.',
            })}
          </Rich>
        </p>
        <dl className={styles.list}>
          {MESSAGE_ROWS.map((row) => (
            <div className={styles.entry} key={row.key}>
              <dt className={styles.term}>
                <Code>{row.key}</Code>
              </dt>
              <dd className={styles.detail}>
                {usedByColumn}
                {termSeparator}
                {row.usedBy}
              </dd>
              <dd className={styles.detail}>
                {jaColumn}
                {termSeparator}
                {row.jaValue}
              </dd>
              <dd className={styles.detail}>
                {enColumn}
                {termSeparator}
                {row.enValue}
              </dd>
            </div>
          ))}
        </dl>
        <div className={styles.tableScroll}>
          <table className={styles.table}>
            <thead>
              <tr className={styles.row}>
                <th className={styles.columnHeader}>
                  {text({ ja: 'キー', en: 'Key' })}
                </th>
                <th className={styles.columnHeader}>{usedByColumn}</th>
                <th className={styles.columnHeader}>{jaColumn}</th>
                <th className={styles.lastColumnHeader}>{enColumn}</th>
              </tr>
            </thead>
            <tbody className={page.mute}>
              {MESSAGE_ROWS.map((row) => (
                <tr className={styles.row} key={row.key}>
                  <td className={styles.keyCell}>
                    <Code>{row.key}</Code>
                  </td>
                  <td className={styles.cell}>{row.usedBy}</td>
                  <td className={styles.cell}>{row.jaValue}</td>
                  <td className={styles.lastCell}>{row.enValue}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </DocSection>
    </DocPage>
  );
}
