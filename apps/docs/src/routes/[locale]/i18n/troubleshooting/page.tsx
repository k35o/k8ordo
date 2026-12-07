import { text } from '@k8ordo/i18n';
import { Heading } from '@k8ordo/ui';

import { DocPage, DocSection } from '../../../../components/doc-page';
import { PageLink } from '../../../../components/page-link';
import { Rich } from '../../../../components/rich';
import type { SitePath } from '../../../../links';

type Symptom = {
  id: string;
  title: string;
  cause: string;
  fix: string;
  link?: SitePath;
};

export default function I18nTroubleshootingPage() {
  const symptoms: readonly Symptom[] = [
    {
      id: 'missing',
      title: text({ ja: '`no text for "en"`', en: '`no text for "en"`' }),
      cause: text({
        ja: '`text`の呼び出しに、そのロケールの文がありません。`as`で型を通した呼び出しや、JavaScriptで書いた呼び出しで起こります。',
        en: 'A `text` call has no text for that locale. It happens to a call forced through with `as`, or written in JavaScript.',
      }),
      fix: text({
        ja: 'エラー文に、欠けているロケールと呼び出しにあるロケールが出ています。欠けているロケールの文を足します。ロケールの型が`Register`に登録されていれば、その呼び出しは型エラーになります。',
        en: 'The error names the missing locale and the ones the call has. Add the missing text. With the locale type in `Register`, the call is a type error.',
      }),
    },
    {
      id: 'no-set',
      title: text({
        ja: '`text: no locale set is defined in this browser`',
        en: '`text: no locale set is defined in this browser`',
      }),
      cause: text({
        ja: '集合を定義するモジュールが読み込まれる前に、`text`を呼んでいます。サーバーで起きたときは、文の`in this browser`が`on this server`になります。`@k8ordo/framework`のアプリでは、`src/i18n.ts`が無いか、集合を別のモジュールで定義しています。Next.jsのアプリでは、ブラウザで`src/i18n.ts`を読み込んでいません。テストやStorybookでは、`src/i18n.ts`を読み込んでいません。',
        en: '`text` is called before the module defining the set has loaded. On a server the error says `on this server` instead of `in this browser`. In an `@k8ordo/framework` app, there is no `src/i18n.ts`, or the set is defined in another module. In a Next.js app, the browser never imported `src/i18n.ts`. In a test or in Storybook, `src/i18n.ts` was never imported.',
      }),
      fix: text({
        ja: '`@k8ordo/framework`のアプリでは、集合を`src/i18n.ts`から`locales`という名前でexportします。Next.jsでは、レイアウトが描くClient Component（クライアントのProviderなど）で`src/i18n.ts`をimportします。テストとStorybookでは、セットアップファイルと`.storybook/preview.tsx`で`src/i18n.ts`をimportします。書き方は',
        en: 'In an `@k8ordo/framework` app, export the set from `src/i18n.ts` as `locales`. Under Next.js, import `src/i18n.ts` from a Client Component the layout renders, such as the client providers. In tests and Storybook, import `src/i18n.ts` from a setup file and from `.storybook/preview.tsx`. For how, see ',
      }),
      link: '/:locale/i18n/testing',
    },
    {
      id: 'after-await',
      title: text({
        ja: '`@k8ordo/i18n/next: text was read after an await`',
        en: '`@k8ordo/i18n/next: text was read after an await`',
      }),
      cause: text({
        ja: 'Next.jsで、asyncのServer Componentか`generateMetadata`が、`accept()`を待たずに`await`の後で`text`を呼んでいます。',
        en: 'Under Next.js, an async Server Component or `generateMetadata` calls `text` after an `await` without awaiting `accept()`.',
      }),
      fix: text({
        ja: '関数の最初に`await accept()`を書きます。ほかの`await`より前に置きます。最初の`await`より前に`text`を呼ぶと、エラーも出ずに応答が止まることがあるからです。',
        en: 'Write `await accept()` first in the function, before any other `await`: `text` called before the first `await` can stop the response with no error at all.',
      }),
      link: '/:locale/i18n/nextjs',
    },
    {
      id: 'accept-outside',
      title: text({
        ja: '`accept: not inside a Server Component render`',
        en: '`accept: not inside a Server Component render`',
      }),
      cause: text({
        ja: 'Server ActionかRoute Handlerの中で`accept()`を呼んでいます。Next.jsは、描画の外にroot paramsを渡しません。',
        en: '`accept()` is called in a Server Action or a Route Handler. Next.js gives no root params outside a render.',
      }),
      fix: text({
        ja: 'ページがロケールを`bind`でアクションに渡し、アクションは`locales.run`の中で`text`を呼びます。',
        en: 'Have the page bind its locale to the action, and call `text` inside `locales.run` there.',
      }),
      link: '/:locale/i18n/nextjs',
    },
    {
      id: 'unregistered',
      title: text({
        ja: '`no locale set is registered`の型エラー',
        en: 'The `no locale set is registered` type error',
      }),
      cause: text({
        ja: '`Register`にロケールの型が登録されていないか、登録したモジュールがTypeScriptのプロジェクトに含まれていません。登録が無いと、`text`はどのロケールも受け付けません。',
        en: '`Register` does not carry the locale type, or the module that registers it is not part of the TypeScript project. Without it, `text` accepts no locale.',
      }),
      fix: text({
        ja: "ロケールの一覧を定義するモジュールに、`declare module '@k8ordo/i18n'`で`Register`を書きます。そのモジュールがTypeScriptのプロジェクトに含まれているかも確かめます。`@k8ordo/framework`のアプリでは`Register`が生成されます。生成される条件は`@k8ordo/framework`の",
        en: "Write `Register` with `declare module '@k8ordo/i18n'` in the module that defines the locale set, and check that the module is part of the TypeScript project. In an `@k8ordo/framework` app `Register` is generated; for when, see `@k8ordo/framework`’s ",
      }),
      link: '/:locale/framework/routing',
    },
    {
      id: 'literal',
      title: text({
        ja: '`is not a literal union`の型エラー',
        en: 'The `is not a literal union` type error',
      }),
      cause: text({
        ja: '`Register`の`locale`に、`string`のようなリテラルの和集合でない型を書いています。',
        en: '`Register`’s `locale` is a type that is not a union of literals, such as `string`.',
      }),
      fix: text({
        ja: '`locale`には、集合から取り出した`LocaleOf<typeof locales>`を書きます。',
        en: 'Set `locale` to `LocaleOf<typeof locales>`, taken from the set.',
      }),
    },
    {
      id: 'frozen',
      title: text({
        ja: '言語を切り替えても変わらない文言',
        en: 'Text that does not change with the language',
      }),
      cause: text({
        ja: 'モジュールのトップレベルで`text`を呼んでいます。`text`は呼ばれた時点のロケールを読むので、モジュールを読み込んだときのロケールの文で固定されます。',
        en: '`text` is called at the top level of a module. It reads the locale at the moment it is called, so the text stays in the locale current when the module loaded.',
      }),
      fix: text({
        ja: '`text`は、描画するコンポーネントの中で呼びます。データに持たせるときは`() => text({ … })`にして、描画するときに呼びます。書き方は',
        en: 'Call `text` in the component that renders the text. To keep text in data, make it `() => text({ … })` and call it as it is rendered. See ',
      }),
      link: '/:locale/i18n/messages',
    },
    {
      id: 'date',
      title: text({
        ja: 'サーバーとブラウザで食い違う日付',
        en: 'A date that differs between the server and the browser',
      }),
      cause: text({
        ja: '`timeZone`を指定しない`new Intl.DateTimeFormat`は、実行環境のタイムゾーンで日付を整形します。サーバーとブラウザのタイムゾーンが違うと、日付がずれてハイドレーションで食い違います。',
        en: 'A `new Intl.DateTimeFormat` without a `timeZone` formats in the runtime’s own time zone. When the server and the browser are in different time zones, the date shifts and hydration disagrees.',
      }),
      fix: text({
        ja: '`locales.dateTimeFormat`で整形します。ロケールの`timeZone`を使うので、サーバーとブラウザで同じ日付になります。訪問者のタイムゾーンで見せたいものは、ブラウザだけで描画する部分に置きます。',
        en: 'Format it with `locales.dateTimeFormat`. It uses the locale’s `timeZone`, so the server and the browser agree. Anything that should follow the visitor’s own zone belongs in a part that renders only in the browser.',
      }),
    },
    {
      id: 'schema',
      title: text({
        ja: '既定のロケールで描画されるページ',
        en: 'Pages rendered in the default locale',
      }),
      cause: text({
        ja: 'サーバーで、`run`も`[locale]`のルートもロケールを設定していません。サーバーの`text`はURLを読まないので、`/en/…`でも既定のロケールで描画されます。',
        en: 'On the server, neither `run` nor a `[locale]` route has set a locale. `text` does not read the URL there, so even `/en/…` renders in the default locale.',
      }),
      fix: text({
        ja: '`text`を呼ぶ処理を`locales.run`で囲みます。`@k8ordo/framework`では、`src/i18n.ts`が`locales`をexportしていれば、フレームワークが`[locale]`のディレクトリを`locales.params`で読み、受け付けたロケールを今のロケールにします。詳しくは`@k8ordo/framework`の',
        en: 'Wrap the code that calls `text` in `locales.run`. In `@k8ordo/framework`, the framework reads a `[locale]` directory with `locales.params` when `src/i18n.ts` exports `locales`, and makes the locale it accepted the current one. See `@k8ordo/framework`’s ',
      }),
      link: '/:locale/framework/routing',
    },
    {
      id: 'storage',
      title: text({
        ja: '`no AsyncLocalStorage to scope a locale to`',
        en: '`no AsyncLocalStorage to scope a locale to`',
      }),
      cause: text({
        ja: 'サーバーのランタイムに`process.getBuiltinModule`が無く、`AsyncLocalStorage`を取れません。ロケールを非同期コンテキストに設定できないので、既定のロケールで描画する代わりにエラーになります。',
        en: 'The server runtime has no `process.getBuiltinModule`, so `AsyncLocalStorage` cannot be reached. Without it, the locale cannot be scoped to an async context, so `run`, and `@k8ordo/framework` as it accepts a locale, fail with this error instead of going on in the default locale.',
      }),
      fix: text({
        ja: "`process.getBuiltinModule('node:async_hooks')`を持つランタイムで動かします。Node 24にはあります。",
        en: "Run on a runtime with `process.getBuiltinModule('node:async_hooks')`. Node 24 has it.",
      }),
    },
    {
      id: 'run',
      title: text({
        ja: '`in the browser the URL is the locale`',
        en: '`in the browser the URL is the locale`',
      }),
      cause: text({
        ja: 'ブラウザで`locales.run`を呼んでいます。jsdomやhappy-domのように`document`を定義するテスト環境も、ブラウザとして扱われます。',
        en: '`locales.run` was called in a browser. A test environment that defines `document`, such as jsdom or happy-dom, counts as one.',
      }),
      fix: text({
        ja: 'ブラウザでロケールを変えるには、そのロケールのURLへ移動します。テストでは`history.replaceState`でpathnameを変えます。書き方は',
        en: 'In a browser, change the locale by navigating to that locale’s URL. In a test, change the pathname with `history.replaceState`. See ',
      }),
      link: '/:locale/i18n/testing',
    },
    {
      id: 'ui-english',
      title: text({
        ja: '英語のままの`@k8ordo/ui`のコンポーネント',
        en: '`@k8ordo/ui` components left in English',
      }),
      cause: text({
        ja: 'ロケールの一覧を定義するモジュールが、ブラウザで読み込まれていません。',
        en: 'The module that defines the locale set is not loaded in the browser.',
      }),
      fix: text({
        ja: 'Client Componentから`locales`をimportします。詳しくは`@k8ordo/ui`の',
        en: 'Import `locales` from a Client Component. See the `@k8ordo/ui` guide to ',
      }),
      link: '/:locale/ui/i18n',
    },
    {
      id: 'ui-missing',
      title: text({
        ja: '`@k8ordo/ui: no built-in text for "fr"`',
        en: '`@k8ordo/ui: no built-in text for "fr"`',
      }),
      cause: text({
        ja: '`@k8ordo/ui`に、`ja`と`en`以外の辞書を登録していません。',
        en: 'No dictionary other than `ja` and `en` is registered with `@k8ordo/ui`.',
      }),
      fix: text({
        ja: "ロケールの一覧を定義するモジュールで、`@k8ordo/ui/i18n`の`registerMessages('fr', fr)`を呼びます。登録の仕方は`@k8ordo/ui`の",
        en: "Call `registerMessages('fr', fr)` from `@k8ordo/ui/i18n` in the module that defines the locale set. See the `@k8ordo/ui` guide to ",
      }),
      link: '/:locale/ui/i18n',
    },
    {
      id: 'not-found',
      title: text({
        ja: '既定の言語のままの404ページ',
        en: 'A 404 page left in the default language',
      }),
      cause: text({
        ja: '静的なホストの`404.html`のように、1回だけ描画したHTMLをどのURLにも返しています。Server Componentが描画した文は、描画したときのロケールのまま変わりません。',
        en: 'HTML rendered once, such as the `404.html` a static host serves, is returned for every URL. Text a Server Component rendered stays in the locale it was rendered in.',
      }),
      fix: text({
        ja: '訪問者のロケールで出したい文は、ハイドレーションが終わってからブラウザで描画します。`@k8ordo/framework`は`404.html`を書かれたとおりにハイドレーションし、終えたら訪問者のURLで描画し直します。そのため、Client Componentの文言は訪問者のロケールになります。詳しくは`@k8ordo/framework`の',
        en: 'Render text that should follow the visitor’s locale in the browser, after hydration. `@k8ordo/framework` hydrates `404.html` as written and then renders it again at the visitor’s URL, so a Client Component’s text comes out in the visitor’s locale. See `@k8ordo/framework`’s ',
      }),
      link: '/:locale/framework/deploy',
    },
    {
      id: 'boundary',
      title: text({
        ja: '`Functions cannot be passed directly to Client Components`',
        en: '`Functions cannot be passed directly to Client Components`',
      }),
      cause: text({
        ja: 'Server Componentが、`() => text({ … })`を持つデータをそのままClient Componentへ渡しています。Reactは関数をpropsとしてClient Componentへ送れません。',
        en: 'A Server Component passes data holding `() => text({ … })` to a Client Component as it is. React cannot send a function to a Client Component as a prop.',
      }),
      fix: text({
        ja: 'Server Componentで関数を呼び、返った文字列を渡します。`text`が返す文字列や要素は、そのまま渡せます。',
        en: 'Call the function in the Server Component and pass the string it returns. What `text` itself returns, a string or an element, can be passed as it is.',
      }),
    },
    {
      id: 'form',
      title: text({
        ja: 'ページの言語にならないフォームのエラー',
        en: 'Form errors in the wrong language',
      }),
      cause: text({
        ja: '欄の`messages`やルールに、`text`を呼んだ結果の文字列を渡しているか、`prepareForm`をモジュールのトップレベルで呼んでいます。',
        en: 'A field’s `messages` or a rule was given the string `text` returned instead of a function that calls it, or `prepareForm` is called at module scope.',
      }),
      fix: text({
        ja: '直し方は、`@k8ordo/form`の',
        en: 'For the fix, see the `@k8ordo/form` guide to ',
      }),
      link: '/:locale/form/errors',
    },
  ];

  return (
    <DocPage
      introduction={text({
        ja: 'よくある症状の原因と直し方です。エラー文で探すときは、ページの中を検索してください。',
        en: 'Common symptoms, their causes and their fixes. To look up an error, search this page for its wording.',
      })}
      path="/:locale/i18n/troubleshooting"
    >
      {symptoms.map((symptom) => (
        <DocSection id={symptom.id} key={symptom.id} title={symptom.title}>
          <Heading level="h3">{text({ ja: '原因', en: 'Cause' })}</Heading>
          <p>
            <Rich>{symptom.cause}</Rich>
          </p>
          <Heading level="h3">{text({ ja: '直し方', en: 'Fix' })}</Heading>
          <p>
            <Rich>{symptom.fix}</Rich>
            {symptom.link !== undefined && (
              <>
                <PageLink path={symptom.link} />
                <Rich>{text({ ja: 'を見てください。', en: '.' })}</Rich>
              </>
            )}
          </p>
        </DocSection>
      ))}
    </DocPage>
  );
}
