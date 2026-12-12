# @k8ordo/i18n

## 5.0.0

### Major Changes

- `@k8ordo/field`を追加しました。`@k8ordo/*`が値を宣言する語彙で、値の種類、制約、既定値、フォームが出す文言を書きます。`field`で1回書いた宣言を、受け取るどのパッケージも同じ規則で読むので、URLとフォームとルートのparamで`?page=abc`の読み方が食い違いません。`field`のimport元は、どのファイルでも`@k8ordo/field`の1つです。`@k8ordo/state`、`@k8ordo/form`、`@k8ordo/framework`は`field`を出さず、宣言を受け取ります。

  ```ts
  import { field } from '@k8ordo/field';
  import type { ValuesOf } from '@k8ordo/field';
  import { defineForm } from '@k8ordo/form';
  import { definePageState } from '@k8ordo/state';

  export const listState = definePageState('list', {
    url: {
      q: field.string({ maxLength: 100 }),
      page: field.integer({ min: 1, default: 1, messages: { rangeUnderflow: '1以上' } }),
    },
  });
  export const listForm = defineForm({ fields: listState.url });
  export type List = ValuesOf<typeof listState.url>;
  ```

  - `field`は、`password`、`file`、`required`、`messages`を含むすべての種類とオプションを持つ1つのビルダーです。型は`Builders`です。
  - 受け取るパッケージは、その置き場所に置けない宣言を、定義の時点で名前を挙げて拒みます。書いたとおりの宣言なら型エラーにもなります。stateは`password`と`file`と`required`を、urlのほかでは`messages`を拒みます。formは既定値が`true`の`boolean`を拒みます。frameworkのparamは`password`と`file`と`messages`を、環境変数はそれに加えて`list`と`object`を拒みます。
  - urlの宣言に書いた`messages`は、その宣言を欄にしたGETフォームが出します。
  - `@k8ordo/field`は、`@k8ordo/state`、`@k8ordo/form`、`@k8ordo/framework`、`@k8ordo/router`、`@k8ordo/i18n`、`@k8ordo/color-scheme`の必須のpeerです。
  - 宣言を自分で読む`read`、URLに書く文字列を作る`write`、拒んだ理由を値を書かずに英語で説明する`explain`も、`@k8ordo/field`から出します。欄ごとの文言の型は`FieldMessages`です。

  移行: `@k8ordo/field`をインストールします。`@k8ordo/color-scheme`、`@k8ordo/i18n`、`@k8ordo/router`だけを使うアプリも、必須のpeerとして入れます。

- `defineLocales`は、ロケールの一覧と既定のロケールを1つのオブジェクトで受け取るようにしました。ほかのパッケージの`defineX({ … })`と同じ形です。1つのロケールの設定の型は、`LocaleDefinition`から`LocaleSettings`に名前を変えました。

  前の形で呼ぶと、`defineLocales: no locales — list them as { locales: { ja: { timeZone, dir }, … } }`のエラーになります。

  移行: ロケールの一覧を`locales`の下に移し、既定のロケールを同じオブジェクトの`default`に書きます。

  ```ts
  // 前
  export const locales = defineLocales(
    {
      ja: { timeZone: 'Asia/Tokyo', dir: 'ltr' },
      en: { timeZone: 'UTC', dir: 'ltr' },
    },
    { default: 'en' },
  );

  // 後
  export const locales = defineLocales({
    locales: {
      ja: { timeZone: 'Asia/Tokyo', dir: 'ltr' },
      en: { timeZone: 'UTC', dir: 'ltr' },
    },
    default: 'en',
  });
  ```

- エラー文を、拒んだAPIの名前で始めるようにしました。

  - `locales.localize`に`/`で始まらない値を渡したときの文は、`localize:`ではなく`locales.localize:`で始まります。
  - `AsyncLocalStorage`の無いサーバーで`[locale]`のロケールを受け付けたときの文は、`locales.paramsSchema:`ではなく`locales.params:`で始まります。

- Next.jsのApp Routerのための入口`@k8ordo/i18n/next`を足しました。最上位のレイアウトを`app/[locale]/layout.tsx`に置くと、Server ComponentとClient Componentの文言が、URLの`[locale]`で描かれます。`@k8ordo/ui`と`@k8ordo/form`の組み込みの文言も同じです。ロケールは、Next.js 16.3以降の`next/root-params`から読みます。

  ```tsx
  // app/[locale]/layout.tsx
  <html dir={locales.definitions[locale].dir} lang={locale}>
    <body>
      <LocaleProvider>{children}</LocaleProvider>
    </body>
  </html>

  // app/[locale]/news/page.tsx
  export default async function NewsPage() {
    await accept();
    const news = await loadNews();
    return <h1>{text({ ja: 'お知らせ', en: 'News' })}</h1>;
  }
  ```

  - `LocaleProvider`は、`<body>`の中に1つだけ置きます。その下のClient Componentにロケールを渡します。
  - asyncでないServer ComponentとClient Componentは、何も書きません。ページは静的なままです。
  - asyncのServer Componentと`generateMetadata`は、最初に`await accept()`を書きます。書き忘れて`await`の後で文言を読むと、`text: read after an await — …`のエラーになります。
  - Server ActionとRoute Handlerには、Next.jsがroot paramsを渡しません。ページが`bind`でロケールを渡し、アクションは`locales.run`の中で文言を呼びます。ここで`accept()`を呼ぶと、`accept: not inside a Server Component render — …`のエラーになります。
  - 集合に無い`[locale]`は`notFound()`になります。
  - ブラウザの文言は、URLではなく`LocaleProvider`が最後に描いたロケールを読みます。`next/link`で別のロケールへ移っても、文言はすべて新しいロケールで描かれます。

  `react`を必須のpeerにしました。`next`は、`@k8ordo/i18n/next`を使うときだけ要る任意のpeerです。

- `locales.paramsSchema`を`locales.params`に名前を変え、Standard Schemaのスキーマから`@k8ordo/field`の宣言（`field.object({ locale: field.enum(…) })`のデータ）にしました。宣言はもうスキーマではないので、名前から外しました。型の`LocaleParamsSchema`はなくなりました。

  宣言は、集合に無いロケールの値を拒むだけです。受け付けたロケールをサーバーの今のロケールにするのは、宣言を読む`@k8ordo/framework`です。

  移行: `locales.paramsSchema`を読んでいたところは、`locales.params`を読みます。`@k8ordo/framework`の`[locale]`のレイアウトは、この宣言をexportしなくなりました。

- `currentLocale()`と`parseAcceptLanguage()`を公開から外しました。どちらも、同じことをする別の書き方があったためです。

  移行:

  - `currentLocale()`は、アプリの集合の`locales.getLocale()`で読みます。集合の型が付き、`null`になりません。集合を定義していない環境で`null`を返す読み方は、`@k8ordo/ui`と`@k8ordo/form`が内部で使うだけになりました。
  - `parseAcceptLanguage(request.headers.get('accept-language'))`を`negotiate`に渡していたところは、`locales.negotiateRequest(request)`で選びます。ヘッダーの読み方は同じで、訪問者が前に選んだロケールは`chosen`で先に試せます。

- `message()`と`Message`型、`Variants`型を消し、文言を`text()`で書くようにしました。文言を使う部品の中で、文言1つにつき1回`text({ ja, en })`を呼びます。`text()`は、呼んだ時点のロケールの文をその場で返します。文言を置くモジュールや、文言の名前は要りません。

  ```tsx
  export function CartNotice({ name }: { name: string }) {
    return (
      <p>
        {text({
          ja: `${name}をカートに入れました`,
          en: `Added ${name} to your cart`,
        })}
      </p>
    );
  }
  ```

  - 訳には、文字列かReactの要素1つを書きます。リンクを含む文言は、どのロケールも要素で書きます。部品の文言をまとめたオブジェクトや関数は、型エラーになります。
  - 登録したロケールの欠けと、登録に無いロケールは、これまでどおり型エラーになります。
  - 値は、部品の変数をテンプレートリテラルに書き込みます。日付や数値、複数形は、これまでどおり`locales.dateTimeFormat()`などで書きます。
  - `text()`が返すのは文字列か要素なので、Server ComponentからClient Componentへpropsとしてそのまま渡せます。
  - `text()`は関数の中で呼びます。モジュールの先頭で呼ぶと、読み込んだ時点のロケールの文で固まります。実行時にはエラーになりません。
  - 集合を定義していないところで呼ぶと、ブラウザでは`text: no locale set is defined in this browser — …`、サーバーでは`text: no locale set is defined on this server — …`のエラーになります。ブラウザの文は、集合を定義するモジュールをimportする場所として、最上位のレイアウトが描くClient Component（Next.jsではクライアントのProvider）、テストの`setupFiles`、`.storybook/preview.tsx`を挙げます。サーバーの文は、最上位のレイアウトとテストの`setupFiles`を挙げます。今のロケールの訳が無いときは`text: no text for "fr" in ["ja","en"]`のエラーになります。

  移行:

  - `message({ ja, en })`で宣言していた文言は、それを使う部品の中の`text({ ja, en })`に移します。2つ以上の部品で使う文言だけを、`text()`を呼ぶ関数にして共有します。
  - 値を受け取る文言（`ja: (name) => …`）は、部品の変数を書き込んだテンプレートリテラルにします。
  - `Message`型のpropsは`string`型にします。リンクを含む文言も受け取るなら`ReactNode`型です。`label()`のような呼び出しは外します。
  - モジュールの先頭に置くデータや、`field`の`messages`、`@k8ordo/form`の規則に渡していた文言は、`() => text({ … })`にします。

### Minor Changes

- ロケールの型を`Register`に登録していないとき、`RegisteredLocale`を理由を書いた型にしました。これまでは`string`に戻り、`message`がどのロケールの組み合わせでも通っていました。`@k8ordo/framework`で`.k8ordo/`を生成し忘れたときや、tsconfigの`include`から漏れたときも、ロケールの欠けが型エラーにならないまま型検査が通っていました。

  いまは、すべての`text()`の呼び出しが次の型エラーになります。`RegisteredLocale`も同じ型になるので、ロケールと比べたところも型エラーになります。

  ```
  Object literal may only specify known properties, and 'ja' does not exist in type 'Readonly<Record<"@k8ordo/i18n: no locale set is registered; declare Register.locale, or under @k8ordo/framework generate .k8ordo/ and include it in tsconfig", …>>'.
  ```

  `locale: string`のように、リテラルの和集合でない型を登録したときも、`Register.locale is not a literal union`の型エラーになります。検査を外して広い型で使う方法はありません。

  移行: `Register`を拡張していなかったアプリは、ロケールの集合を定義するモジュールで登録します。

  ```ts
  declare module '@k8ordo/i18n' {
    interface Register {
      locale: LocaleOf<typeof locales>;
    }
  }
  ```

  `@k8ordo/framework`のアプリは、`k8ordo generate`か`vite dev`、ビルドで`.k8ordo/`を生成し、tsconfigの`include`に`.k8ordo/**/*.ts`を書きます。未登録のまま文言を書いていたテストは、テストが使うロケールの和集合を登録します。

- テスト用の入口`@k8ordo/i18n/testing`を足しました。`resetLocales()`は、`defineLocales`が`globalThis`に登録したロケールの一覧と、サーバーで現在のロケールを持つストレージを消します。続くコードは一覧を定義していないアプリと同じになり、`text()`はエラーになって、`@k8ordo/ui`と`@k8ordo/form`は日本語で表示します。ルートのparamsで入ったロケールもストレージごと消えます。

### Patch Changes

- パッケージ同士の約束を1か所にまとめました。`globalThis`に置く名前、ページの木のpathnameを配るcontext、pathnameの正規化、routerが横取りするナビゲーションの条件、現在のロケールの読み方です。これまでは2つのパッケージがそれぞれ同じ名前や同じ処理を書いていました。今はリポジトリの中の公開しないパッケージに1回だけ書き、各パッケージがビルド時に同梱します。公開APIは変わりません。

  挙動が変わるのは次の2点です。

  - `@k8ordo/state/testing`の`mountPageUrl`は、`@k8ordo/router`と同じ条件でナビゲーションを横取りします。再読み込み、JavaScriptなしのフォーム送信、ダウンロードはブラウザに任せます。これまではページ内のfragmentへの移動だけを任せていました。
  - `notFound()`が投げる値の目印を`Symbol.for('@k8ordo/router/not-found')`に変えました。ほかの`@k8ordo/*`の名前と綴りを揃えたためです。`isNotFound()`は同じ版の`@k8ordo/router`が投げた値を見分けます。

- Updated dependencies:
  - @k8ordo/field@5.0.0

## 4.0.0

### Major Changes

- `localize(pathname, locale)`が、先頭の区間が集合のロケールならそれを置き換えるようにしました。`localize('/ja/ui', 'en')`は`/en/ui`です。先頭がロケールでなければ、これまでどおり区間を付けます（`/ui`は`/en/ui`、`/fr/ui`は`/en/fr/ui`）。

  これまでは区間がすでにあるかを確かめず、`localize('/ja/ui', 'en')`は`/ja/en/ui`というどのページにも当たらないURLになっていました。言語の切り替えでは、`usePathname()`の値を`delocalize`に通してから渡す必要がありました。いまは`withBase(locales.localize(usePathname(), locale))`で、今のページの別の言語へのURLになります。

  移行するには、`locales.localize(locales.delocalize(pathname).pathname, locale)`を`locales.localize(pathname, locale)`にします。前の書き方も同じ結果になるので、そのままでも動きます。ロケールの区間が2つ並ぶURLを意図して作っていたコードは、文字列を自分で組み立ててください。

- ロケールの集合が定義されていないところで文言を呼ぶと、`message: no locale set is defined here`のエラーになるようにしました。これまでは最初に書いた文を返していました。集合が無いとURLの区間がロケールかどうかも既定のロケールも決まらないので、`/en/…`でも`defineLocales`の`default`でもない言語を、エラーにならないまま描いていました。

  `@k8ordo/framework`のアプリでは、`src/i18n.ts`がブラウザでもサーバーでも、どのルートのファイルより先に読まれるので、何も変えなくてかまいません。`currentLocale()`は今までどおり、集合が無ければ`null`を返します。

  移行するには、次のように書き換えます。

  - アプリのコンポーネントや文言を呼ぶVitestのテストは、`setupFiles`に挙げたファイルの先頭で`import './src/i18n';`のように集合を定義するモジュールを読み込みます。
  - Storybookは、`.storybook/preview.tsx`の先頭で同じモジュールを読み込みます。
  - `@k8ordo/framework`の外のアプリは、集合を定義するモジュールを、サーバーとブラウザの両方で文言より先に読み込みます。ブラウザでは、ルートが描くClient Componentからimportします。

- `negotiateRequest`の`cookie`オプションをなくし、訪問者が前に選んだ言語の値を受け取る`chosen`にしました。`@k8ordo/framework`のguardでは`locales.negotiateRequest(request, { chosen: cookies().get('locale') })`と書きます。`chosen`は`Accept-Language`より先に使われ、`null`と`undefined`は選択が無いものとして扱います。1つ目の引数は`headers`を持つものなら何でもよく、`Request`のほか、ページが受け取る`request`も渡せます。

  これまでは`cookie`にCookieの名前を渡すと、`@k8ordo/i18n`が`Cookie`ヘッダーから生の値を読んでいました。値がタグそのままのCookieしか読めず、ログインした訪問者のプロフィールの言語のように、Cookieの外にある選択は渡せませんでした。いまは選択をどこに置くかをアプリが決め、`@k8ordo/i18n`はCookieを読みません。

  移行するには、次のように書き換えます。

  - `locales.negotiateRequest(request, { cookie: 'locale' })`は、`locales.negotiateRequest(request, { chosen: cookies().get('locale') })`にします。`cookies()`は`@k8ordo/framework/server`から読みます。framework以外のサーバーでは、自分でCookieを読んで値を渡します。
  - 言語の切り替えで`cookieStore.set`するCookieは、これまでどおりで変わりません。
  - `NegotiateRequestOptions`の`cookie`を参照している型は`chosen`にします。

### Minor Changes

- `locales.negotiate`が、リストの`null`と`undefined`を読み飛ばすようにしました。BCP 47ではないタグと同じ扱いです。ブラウザで、Cookieに覚えた選択を`navigator.languages`の前に並べるときは、`locales.negotiate([saved?.value, ...navigator.languages])`と書けます。

  これまでは各要素に`toLowerCase()`を呼んでいたので、`undefined`が混ざるとエラーになりました。選択がまだ無いときに備えて、`[...(saved?.value === undefined ? [] : [saved.value]), ...navigator.languages]`のように条件つきで展開する必要がありました。

### Patch Changes

- ガイドとREADMEの例で、`formFields`を呼ぶ場所を、ページのServer Componentの描画の中の1通りにしました。これまでの最初の例はモジュールのトップレベルで呼び、「1回だけ導く」と書いていました。文言は`formFields`を呼んだときに決まるので、トップレベルで呼ぶと、どのリクエストにも最初に読み込んだときのロケールの文言が出ます。二言語のアプリでは間違った言語のまま、エラーにもなりませんでした。

  `@k8ordo/state`のガイドのGETフォームの例と、`@k8ordo/i18n`のガイドの`@k8ordo/form`の項も同じ書き方にそろえました。モジュールのトップレベルで呼んでいるアプリは、ページの描画の中で`fields={formFields(schema)}`のように呼んでください。

- `@k8ordo/framework`のガイドに「Preferences」の節を足し、訪問者の設定をどこに置くかを3つの規則にまとめました。見た目だけを変える設定は`defineLocalState`に置き、`inlineRead()`のインラインスクリプトで描く前に当てます。サーバーが値で応答を変える設定は、serverモードで`defineCookieState`に置き、`parseCookies`で読み、`cookie(patch, current)`か`update()`で書きます。言語の選択は素のCookieに置き、`negotiateRequest`の`chosen`に渡します。`@k8ordo/state`の例で密度をCookieに置いているのは、JavaScriptの無いフォームで変え、それを受けるServer ActionがCookieにしか書けないからだと、2つ目の規則に書きました。

  これまでは、`@k8ordo/color-scheme`のガイドが表示の設定をlocalStorageに置くよう勧め、`@k8ordo/state`のガイドとexampleは密度をCookieに置いていて、どちらを選ぶかの基準がありませんでした。`@k8ordo/state`、`@k8ordo/color-scheme`、`@k8ordo/i18n`のガイドからは、この節へ1文で案内します。docsサイトでは、frameworkの`request`のページに同じ節を足し、stateのCookieとcolor-schemeの保存先のページから案内します。

  `request`を読む例（`references/guards.md`）は、素の`theme`のCookieから`data-theme`を、`Accept-Language`から`<html lang>`を書いていて、この規則と`getLocale()`で`lang`を書く決まりの両方に反していました。Cookieの状態を`parseCookies(request.cookies)`で読んで`initialCookie`に渡し、ヘッダーは`Sec-GPC`を読む例に書き換えました。

- ガイドに「Adding a locale」の節を足し、ロケールを足すときに書き足す場所を1か所にまとめました。`src/i18n.ts`の集合に足す、そのロケールの文を持たない`message()`が型エラーになる、`@k8ordo/ui`が同梱しないロケールなら`registerMessages`に`Messages`型の辞書を渡す（`en`を展開すれば、訳していないキーは英語のまま）、zodの既定の文言の表があればそれも足す、の4つです。`[locale]`のスキーマ、言語の選択、`localize`、静的ビルドの`paths.ts`、`<html lang dir>`は集合から読むので、書き足すものはありません。docsサイトの`/i18n/locales`にも同じ節を足しました。

- ガイドのserverモードの`/`の例を、`redirect(href('/:locale', { locale }))`で書くようにしました。`@k8ordo/framework`の`guard.ts`は`redirect()`を受けるようになったので、`Location`を手で付けた`307`の`Response`を組む書き方と、`withBase`で`base`を付け直す説明をなくしました。URLはリンクと同じく`href`が作り、Viteの`base`も付きます。

- 文言を書いていない検証に出るzodの既定の文言を、リクエストのロケールに合わせる書き方を、`@k8ordo/i18n`のガイドの`@k8ordo/form`の項に足しました。zodの設定はプロセスに1つなので、`z.config(z.locales.en())`のように固定すると、二言語のアプリでもどのリクエストにも同じ言語の文言が出ていました。`src/lib/zod-locale.ts`に、`satisfies Variants<…>`で型を付けたロケールごとの表と、`locales.getLocale()`で引く`z.config({ localeError })`を書き、スキーマを書くモジュールの先頭でimportします。ロケールを足して表に書き忘れると型エラーになります。`src/i18n.ts`はブラウザでも読み込まれるので、そこには置きません。

  `@k8ordo/form`のガイドからは、この項へ1文で案内します。

- ガイドで、ルートレイアウトの`<html lang dir>`を`locales.getLocale()`から書く1通りにしました。これまでは`locales.delocalize(pathname).locale ?? locales.default`で書き、`getLocale()`も同じ結果になると説明していました。`not-found.tsx`を`[locale]`より上に置いたアプリの404では、`delocalize`はURLのロケールを、文言は既定のロケールを読むので、`<html lang>`と本文の言語が食い違っていました。`getLocale()`は文言と同じロケールを返します。

  静的なホストの`404.html`については、`not-found.tsx`が描くClient Componentのeffectで、`lang`と`dir`を`getLocale()`から書き直す例を足しました。ルートレイアウトはServer Componentなので、ブラウザでは描き直されません。

  `delocalize(pathname)`で`<html lang>`を書いているアプリは、`const locale = locales.getLocale();`に置き換えられます。ルートレイアウトが`pathname`をほかに使わなければ、受け取らなくてかまいません。

## 3.0.0

### Major Changes

- staticモードで、パラメータの値を`framework()`の`paths`オプションではなく、パラメータのディレクトリに置く`paths.ts`から読むようにしました。`src/routes/blog/[slug]/paths.ts`は、`slug`の値を配列かそのPromiseで返す関数をdefault exportします（型は`@k8ordo/framework`の`Paths<'/blog/:slug'>`）。これまでは`vite.config.ts`の中で値を並べていたので、アプリのエイリアスや`server-only`のモジュールを素直に読めず、URLの情報の一部が`routes/`の外にありました。`paths.ts`はページと同じモジュールグラフで実行されるので、ページと同じデータの読み方をそのまま使えます。値はそのディレクトリより下のすべてに使われ、`/blog/:slug/og.png`のような`route.ts`や`redirect.ts`のパターンを手で展開する必要はありません。関数は上のディレクトリのパラメータを引数として受け取り、上の値の組み合わせごとに1回呼ばれます。値はエスケープする前の文字列で返します。`fallback.tsx`のシェルの場所も、上の`paths.ts`が返す値ごとに自動で決まります（`[locale]/paths.ts`が`ja`と`en`を返せば`/ja/posts/:id`と`/en/posts/:id`）。`fallback.tsx`と同じディレクトリに`paths.ts`を置くと、返した値はページとして書き出され、残りの値にシェルが答えます。`vite dev`は、どの`paths.ts`も返さなかった値にビルドしたサイトと同じく答えるようになりました。`fallback.tsx`があればシェルで、無ければ404です。これまでは、どの値も`page.tsx`で描画していました。`@k8ordo/i18n`の`locales.paths`は削除しました。移行するには、`vite.config.ts`から`paths`を消し（残っていると設定を読んだ時点でエラーになります）、パラメータのディレクトリごとに`paths.ts`を置きます。`paths: locales.paths`を渡していたアプリは、`src/routes/[locale]/paths.ts`で`locales.all`を返します。

## 2.3.1

### Patch Changes

- `@k8ordo/*`のパッケージを、すべて同じバージョンで出すようにしました。これまで`@k8ordo/ui`だけは別にバージョンを上げていたので、ほかのパッケージは2.0.0から2.3.1へ飛びます。このリリースに中身の変更はありません。

## 2.0.0

### Major Changes

- ロケールの集合が定義されていない環境では、URLの先頭区間をロケールとして読まないようにしました。`message()`は最初の文言を返し、`currentLocale()`はこれまでどおり`null`を返します。

  これまでは、集合を定義したモジュールがブラウザで読まれていないとき、文言に変種のある区間（`/en/…`の`en`）だけをロケールとして推し量っていました。推測が当たるのは文言にその区間の変種があるときだけで、`currentLocale()`は`null`のままなので、`@k8ordo/ui`の組み込みの文言はサーバーとブラウザで食い違うことがありました。

  `@k8ordo/framework`のアプリは何もしなくて構いません。ブラウザの入口が`src/i18n.ts`を最初に読みます。ほかのフレームワークでは、集合を定義したモジュールを、最初に動くclientモジュールからimportしてください。

### Patch Changes

- 別のURLのために描いた文書も、HTMLの要素のままハイドレーションするようにしました。

  静的なビルドの`404.html`と`fallback.tsx`の殻は、訪問者のURLとは別のpathnameのために描かれます。これまでブラウザはそれらをハイドレーションせず、`createRoot`で描き直していたので、HTMLの要素はすべて別の要素に置き換わっていました。インラインスクリプトの中身や`src`も書き直すため、`require-trusted-types-for 'script'`を強制した文書では、その書き込みが拒まれていました。

  - ハイドレーションの間は、`usePathname()`と`@k8ordo/i18n`の文言が、文書を描いたときのpathnameを読みます。HTMLと食い違わないので、要素はそのまま残ります。
  - ハイドレーションを終えると、同じページを訪問者のURLで描き直します。Client Componentの文言は、これまでどおり訪問者のロケールになります。
  - `usePathname()`を読むeffectは、最初のコミットで描いたときのpathnameを受け取り、そのあと訪問者のURLを受け取ります。

## 1.4.4

## 1.4.3

## 1.4.2

## 1.4.1

## 1.4.0

## 1.3.0

## 1.2.1

## 1.2.0

## 1.1.0

## 1.0.0

### Major Changes

- ロケールの定義に `timeZone` と `dir` を必須で持たせる（破壊的変更）。

  - `defineLocales` はタグの配列ではなく、タグをキーにしたオブジェクトを受け取るようになった。各ロケールは、日付を表示する IANA のタイムゾーン（`timeZone`）と文字の向き（`dir`: `'ltr' | 'rtl'`）を必ず書く。実行環境のタイムゾーンはサーバーと訪問者のブラウザで違うので、それに任せて書いた日付は HTML と hydrate で食い違う。`Intl.Locale#getTextInfo` はまだ全ブラウザに無いので、向きも宣言する。
  - 集合に `definitions` を足した（`locales.definitions[locale].dir` を `<html dir>` に書く）。型 `LocaleDefinition` を公開した。
  - 空の集合、実行環境が知らないタイムゾーン、欠けたタイムゾーン、`ltr` / `rtl` 以外の `dir` は `defineLocales` で `TypeError` を投げる。キーは重複できないので「タグが 2 回ある」検査は無くなった。
  - `default` を省いたとき、`locales.default` の型は先頭のタグではなく一覧の和集合になる（オブジェクトのキーの順は型に残らないため）。実行時の既定値は従来どおり先頭に書いたタグ。

  移行: `defineLocales(['ja', 'en'])` を `defineLocales({ ja: { timeZone: 'Asia/Tokyo', dir: 'ltr' }, en: { timeZone: 'UTC', dir: 'ltr' } })` のように書き換える。

  サイトは `src/i18n.ts` を新しい形にし（`ja` は `Asia/Tokyo`、`en` は `UTC`）、ルートレイアウトが `<html dir>` を書くようにした。`/i18n/locales` に `timeZone` と `dir` の節を足した。

- 1.0.0 として安定版にする。以後は semver に従い、公開 API を壊す変更は major でだけ出す。`@k8ordo/*` のうち form・state・router・i18n・color-scheme・framework の 6 つはそろって 1.0.0 になり、以後も同じ版で出す。どれか 1 つが版を上げれば、変更のないものも同じ版で出る（`@k8ordo/ui` は別の版で続く）。互いの peer は `^1.0.0` で結ぶ。

  0.1.0 から上げるときに手を入れるもの（詳しくは下の各項目）:

  - `defineLocales` は、タグの配列ではなく、タグごとに `{ timeZone, dir }` を書いたオブジェクトを受け取る。
  - `default` を省いたとき、`locales.default` の型は先頭のタグではなく全ロケールの和集合になる。
  - `process.getBuiltinModule` から `AsyncLocalStorage` を得られないサーバー側のランタイムでは、`paramsSchema` がロケールを受け付けたときに throw する。

  この版で足した主なもの: `locales.paths`、`negotiateRequest`、`Intl` の 5 つの補助（`dateTimeFormat` など）、`currentLocale()`。

### Minor Changes

- ロケール集合に、今のロケールで `Intl` を引く補助を足した: `dateTimeFormat` / `numberFormat` / `relativeTimeFormat` / `pluralRules` / `listFormat`。

  - どれも `Intl` のオブジェクトそのものを返す（`format`・`formatToParts`・`select` などは `Intl` のまま）。独自の書式の記法は無い。
  - ロケールとオプションの組ごとに 1 つ作ってキャッシュし、次からは同じものを返す。
  - `dateTimeFormat` は、そのロケールの `timeZone` でしか日付を書かない。オプションの型は `timeZone` を受け付けず（`LocaleDateTimeFormatOptions`）、`as` で押し通してもロケールのものが勝つ。サーバーとブラウザでタイムゾーンがずれて hydrate が食い違う失敗を、型で起きなくするため。
  - hook ではないので、Server Component・Client Component・文言の関数の中のどこでも呼べる。型 `IntlFormats` と `LocaleDateTimeFormatOptions` を公開した。

  サイトに `/i18n/formatting`（日付と数値）のページを足し、`/i18n/messages` と `/i18n/routing` のコード例を補助を使う形に直した。

- - `locales.paths` を追加。`@k8ordo/framework` の static モードの `paths` オプションにそのまま渡せる関数で、`/:locale` を持つパターンをロケールの数だけ展開する。ほかの param は展開しない。`/:locale/blog/:slug` は `/ja/blog/:slug` のように param を残して返り、ビルドはそれを描かずに `static build needs pathnames for /:locale/blog/:slug` で止まるので、2 つ目の param を持つサイトは同じ関数の中で残りを展開する（`(patterns) => locales.paths(patterns).flatMap(expandSlug)`）。
  - ガイドの「router との組み合わせ」を、router の `bindParams` にロケールを供給する形に書き換えた。i18n は router に依存しない（結ぶのはアプリの 1 行）。`[locale]` の `paramsSchema` は `export const { paramsSchema } = locales` と分割代入で書いてよい（`@k8ordo/framework` は `paramsSchema` の export を構文木から読む）。

- `currentLocale()` を公開した。アプリケーションの集合が決める今のロケール（名指されたロケール、無ければ集合の既定）を返し、その環境で集合が定義されていなければ `null` を返す。

  知らないアプリケーションの中で描くライブラリ向けの読み口で、`@k8ordo/ui` の組み込みの文言がこれを読む。集合を定義していないアプリでは URL が `/ja/…` で始まっていても `null` なので、サーバーとブラウザで答えが揃う。GUIDE の `@k8ordo/ui` との組み合わせも、`UIProvider` に辞書を渡す書き方から、集合を定義すれば ui の組み込みの文言が従う書き方に改めた。集合を定義するモジュールはブラウザでも読み込み、`ja` / `en` 以外のロケールは `@k8ordo/ui/i18n` の `registerMessages` で登録する。

- ロケール集合に `negotiateRequest(request, { cookie? })` を足した。Request から、定義したロケールのどれかを選ぶ。

  - `cookie` で名前を渡すと、その Cookie（訪問者が前に選んだロケール）を先に、次に `Accept-Language` を希望の順に試す。どちらも `negotiate` と同じ規則（完全一致 → 同じ言語 → 既定値）を通るので、集合にもう無いロケールが Cookie に残っていてもヘッダーに落ちる。
  - Cookie の名前はアプリケーションが決める。`cookie` を省くとヘッダーだけを読む。
  - ページより前に走り redirect を返せるファイルから、`/` をロケールへ振り分けるのに使う。型 `NegotiateRequestOptions` を公開した。
  - GUIDE に、言語の切り替えでロケールの Cookie を書く例を足した。Cookie Store API の既定のままではブラウザを閉じると消えるセッション Cookie になり、`SameSite=Strict` なのでほかのサイトのリンクから来た最初のリクエストには付かないので、`sameSite: 'lax'` と遠い `expires` を付けて書く（`maxAge` は TypeScript の `lib.dom` の `CookieInit` にまだ無いので、`expires` で書く）。

  サイトの `/i18n/locales` に `negotiateRequest` を足し、サーバーで `/` を振り分ける例（`/i18n/integrations`）をこれに書き換えた。

### Patch Changes

- 同梱ドキュメントを実装に追従させました。

  - `localize` は、渡されたパスが既にロケールを持つかを検査しない（`localize('/en/ui', 'ja')` は `'/ja/en/ui'`）と書きました。
  - `parseAcceptLanguage` は数でない `q` を無視し、0 以下の重み（空の `q=` を含む）を捨てる、と書きました。関数の文言では、全ロケールの変種に同じ引数を宣言する（使わないものは `_count` のように）と書きました。
  - Testing に、最後に呼んだ `defineLocales` が文言の読む集合になること、ブラウザ環境では `run` が throw すること、`document` を定義する jsdom・happy-dom もブラウザ環境に数えられることを書きました。
  - README に、サーバーのロケールは `process.getBuiltinModule` から得る `AsyncLocalStorage` に載るので、サーバー側のランタイムがその API を持つ必要がある、と書きました。

- 同梱ドキュメントの文言の例を、名前で import する形に揃えました。

  - `import * as nav from '../messages/nav'` や `import * as m from '../messages'` をやめ、`import { home } from '../messages/nav'` のように使う文言だけを名前で import して `home()` と呼ぶ形にしました。文言を呼ぶ例には import の行を載せています。
  - GUIDE の「Where messages live」で勧めていた、各ファイルを名前空間として再 export する `src/messages/index.ts` をやめました。領域ごとに 1 つのファイルを `src/messages/` に置き、名前で import する形を勧めます。2 つのファイルが同じ名前を export するときは、import で名前を付け替えます。

- 404 がどのロケールで描かれるかの説明を実装に合わせた。

  - GUIDE は「`404.html` の Client Component は hydration の後に訪問者のロケールで描き直される」と書いていたが、実際には hydration の最中に URL を読んで失敗していた。`404.html` は hydrate されずに訪問者の URL で描き直されること、`/en/…` の 404 はサーバーでも `en` で描かれること、`getLocale()` と `delocalize` が 404 でも一致することに直した。
  - ドキュメントサイトの framework・i18n・router の各ページと、同じ思い込みで書かれていたコメントも直した。

- `/` の振り分けの説明を、`@k8ordo/framework` の server モードでは `guard.ts` が `307` で答える書き方に改めた。

  - GUIDE の「The `/` page」は、`parseAcceptLanguage` と redirect でサーバーでも同じ判断ができる、と書くだけで、どこで redirect を返すかを示していなかった。`(home)/guard.ts` が `locales.negotiateRequest(request, { cookie: 'locale' })` で選び、`withBase(locales.localize('/', locale))` へ `307` を返す形にした。guard を `/` だけに効かせるためにルートグループに入れること、`null` を返すページが要ること、`308` にしない理由も書いた。`guard.ts` を拒む static モードでは、これまでどおり effect で移る。
  - llms.txt の GUIDE の要約に、`/` の振り分けがモードで違うことを足した。
  - ドキュメントサイトの `/i18n/integrations` の server モードの節（コード例をページ＋クライアントの `RedirectTo` から guard＋`null` のページに）と、`/i18n/routing` の `/` の節も同じ内容に直した。

- `AsyncLocalStorage` を `process.getBuiltinModule` から得られないサーバー側のランタイムでは、`paramsSchema` がロケールを受け付けたときに throw するようにした。これまでは受理したのに `getLocale()` が既定ロケールを返していた（`locales.run` は元から throw していた）。ブラウザでは従来どおり受理するだけで、何も書かない。

- 同梱ドキュメントと `Register` の説明を、`@k8ordo/framework` が `Register` を生成するようになったことに合わせました。GUIDE・README・`llms.txt` は、フレームワークのアプリでは `src/i18n.ts` が `locales` を export するだけで `Register` を書かないこと、それ以外のアプリはこれまでどおり手で書くことを説明します。

- README の「AI Agent Documentation」節を他のパッケージに揃えました。エージェントの `CLAUDE.md` / `AGENTS.md` に貼るスニペットと、同梱ドキュメント・サイトの `llms.txt`・web 上の markdown twin の表を足し、License 節に LICENSE へのリンクを書いています。

- ブラウザでロケールを読むとき、Vite の `base` を外した pathname の先頭の区間を読むようにした。`base: '/docs/'` のもとで `/docs/en/ui` は `en` になる（これまでは `docs` を読んで既定のロケールになっていた）。Vite の外では base は無いものとして読む。

- `[locale]` のページから送られた Server Action が、`@k8ordo/framework` の server モードではそのページのロケールで走るようになったことに合わせ、`locales.run` とフォームの説明を書き直した。

- 同梱ドキュメントの `@k8ordo/form` との組み合わせを、ルールの文言に関数を渡せるようになったことに合わせました。`defineForm` のルールにも文言の関数をそのまま渡し、定義はモジュールの先頭に置いたままにできます（これまでは文言を「制約を宣言する場所で呼ぶ」と書いていたので、宣言したときのロケールの文言に固定されていました）。

- 任意の peer の `typescript` の下限を `>=7.0.2` から `>=7.0.0` にする。TypeScript 7 の正式版は 7.0.2 が最初なので、受け付ける版は変わらない。ドキュメントで「TypeScript 7以上」と書けるようにするため。
