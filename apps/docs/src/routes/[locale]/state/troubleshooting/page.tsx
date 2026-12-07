import { text } from '@k8ordo/i18n';
import { Heading } from '@k8ordo/ui';

import { DocPage, DocSection } from '../../../../components/doc-page';
import { Rich } from '../../../../components/rich';

type Symptom = {
  id: string;
  title: string;
  cause: string;
  fix: string;
};

export default function StateTroubleshootingPage() {
  const symptoms: readonly Symptom[] = [
    {
      id: 'absence',
      title: text({
        ja: '`a state reads an absent value as its default`',
        en: '`a state reads an absent value as its default`',
      }),
      cause: text({
        ja: '`required: true`を付けた宣言を、状態の定義に渡しています。状態は無い値を既定値として読むので、必須のフィールドを持てません。そう書いた宣言は型エラーになり、型を通らずに渡すと定義を作った時点でエラーになります。エラー文はフィールドの名前を挙げます。',
        en: 'A declaration with `required: true` is handed to a state definition. A state reads an absent value as its default, so it holds no required field. Written so, it is a type error, and one that reaches the definition past the types throws as it is made, naming the field.',
      }),
      fix: text({
        ja: '状態に渡す宣言から`required`を外します。フォームと同じ宣言を使い回しているなら、状態には`required`の無い宣言を渡します。',
        en: 'Drop `required` from the declaration the state is given. Where a form shares the declaration, give the state one without `required`.',
      }),
    },
    {
      id: 'url-boolean',
      title: text({
        ja: 'URLの`yes`や`1`を読まない真偽値',
        en: 'A boolean that does not read `yes` or `1` from the URL',
      }),
      cause: text({
        ja: '`field.boolean()`は`true`と`false`だけを読みます。`?inStock=yes`や`?inStock=1`は読めないので、既定値の`false`になります。ほかの綴りを読ませる方法はありません。',
        en: '`field.boolean()` reads only `true` and `false`. `?inStock=yes` and `?inStock=1` do not read, so the value is the default, `false`. There is no way to accept another spelling.',
      }),
      fix: text({
        ja: "リンクやフォームが`true`で書くようにします。チェックボックスなら`value=\"true\"`です。古いリンクの綴りも読むなら、`field.enum(['yes', 'no'])`のように綴りを宣言し、読んだ値をアプリで真偽値に直します。",
        en: "Make links and forms write `true`; for a checkbox, `value=\"true\"`. To read the spelling old links carry as well, declare the spelling itself, such as `field.enum(['yes', 'no'])`, and turn the value into a boolean in the app.",
      }),
    },
    {
      id: 'url-array',
      title: text({
        ja: '`is a list with a default`',
        en: '`is a list with a default`',
      }),
      cause: text({
        ja: '`url`の`field.list()`に`default`を付けています。パラメータの無いURLと、空の配列を書いたURLは同じです。既定値があると、空の配列を書けません。',
        en: 'A `field.list()` in `url` has a `default`. A URL without the parameter and a URL written with an empty array are the same. With a default, an empty array could never be written.',
      }),
      fix: text({
        ja: '`default`を外します。`url`の配列は、パラメータが無ければ`[]`を読みます。空のときに何を表示するかは、読んだあとでアプリが決めます。',
        en: 'Drop the `default`. A list in `url` reads `[]` when its parameter is absent; what an empty list shows is the app’s decision after reading it.',
      }),
    },
    {
      id: 'url-object',
      title: text({
        ja: '`which a URL param cannot spell`',
        en: '`which a URL param cannot spell`',
      }),
      cause: text({
        ja: '`url`に`field.object()`か、文字列で書けない要素の配列を宣言しています。URLのパラメータは、1つの文字列かその繰り返しです。',
        en: 'A `field.object()`, or a list of items no string can spell, is declared in `url`. A URL parameter is one string, or that string repeated.',
      }),
      fix: text({
        ja: 'オブジェクトの中のフィールドを、`url`のフィールドとして1つずつ並べます。URLに要らない値なら、`entry`に置きます。',
        en: 'List the fields inside the object one by one as `url` fields. If the value does not need to be in the URL, keep it in `entry`.',
      }),
    },
    {
      id: 'client-module',
      title: text({
        ja: 'Server Componentで呼べない`href`',
        en: '`href` not callable in a Server Component',
      }),
      cause: text({
        ja: "定義を`'use client'`のファイルからexportしています。Server Componentには定義の代わりにclient referenceが渡るので、`href`や`parseUrl`を呼べません。",
        en: "The definition is exported from a `'use client'` file. A Server Component receives a client reference in its place, so `href` and `parseUrl` are not there to call.",
      }),
      fix: text({
        ja: "定義を`'use client'`の無いモジュールに移します。定義は純粋なので、サーバーとクライアントのどちらからもimportできます。",
        en: "Move the definition to a module without `'use client'`. The definition is pure, so both the server and the client can import it.",
      }),
    },
    {
      id: 'serialization',
      title: text({
        ja: '`cannot write to a URL`',
        en: '`cannot write to a URL`',
      }),
      cause: text({
        ja: '`url`のフィールドに、その種類で書けない値を`update()`や`href`へ渡しています。`field.date()`に`Date`を渡したときなどです。',
        en: 'A value the field’s kind cannot write is handed to `update()` or `href` for a `url` field, such as a `Date` for a `field.date()`.',
      }),
      fix: text({
        ja: "フィールドの種類が読む値を渡します。`field.date()`なら`'2026-12-03'`のような文字列です。",
        en: "Hand over the value the field’s kind reads: for a `field.date()`, a string such as `'2026-12-03'`.",
      }),
    },
    {
      id: 'full-load',
      title: text({
        ja: '`update()`でのページ全体の再読み込み',
        en: 'Full page reload on `update()`',
      }),
      cause: text({
        ja: 'ルーターが`navigate`イベントを`intercept()`していません。今のNext.jsがそうで、`navigation.navigate()`はページ全体の読み込みになります。',
        en: 'The router does not intercept Navigation API navigations. Next.js today is one, and there `navigation.navigate()` is a full page load.',
      }),
      fix: text({
        ja: 'そのルーターでは、URLの変更をリンクとGETフォームで行います。`@k8ordo/framework`は`@k8ordo/router`の上で動くので、ページ全体の読み込みにはなりません。',
        en: 'Under that router, change the URL with links and GET forms. `@k8ordo/framework` runs on `@k8ordo/router`, where it is never a full page load.',
      }),
    },
    {
      id: 'write-resets',
      title: text({
        ja: '書くと既定値に戻る値',
        en: 'A value that resets when written',
      }),
      cause: text({
        ja: '`update()`は、まとめた値をフィールドで読み直してから反映します。`min: 1`の`page`に`0`を書くと、`?page=0`を開いたときと同じく既定値の`1`になります。`field.enum()`に無い値も同じです。',
        en: '`update()` reads the merged values through the fields before applying them. Writing `0` to a `page` with `min: 1` lands on the default `1`, as opening `?page=0` would. So does a value a `field.enum()` does not list.',
      }),
      fix: text({
        ja: 'フィールドの制約に合う値を書きます。範囲の外の値を端に寄せたいなら、書く前にアプリで寄せます。',
        en: 'Write a value the field’s constraints accept. To clamp a value that falls outside the range, clamp it in the app before writing.',
      }),
    },
    {
      id: 'date',
      title: text({
        ja: '`Date`にならない日付',
        en: 'A date that is not a `Date`',
      }),
      cause: text({
        ja: "`field.date()`の値は、`'2026-12-03'`のような文字列です。URLにもJSONにもそのまま書けるように、`Date`にはしません。",
        en: "A `field.date()` value is a string such as `'2026-12-03'`. It stays a string so that a URL and JSON keep it as it is, never a `Date`.",
      }),
      fix: text({
        ja: '日付を計算する場所で、文字列から変換します。比べるだけなら、`YYYY-MM-DD`の文字列のまま比べられます。',
        en: 'Convert the string where the date is calculated with. To compare two dates, compare the `YYYY-MM-DD` strings as they are.',
      }),
    },
    {
      id: 'limits',
      title: text({
        ja: 'フィールドで書けない制約',
        en: 'Constraints a field cannot declare',
      }),
      cause: text({
        ja: 'フィールドが宣言するのは、1つの値の種類と`min`や`pattern`のような制約だけです。値の変換、種類のunion、`null`、フィールドをまたいだ検証はありません。',
        en: 'A field declares one value’s kind and constraints such as `min` and `pattern`, nothing more. There is no transform, no union of kinds, no `null`, and no check across fields.',
      }),
      fix: text({
        ja: '変換と組み合わせの検証は、読んだあとでアプリが行います。値が無いことは、`null`の代わりに`default`の無いフィールドが読む`undefined`で表します。',
        en: 'Transform values and check combinations in the app after reading them. Represent a missing value with the `undefined` a field without a `default` reads, in place of `null`.',
      }),
    },
    {
      id: 'shared-key',
      title: text({
        ja: '同じ値になる2つの状態',
        en: 'Two states with the same values',
      }),
      cause: text({
        ja: '同じ種類の定義に同じキーを付けています。同じキーの定義は1つのストアを共有します。`@k8ordo/color-scheme`も、`color-scheme`というキーでlocalStorageの状態を定義しています。',
        en: 'Two definitions of the same kind use the same key, and so share one store. `@k8ordo/color-scheme` also defines a local state under the key `color-scheme`.',
      }),
      fix: text({
        ja: 'キーを、アプリの中で重ならない名前に変えます。キーを変えると保存した値の名前も変わるので、古いキーの値は読まれなくなります。',
        en: 'Change the key to a name nothing else in the app uses. Renaming the key renames the stored data, so values saved under the old key are no longer read.',
      }),
    },
    {
      id: 'safari-cookie',
      title: text({ ja: 'Safariで消えるCookie', en: 'A cookie Safari drops' }),
      cause: text({
        ja: 'Cookie Store APIはCookieに必ず`Secure`を付けます。Safariは`http://localhost`でも`Secure`のCookieを捨てます。',
        en: 'The Cookie Store API always sets `Secure`, and Safari drops a `Secure` cookie even on `http://localhost`.',
      }),
      fix: text({
        ja: '開発中もHTTPSで配信します。',
        en: 'Serve over HTTPS during development too.',
      }),
    },
    {
      id: 'test-leak',
      title: text({
        ja: 'テストをまたいで残る値',
        en: 'Values leaking between tests',
      }),
      cause: text({
        ja: 'ストアはモジュールの中の登録表に残り、保存した値もブラウザに残ります。',
        en: 'Stores stay in the module’s registry, and stored values stay in the browser.',
      }),
      fix: text({
        ja: 'コンポーネントをアンマウントしてから`resetState()`を呼びます。そのうえで、`storageKey`や`cookieName`で保存した値を消します。',
        en: 'Unmount the components, then call `resetState()`. After that, delete the stored values by `storageKey` or `cookieName`.',
      }),
    },
    {
      id: 'test-navigates',
      title: text({
        ja: 'テスト中のページ移動',
        en: 'Navigation away during a test',
      }),
      cause: text({
        ja: '`navigate`イベントを`intercept()`するものが無いので、`navigation.navigate()`がページ全体の読み込みになります。',
        en: 'Nothing intercepts the `navigate` event, so `navigation.navigate()` is a full page load.',
      }),
      fix: text({
        ja: '`beforeEach`で`@k8ordo/state/testing`の`mountPageUrl()`を呼びます。ルーターの代わりに`navigate`イベントを`intercept()`します。',
        en: 'Call `mountPageUrl()` from `@k8ordo/state/testing` in `beforeEach`. It intercepts the `navigate` event in a router’s place.',
      }),
    },
  ];

  return (
    <DocPage
      introduction={text({
        ja: 'よくある症状の原因と直し方です。エラー文で探すときは、ページの中を検索してください。',
        en: 'Common symptoms, their causes and their fixes. To look up an error, search this page for its wording.',
      })}
      path="/:locale/state/troubleshooting"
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
          </p>
        </DocSection>
      ))}
    </DocPage>
  );
}
