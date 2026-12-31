# @k8ordo/router

## 7.0.0

## 6.2.2

## 6.2.1

### Patch Changes

- 必須のpeerから`@k8ordo/field`を外しました。`@k8ordo/router`は読み込んでいないので、ルーターだけを使うアプリに入れる必要はありません。

## 6.2.0

## 6.1.0

### Minor Changes

- 保存していない入力が残っているページを離れる前に、ユーザーに確かめる`useConfirmLeave`を足しました。`useConfirmLeave(form.isDirty ? '保存せずに移動しますか？' : null)`のように、聞くことがある間だけ文を渡します。

  - リンクと、戻る・進むでのページの切り替えは、渡した文で聞きます。
  - タブを閉じるとき、再読み込みするとき、ほかのサイトへ移るときは、ブラウザが決まった文で聞きます。iOSのSafariは聞きません。
  - `navigation.navigate()`や、Server Actionの後の`redirect()`のように、コードから移動するときは聞きません。フォームの送信でも聞きません。
  - パスの変わらない移動では聞きません。

## 6.0.0

### Patch Changes

- Updated dependencies:
  - @k8ordo/field@6.0.0

## 5.4.0

## 5.3.0

## 5.2.0

## 5.1.0

### Patch Changes

- `precommitHandler`を持たないブラウザ（Safari 27.3より前）で、ページを切り替えるpushとreplaceがURLだけを変え、次のページを出さないまま止まっていたのを直しました。そのブラウザでは、戻る・進むと同じく先にURLを確定させ、次のページを読み終えてから画面に出します。

## 5.0.0

### Major Changes

- `@k8ordo/field`を必須のpeerにしました。`@k8ordo/field`はこの版で加わったパッケージで、`@k8ordo/*`が受け取る値の宣言（値の種類、制約、既定値、フォームが出す文言）を書く語彙です。`field`で1回書いた宣言を、受け取るどのパッケージも同じ規則で読みます。`field`のimport元は、どのパッケージと使うときも`@k8ordo/field`の1つです。

  - `@k8ordo/color-scheme`は、訪問者の選択を保存する値を`field`で宣言します。zodはpeerから外れました。
  - `@k8ordo/i18n`の`locales.params`は、`field`の宣言です。
  - `@k8ordo/router`の`Register`の`params`は、`@k8ordo/framework`が`field`の宣言から読んだparamの型です。

  `@k8ordo/state`、`@k8ordo/form`、`@k8ordo/framework`も、同じ版で`@k8ordo/field`を必須のpeerにしています。

  移行: `@k8ordo/field`をインストールします。`@k8ordo/color-scheme`、`@k8ordo/i18n`、`@k8ordo/router`だけを使うアプリも入れてください。

- ルートファイルがexportするパラメータの宣言を、Standard Schema（zodなど）の`paramsSchema`から、`@k8ordo/field`の`field`で書く`params`に替えました。`@k8ordo/state`と`@k8ordo/form`と同じ`field`で、値の種類と制約を書きます。名前は、ページが受け取るpropの`params`と同じで、ページがexportする`search`と受け取る`search`と同じ並びです。`@k8ordo/field`は`@k8ordo/framework`の必須のpeerになり、`@k8ordo/framework`は`field`も宣言の型もexportしません。

  ```tsx
  // src/routes/products/[id]/page.tsx
  import { field } from '@k8ordo/field';

  export const params = field.object({ id: field.integer({ min: 1 }) });

  export default function ProductPage({
    params: { id },
  }: PageProps<'/products/:id'>) {
    return <h1>{id}</h1>;
  }
  ```

  ページは`params`を`{ params: { id } }`と1段深く分割代入して受け取ります。`{ params }`と受け取ると、exportした`params`と同じ名前の変数になり、`no-shadow`のlintに当たります。

  - `params`は`field.object(…)`だけを受け取ります。それ以外をexportすると、`params: a route file exports … as params, …`のエラーになります。
  - 並んだ宣言は、どれもパス名の文字を読みます。前の宣言の出力は読みません。2つが同じparamを宣言したときは、後の宣言の値がページに届きます。
  - パターンのparamは空にならないので、宣言したparamの型から`undefined`が外れます。
  - `[...path]`は`field.list(field.integer())`のように、区間の並びとして読みます。1つでも読めない区間があれば、そのパターンは答えません。
  - paramは区間の文字なので、`field.password()`と`field.file()`、`messages`を受け付けません。生成した表で型エラーになり、読む時に`params: param "id" …`で投げます。
  - `@k8ordo/router`の型`StandardSchemaLike`、`SchemaOutput`、`ParamsSchemaFor`はなくなりました。宣言が読む値の型は`@k8ordo/field`の`ValueOf`で表します。
  - 静的ビルドのエラー文の`a params schema`は、`a params declaration`になりました。

  zodでできた次のことは、宣言ではできません。

  - 値の変換（大文字にする、`Date`にする）
  - 関数による検査
  - 非同期の検査

  日付は`'YYYY-MM-DD'`の文字のまま読みます。`fallback.tsx`の殻ではページの`params`が走りません。ブラウザでURLの値を確かめるときは、同じスキーマで読み直す代わりに、記事をURLの綴りで引きます。

  移行: `export const paramsSchema = z.object({ … })`を`export const params = field.object({ … })`に書き換えます。`z.coerce.number().int().positive()`は`field.integer({ min: 1 })`です。`[locale]`のレイアウトの`export const { paramsSchema } = locales;`は、書き換えずに消します。

- 開発者に向けたエラー文を、拒んだAPIの名前で始まる形にそろえました。

  - `defineRoutes`が表を拒むエラーは、`defineRoutes: route pattern "/x" is declared twice`のように`defineRoutes:`で始まります。
  - `href`と、`bindParams`が返す`href`のエラーは、`href: "/products/:id" needs a value for ":id"`のように`href:`で始まります。`/*`を渡したときの文は`href: "/*" is a wildcard, which matches pathnames but names none`です。
  - `<Router>`の外で使ったときの文は、`Outlet: no <Router> above it — …`、`usePathname: no <Router> above it, and no page rendered by @k8ordo/framework around it`、`useParams: no matched <Router> above it — …`です。`useMatch`は、これまでの`usePathname`の文ではなく、`useMatch: no <Router> above it, and no page rendered by @k8ordo/framework around it`で拒みます。
  - `useParams`を別のパターンのページの中で呼んだときの文は、`useParams: asked for the params of "/products/:id" under a page of "/products"`です。

  エラー文を文字列で照らし合わせているテストは、新しい文に合わせてください。

- `@k8ordo/framework`のためだけにあった型を、routerから消しました。routerのルートファイルを持たない、pathnameだけを持つという線引きに合わせています。

  - 消した型: `PageProps`、`LayoutProps`、`RouteContext`、`RegisteredPageParams`、`ParsedParams`、`ParsedParamsMap`、`PathFor`。どれもframeworkのルートファイルの型で、`<Router>`の下のページはpropsを受け取りません。
  - `Register`が持つキーは、ルート表の`routes`と、リンクが受け取るparamsの`params`だけになりました。ページが読む`search`などは、frameworkの`Register`に移っています。

  移行:

  - `@k8ordo/framework`のアプリケーションは、`PageProps`、`LayoutProps`、`RouteContext`、`RegisteredPageParams`を`@k8ordo/framework`からimportします。ガイドが書いてきたとおりの書き方で、変わりません。
  - routerだけを使うアプリケーションで`PathFor`を使っていたところは、`` `/products/${string}` ``のようなテンプレートリテラル型を自分で書きます。

- ホストを作るための名前を、新しい入口`@k8ordo/router/host`に移しました。`@k8ordo/router`には、アプリが書くものだけが残ります。`<Router>`や`@k8ordo/framework`を使うアプリのコードは変わりません。

  - `useInterceptedNavigation`と`BrowserPathname`は、`@k8ordo/router/host`からimportします。
  - ホストが木のまわりに置くcontextを、1つの部品`HostProvider`にまとめました。`NavigationGeneration`、`TreePathname`、`PathnameProvider`はexportしません。`HostProvider`は、`useInterceptedNavigation`が返したものを`navigation`に、サーバーの描画とhydrateが対象にするpathnameを`pathname`に、画面に出ているページのpathnameを`treePathname`に受け取ります。
  - `useInterceptedNavigation`が返すものに、画面のページを表す`shown`が加わりました。`HostProvider`の`navigation`にそのまま渡すと、その下で`usePageView`が使えます。
  - ホストの中で、どの遷移が木を画面に出したかを読むには、新しい`useNavigationGeneration`を使います。
  - `useInterceptedNavigation`に渡すものの型`NavigationHandler`は、exportしなくなりました。渡すものの形は変わりません。

  移行: `useInterceptedNavigation`で自分のホストを作っているアプリは、importを`@k8ordo/router/host`に移し、contextの入れ子を`HostProvider`に置き換えます。`NavigationGeneration`を`use()`で読んでいた部品は、`useNavigationGeneration()`で読みます。

  ```tsx
  import { HostProvider, useInterceptedNavigation } from '@k8ordo/router/host';

  const intercepted = useInterceptedNavigation({ claim, load, apply });
  const current = useDeferredValue(latest);

  return (
    <HostProvider
      navigation={intercepted}
      pathname={pathname}
      treePathname={current.pathname}
    >
      {current.tree}
    </HostProvider>
  );
  ```

- `@k8ordo/router`から`normalizePathname`と`withoutBase`のexportを、`@k8ordo/framework`から`normalizePathname`の再exportを消しました。pathnameを比べるのは`matchPath`と`useMatch`の仕事で、baseを外すのはrouterとframeworkが内部で済ませるので、どちらもアプリが使う場面がありませんでした。表の外のパスにbaseを付ける`withBase`は残ります。

- ページを切り替えるpushとreplaceは、次のページを読み終えてからURLを確定させるようにしました。読み込みのあいだ、アドレスバー・`location`・`navigation.currentEntry`は画面のページのままで、`committed`も解けません。読み込みが失敗したり追い越されたりしたときは、URLも履歴も元のままです。戻る・進むと、同じページの読み直しは、これまでどおり先にURLを確定させます。`@k8ordo/framework`のページの移動も同じです。

  - `@k8ordo/router/host`に`redirectTo(url)`と`loadDocument()`、その型`Detour`を足しました。`useInterceptedNavigation`の`load`は、ページの値の代わりにこれらを返せます。
  - `redirectTo(url)`を返すと、URLを確定させる前に同じ履歴の項目のままリダイレクトを追います。続けて追うのは20回までで、それを超えたとき、別のoriginのとき、`claim`が受け取らないURLのときは、ブラウザに文書として読み込ませます。
  - `loadDocument()`を返すと、画面のページのURLから同じpushかreplaceで、ブラウザに文書として読み込ませます。URLは新しい文書が届いたときに変わります。
  - `@k8ordo/framework`は、遷移の答えがペイロードでないとき、ネットワークが失敗したとき、タブより新しいデプロイが答えたときに、URLを確定させずに行き先をブラウザに文書として読み込ませます。これまでは行き先のURLを確定させてから文書を読み直していました。戻る・進むの途中で同じことが起きたときは、これまでどおり確定したURLの文書を読み直します。
  - `usePendingPathname`は、URLがまだ画面のページを指しているあいだの行き先を返し、追ったリダイレクトの行き先に動きます。
  - 読み込み中に戻ると、画面のページを離れて1つ前の項目へ移り、読み込んでいた切り替えは確定しません。

  `load`が投げたときに文書を読み直していたホストは、`loadDocument()`を返してください。

- 型の無い`useRoute()`をなくしました。`<Router>`の下のページは、`useParams(pattern)`で型の付いたparamを読みます。同じことを2通りに書けないようにするためです。

  移行: 1つのページの中では`useParams`に自分のパターンを渡します。複数のページで使い回すコンポーネントは、`useMatch(pattern)`でそのページが開いているかとparamを調べます。

  ```ts
  const { id } = useParams('/products/:id');
  const product = useMatch('/products/:id');
  ```

- `defineRoutes`が返す表から`kind`を消しました。どこからも読まれていませんでした。

  移行: `kind`を読んでいたコードは、その読み出しを消してください。

- `useMatch`は、URLではなく、そのコンポーネントが描かれているページのpathnameで答えるようになりました。URLは次のページが画面に出る前に変わり、戻る・進むでは次のページを読み込む前に変わります。これまでは去っていくページが次のURLでもう一度描かれ、そこで`useMatch`が`null`を返していました。

  - 値が変わるのは、次のページが画面に出たコミットです。URLが変わったコミットではありません。
  - サーバーの描画とhydrateでは、これまでどおり描画しているpathnameを読みます。
  - `usePathname`はこれまでどおりURLを読みます。移動先をすぐに示したいリンクは`usePendingPathname`を使います。

  移行: 去り際の`null`を避けるために置いていた分岐は消せます。

  ```tsx
  const match = useMatch('/:locale/posts/:id');
  // 要らなくなった
  if (match === null) return null;
  ```

### Minor Changes

- `src/i18n.ts`が`locales`をexportするアプリでは、フレームワークが`[locale]`のディレクトリを`locales.params`で読むようになりました。`[locale]`のレイアウトで`locales`の宣言をexportする必要はありません。`/fr/…`のような集合に無いロケールは、これまでどおり404になります。

  `@k8ordo/framework`の`href`は、`[locale]`に今のロケールを補うようになりました。ブラウザではURLが名指すロケール、サーバーではリクエストの宣言が受け付けたロケールです。同じロケールへのリンクには`locale`を渡さず、別のロケールへのリンクだけが渡します。

  ```tsx
  import { href } from '@k8ordo/framework';

  href('/:locale/posts/:id', { id: 1 }); // 今のロケール
  href('/:locale', { locale: 'en' }); // 別のロケール
  ```

  - `PageProps`の`params.locale`は、これまでどおり集合のロケールの型です。
  - `[locale]`の下の`paths.ts`と`fallback.tsx`の殻も、受け付けたロケールで動きます。`[locale]/paths.ts`は、これまでどおり`locales.all`を返します。
  - `@k8ordo/router`に、`bindParams`が返す`href`の型`BoundHref`を足しました。`@k8ordo/framework`からも出しています。

  移行: `[locale]`のレイアウトの`export const { paramsSchema } = locales;`を消します。レイアウトがほかに何もしていなければ、ファイルごと消せます。`bindParams(() => ({ locale: locales.getLocale() }))`で作っていた`href`は消し、`@k8ordo/framework`の`href`を使います。

- ルート表を`Register`に登録していないとき、パターンを受け取る型が理由を書いた型エラーになるようにしました。これまでは`RegisteredPattern`と`RegisteredNavigablePattern`が`/`で始まる任意の文字列に戻り、`href`、`useParams`、`useMatch`、`matchPath`、`PageProps`、`RouteContext`がどのパターンも受け付けていました。`@k8ordo/framework`で`.k8ordo/`を生成し忘れたときや、tsconfigの`include`から漏れたときも、表と照合されないまま型検査が通っていました。

  いまは、パターンを渡したところが次の型エラーになります。

  ```
  Argument of type '"/products"' is not assignable to parameter of type '"@k8ordo/router: no route table is registered; declare Register.routes, or under @k8ordo/framework generate .k8ordo/ and include it in tsconfig"'.
  ```

  キーがリテラルでない表を登録したときも、`Register.routes is not a literal table`の型エラーになります。`routes: Routes`と書いたときや、子の表を``Record<`/${string}`, RouteNode>``と型付けしたときです。検査を外して広い型で使う方法はありません。

  移行: `Register`を拡張していなかったアプリは、`defineRoutes`が返した表を登録します。

  ```ts
  declare module '@k8ordo/router' {
    interface Register {
      routes: typeof routes;
    }
  }
  ```

  `@k8ordo/framework`のアプリは、`k8ordo generate`か`vite dev`、ビルドで`.k8ordo/`を生成し、tsconfigの`include`に`.k8ordo/**/*.ts`を書きます。表に無いパターンで`href`を呼んでいたテストは、テストが使うパターンを並べた表を登録します。

- テスト用の入口`@k8ordo/router/testing`を足しました。`resetRouter()`は、routerが文書の中で覚えているものを消します。履歴エントリごとの離れたときの位置（`sessionStorage`の写しも含む）と、読み込み中のpathnameです。後者は、ページが届く前に`<Router>`をアンマウントすると残り、次のテストの`usePendingPathname()`がその値を返していました。

- ページが表示されたときにcallbackを呼ぶ`usePageView`を足しました。閲覧数を数える処理や、計測ツールにページビューを送る処理を、アプリに`useEffect`を書かずに書けます。ルートレイアウトに置けばすべてのページで呼ばれ、ページに置けばそのページだけで呼ばれます。`@k8ordo/framework`からも`usePageView`と`PageView`型をexportしています。

  ```tsx
  usePageView(({ url }) => {
    gtag('event', 'page_view', { page_location: url.href });
  });
  ```

  DOMの`pageshow`イベントとは別のものです。`pageshow`は文書の読み込みとバックフォワードキャッシュからの復元でだけ発火し、ルーターが描くページの移動では発火しません。

  - 呼ぶのは、文書の読み込み（hydrateのとき）、別のページへの移動、バックフォワードキャッシュからの復元のときです。戻る/進むも移動に含みます。
  - クエリやフラグメントだけの変更、`refresh(url)`での読み直し、読み込み中に取り消した移動では呼びません。
  - 新しいページを描画したあとに、1つのコンポーネントで1回の表示につき1回だけ呼びます。Strict Modeや`<Activity>`でeffectが付け直されても、同じ表示ではもう呼びません。
  - callbackは`{ url, navigationType }`（型は`PageView`）を受け取ります。文書の読み込みでは、`navigation.activation`の種類とURLです。
  - `<Router>`の下か、`@k8ordo/framework`が描くページの中で呼びます。それ以外では`usePageView: no <Router> above it, and no page rendered by @k8ordo/framework around it`のエラーになります。

### Patch Changes

- 同梱のドキュメント（`node_modules/@k8ordo/<name>/docs/`）を、この版のAPIに合わせて書き直しました。どのパッケージも、`docs/GUIDE.md`から`docs/references/*.md`のリファレンスへたどれます。リファレンスはexportごとに、シグネチャ、引数、戻り値、振る舞い、投げるエラーの文、例を書きます。`docs/llms.txt`はその索引です。これまでリファレンスが無かった`@k8ordo/color-scheme`、`@k8ordo/form`、`@k8ordo/i18n`、`@k8ordo/router`、`@k8ordo/state`にも足しました。

- - `@k8ordo/state/testing`の`mountPageUrl`は、`@k8ordo/router`と同じ条件でナビゲーションを横取りします。再読み込み、JavaScriptなしのフォーム送信、ダウンロードはブラウザに任せます。これまではページ内のfragmentへの移動だけを任せていました。
  - `@k8ordo/router`の`notFound()`が投げる値の目印を`Symbol.for('@k8ordo/router/not-found')`に変えました。ほかの`@k8ordo/*`の名前と綴りを揃えたためです。`isNotFound()`は同じ版の`@k8ordo/router`が投げた値を見分けます。

- Updated dependencies:
  - @k8ordo/field@5.0.0

## 4.0.0

### Major Changes

- `NavigablePath`をなくしました。手で書いたパスがルート表のどれかのパターンに合うかを型で確かめる型でしたが、使っていた`@k8ordo/state`の`Register`がなくなり、使うものがありませんでした。URLは表のパターンから`href()`で作る1通りなので、手で書いたパスを確かめる型は、その2つ目の書き方を認めることになります。

  移行するには、`NavigablePath<typeof routes, Path>`で確かめていたパスを、`href()`で作るように書き換えます。たとえば`'/products/42'`は`href('/products/:id', { id: 42 })`にします。パターンとparamの型検査は`href()`が行います。

- `navigateTo`をなくしました。コードからページを移るときは、`href`で作ったURLをNavigation APIの`navigation.navigate()`に渡します。リンクの`<a href>`と同じURLなので、ルーターも同じように扱い、`{ committed, finished }`も同じものが返ります。型の検査とViteの`base`は`href`がすでに受け持っていて、`navigateTo`はそれを`navigation.navigate()`に渡すだけでした。それなのに、paramとオプションがどちらも素のオブジェクトなので、パターンの文字列で見分ける分岐を抱え、すべてのparamを束ねたパターンでは`navigateTo('/:locale', undefined, { history: 'replace' })`と`undefined`の席を書かせていました。

  `bindParams`は、束ねた`href`そのものを返すようになりました。`NavigateToOptions`と`BoundLinks`の型もなくなり、`@k8ordo/framework`からの再exportも消えました。

  移行するには、次のように書き換えます。

  - `navigateTo('/products/:id', { id })`は`navigation.navigate(href('/products/:id', { id }))`にします。
  - `navigateTo('/products', { history: 'replace' })`は`navigation.navigate(href('/products'), { history: 'replace' })`にします。
  - `export const { href, navigateTo } = bindParams(…)`は`export const href = bindParams(…)`にします。

  `navigateTo`は既定で`push`でしたが、`navigation.navigate()`の既定の`'auto'`は、別のURLなら`push`、今と同じURLなら`replace`です。リンクのクリックと同じ振る舞いで、今のページを選び直しても同じエントリが2つ積まれることはありません。

  ドキュメントの使い分けも、ページを変えるのは`navigation.navigate(href(…))`、状態を変えるのは`@k8ordo/state`の`update()`になりました。

- `defineRoutes`が、文法の外のパターンを定義した時点で`TypeError`にするようにしました。認める区間は、`: * ? + { } ( ) \`を含まないリテラル、`:name`（JavaScriptの識別子）、パターン全体の最後に置いた`:name+`と`*`の4つと、`/(name)`のグループだけです。空の区間（`/a//b`、`/a/`）も拒みます。エラー文はパターンと規則を名指しします（`route pattern "/:id?" has the segment ":id?", which is not part of the grammar — …`）。

  これまでは`URLPattern`が読める書き方なら通っていて、型と実行時で答えが食い違っていました。`/:id?`の型は`{ 'id?': string }`なのに、照合の結果は`{ id }`で、`href`は`'id?'`を探して失敗しました。`/foo-:bar`は型ではparamを持たないのに、照合では`bar`を取り、`href`は`/foo-:bar`という壊れたリンクを返しました。`:name+`の位置は、キーごとではなく子のキーまでつないだパターンで調べます。`'/files/:path+': { children: { '/edit': … } }`は`/files/:path+/edit`として拒みます。

  移行するには、拒まれたパターンを文法の中の書き方に直します。`/:id?`は`/`と`/:id`の2つのパターンに、`/files/:path*`は`/files`と`/files/:path+`に分けます。`@k8ordo/framework`が`src/routes/`から作る表は、もともとこの文法の中にあるので影響しません。

- パターンの最後に`:name+`を書けるようにしました。`/files/:path+`は`/files`より下の区間を1つ以上すべて受け取り、`/files`そのものには合いません。これまで複数の区間を受け取れるのは`/*`だけで、受け取った部分は`params`に入らず、リンク先にもできませんでした。`:name+`の値は区間の配列です。`match`、`matchPath`、`useMatch`、`useParams`は区間ごとにデコードした配列を返し、`/files/a%2Fb/c`は`{ path: ['a/b', 'c'] }`になります。`href`と`bindParams`が返す`href`は同じ配列を受け取り、区間ごとにエスケープして`/`でつなぎます。空の配列と空文字の区間は、パターンに合わないパスになるので`TypeError`にします。型も同じで、`ParamsOf<'/files/:path+'>`は`{ path: readonly string[] }`、`PathFor`は`` `/files/${string}` ``です。`Match['params']`の値の型は`string | readonly string[]`に広がります。

  `Match['params']`の値を`string`として読んでいたコード（`match(pathname)?.params`や`useRoute().params`を文字列として渡す箇所）は、型エラーになります。そのパターンの型が分かる場所では`useParams(pattern)`や`ParamsOf<pattern>`で読み直します。表に`:name+`が無く、値がいつも1区間だと分かっている場所では、`typeof value === 'string'`で確かめてから使います。

### Minor Changes

- `LayoutProps<P>`が、ページの無いディレクトリのレイアウトのパターンも受け取るようにしました。`blog/[slug]/layout.tsx`の下に`comments/page.tsx`しか無いとき、これまでは`LayoutProps<'/blog/:slug'>`が型エラーになり、propsの型を手で書き、serverモードで`request`を読むなら`RouteRequest`を`@k8ordo/framework/server`から足す必要がありました。いまは`LayoutProps<'/blog/:slug'>`と書けます。パターンの書き間違いは、生成されるルート表がimportの位置でレイアウトのpropsと照らし合わせるので、そこで型エラーになります。手で書いていたpropsの型は、`LayoutProps`に置き換えられます。

### Patch Changes

- 2つの`paramsSchema`が同じparamを読むとき、`ParsedParams`（`PageProps`と`RouteContext`の`params`、`href`が受け取るparam）がそのparamを後のスキーマの出力で型付けするようにしました。フレームワークはスキーマを外側のレイアウトから順に走らせ、それぞれの出力を前の値に重ねるので、ページが受け取るのは後のスキーマの値です。これまでは型だけが外側のスキーマの出力を残していて、たとえばレイアウトが`year`を数値に、ページが`Date`に読むと、型は`number`なのに値は`Date`でした。外側のスキーマだけが読むparamの型はこれまでどおりです。

- `matchPath`をServer Componentから呼べるようにしました。`matchPath`は純粋な関数ですが、`'use client'`のモジュールにあったので、RSCの環境ではクライアントの参照になり、Server Componentから呼ぶと例外になっていました。フレームワークのレイアウトは`pathname`を受け取るので、サーバーでリンクに印を付けられます。今のページへのリンクは`matchPath('/products', pathname)`で`aria-current="page"`に、今のページを含む区画へのリンクは`matchPath('/products/*', pathname, { inclusive: true })`で`aria-current="true"`にします。ナビゲーション全体をClient Componentにして`useMatch`を使う必要はありません。`useMatch`はこれまでどおりClient Componentで使います。

  今のページを`pathname === href(…)`で比べていた場合は、`matchPath`に書き換えます。`pathname`はルート表の書き方で、`href`はViteの`base`を付けたURLなので、`base`の下では一致しません。

- `definePageState`の`href`の第1引数を、ルーターが作ったURLにしました。`@k8ordo/router`（`@k8ordo/framework`）の`href()`が返したURL、Next.jsの`Route`、今のページを指す`''`のどれかを渡します。`href`はそのURLのクエリのうち、この定義の`url`のパラメーターだけを既定値を省いた形で書き直し、ほかのパラメーターは綴りを変えずに残します。`hash`を持つ定義はフラグメントを`values.hash`の値にし（既定値なら外します）、持たない定義は渡したURLのフラグメントを残します。`base`は足しません。

  これまでは、表のパスを受け取ってViteの`base`を足す`href(path)`と、`?`の無いクエリだけを返す`search()`の2通りがありました。`[locale]`のアプリでは、ロケールやidを手で綴るか、`search()`の結果を自分でつなぐことになり、`hash`を持つ定義にはフラグメントを組む手段がありませんでした。ルーターの`href()`が返したURLを渡すと`base`が2重に付くので、渡すなと案内するしかありませんでした。いまは`listState.href(href('/:locale/products'), { page: 2 })`、`productState.href(href('/:locale/products/:id', { id }), { hash: 'reviews' })`の1通りです。パターンの型検査はルーターの`href()`が受け持つので、`Register`、`RegisteredPath`、`search()`をなくしました。`@k8ordo/framework`が生成する`.k8ordo/register.gen.ts`も、`@k8ordo/state`の`Register`を拡張しなくなりました。`@k8ordo/router`のガイドの「Typed paths for @k8ordo/state」の節は、`listState.href(href('/products'), …)`と書く「Links that carry state」に置き換えました。

  移行するには、次のように書き換えます。

  - `listState.href('/products', values)`は`listState.href(href('/products'), values)`にします。`href`は`@k8ordo/router`か`@k8ordo/framework`から読みます。Viteの`base`はルーターの`href()`が付けます。Next.jsでは`Route`のパスをそのまま渡せます。
  - `listState.search(values)`は`listState.href('', values)`にします。返り値は`?`付きの`'?page=2'`（既定値だけなら`''`）です。
  - `` `${deckState.href(path, values)}#${fragment}` ``のようにフラグメントを手でつないでいた箇所は、`hash`の値を`values`に入れて`deckState.href(href(…), { …values, hash })`にします。
  - `declare module '@k8ordo/state' { interface Register { … } }`と`RegisteredPath`の利用は消します。

## 3.0.0

### Patch Changes

- URLからfragmentを外す移動（`/docs#api`から`/docs`）を、WebKitでも横取りするようにしました。WebKitはこの移動の`navigate`イベントにも`hashChange`を立てますが、行き先を同じ文書とは知らせず、横取りしなければ文書を読み込み直します。routerは`hashChange`だけを見てブラウザに任せていたので、Safariではfragmentの付いたページからそのページ自身へのリンクをたどると、文書が読み込み直されていました。今は、文書の中のfragmentへの移動だけをブラウザに任せます。`<Router>`と`useInterceptedNavigation`、それを使う`@k8ordo/framework`のランタイムに効きます。

- ページが画面に出たときから、そのページでたどるリンクを横取りするようにしました。これまでは`navigate`イベントを聞き始めるのが`useEffect`の中で、Reactはページを画面に出してから一度ブラウザに処理を返し、そのあとで`useEffect`を走らせます。そのあいだにたどったリンクは横取りされず、文書の読み込みになっていました。今はページを画面に出すcommitの中で聞き始めます。`<Router>`と`useInterceptedNavigation`、それを使う`@k8ordo/framework`のランタイムに効きます。ハイドレーションの前にたどったリンクは、これまでどおりブラウザが文書を読み込みます。

## 2.3.1

### Patch Changes

- `@k8ordo/*`のパッケージを、すべて同じバージョンで出すようにしました。これまで`@k8ordo/ui`だけは別にバージョンを上げていたので、ほかのパッケージは2.0.0から2.3.1へ飛びます。このリリースに中身の変更はありません。

## 2.0.0

### Major Changes

- ルート表の`match(pathname, accept)`から`accept`をなくし、合うパターンをすべて表の順に返す`matchAll(pathname)`を足しました。

  `accept`は、合った結果を呼び出し側が断ると次のパターンへ進む口でした。断るかどうかは`accept`の中で決めなければならず、`await`できません。合うものをすべて受け取ってから自分で選ぶには、`accept`で`false`を返し続けて集める必要がありました。

  ```ts
  for (const fit of routes.matchAll(pathname)) {
    if (await answers(fit)) return fit;
  }
  ```

  - `matchAll`は反復子で、照合するのは反復が進んだところまでです。
  - `match(pathname)`は`matchAll(pathname)`の最初の結果です。`accept`を渡していたなら、`matchAll`を回して断る結果を飛ばします。
  - `@k8ordo/framework`は`matchAll`を使うようになりました。frameworkの上での動きは変わりません。

### Minor Changes

- ツリーごとに当てたpathnameを持つcontextの`TreePathname`をexportしました。`<Router>`を使わずに木を当てるランタイム（`@k8ordo/framework`のもの）が、同じcontextを自分で用意せずにimportできます。アプリが使うものではありません。

### Patch Changes

- 次のページの読み込み中に、画面に残っているページのentryへ戻ったときは、`refresh(url)`がそのURLに`true`を返すホストでも、ページの切り替えを取り消すようにしました。

  これまでは、searchを読むページ（`refresh(url)`が`true`を返すURL）へ戻ると、画面に出ているページを同じURLでもう一度読み込んでいました。ほかのページと同じく、何も読み込まず、訪問者がスクロールした位置もそのままにします。

  - 読み込みが終わり、次のページを描いている途中で戻ったときは、これまでどおり戻った先のページを読み込みます。
  - `@k8ordo/framework`の`refresh`は、画面のページのURLには`true`を返さないので、frameworkの上での動きは変わりません。

## 1.4.4

### Patch Changes

- WebKitで、別のサイトから戻ったページから移り、そのページへ戻ると、URLだけが変わって前のページが画面に残っていたのを直しました。移った先のページの読み込みが終わる前に戻ったときは、読み込みが終わると、移った先のページが戻ったURLのまま出ていました。WebKitはこの戻るで`navigate`を出しません。`popstate`のURLが直前の`navigate`の行き先でなければ、文書を読み直してURLのページを出します。

  - 同じページの中で検索だけが変わる戻るは、`refresh`がそのページを読み込み直すと答えたときと、ページの読み込みの途中のときだけ文書を読み直します。`popstate`で検索を読み直すページは、そのまま描き替わります。
  - 別のサイトから戻ったページが読み込みを終える前にもう一度戻ると、URLだけが変わり、再読み込みするまでページの中のリンクで移れなくなっていたのも直しました。ルーターが動き出したときに`navigation.currentEntry`が`null`なら、文書を読み直します。
  - 別のサイトを挟んだ戻るで文書を読み直している途中にリンクを押すと、読み直しが止まり、URLだけが変わったまま移れなくなっていたのも直しました。読み直しを始めたあとの遷移はルーターが受け取らず、文書の読み込みとして開きます。

## 1.4.3

## 1.4.2

### Patch Changes

- WebKitで、別のサイトから戻るとbfcacheから戻ったページが先頭に着いていたのを直しました。1.3.0で入った後退です。WebKitはbfcacheから戻すときに、位置を戻す前の、今の履歴エントリへの戻るを出します。これをページの切り替えの取り消しとして扱い、その時点の先頭を覚えて、ブラウザが戻した位置を置き直していました。切り替えの読み込み中でなければ、位置に触りません。

- 一覧と記事を行き来したり目次で移ったりして、離れた履歴エントリが100件を超えると、まだ戻れるページの位置を忘れて先頭に着いていたのを直しました。1.4.1で入った後退です。上限を超えたら、切り捨てられて戻れなくなった履歴エントリの位置から先に捨てます。

- WebKitで、別のサイトを挟んで読み直したページから戻ると、URLだけが変わって前のページが画面に残り、そのあとページの中のリンクで移れなくなっていたのを直しました。WebKitはこの戻るで`navigate`を出さず、`navigation.currentEntry`を`null`にします。そのときは文書を読み直して、URLのページを出します。

- WebKitで、同じサイトの別のオリジンを挟んで戻ったあと、それより前の履歴エントリへ戻ると、`usePathname`と`definePageState`のURLの値が古いまま残っていたのを直しました。検索欄が空のまま一覧も絞られず、ナビゲーションの現在地も前のページのままになっていました。WebKitはこの戻るで`currententrychange`を出さないので、`popstate`でも読み直します。

- WebKitで、同じサイトの別のオリジンを挟んで戻ったあとに進むと、離れたときの位置でなく、戻った先のページの位置に着いていたのを直しました。WebKitはキーの無い戻るのあとも`navigation.currentEntry`を動かさず、次に移るときにルーターが画面のページの位置を古い履歴エントリのものとして書いていました。このあいだは位置を書きません。

## 1.4.1

### Patch Changes

- 別のサイトを挟んで戻ると、それより前のページに、離れたときの位置でなく先頭に着くことがあったのを直しました。1.4.0で入った後退です。

  - 当たっていたのは、タブで別のサイトへ出て、そこからアプリに入り直し、入り直したページから移ったあとです。別のサイトより前の履歴エントリの位置を消していたので、戻るを重ねてbfcacheから戻らずに読み直したページから、それより前のページへ戻ると先頭に着いていました。
  - タブの`sessionStorage`の`@k8ordo/router:left-at`には、最近離れた100件の履歴エントリの位置を残します。これまでは、今のページから続く同じオリジンの履歴エントリの分だけを残していました。

- WebKitで、別のサイトから戻って読み直したページから、それより前のページへ戻ると、離れたときの位置でなく先頭に着いていたのを直しました。1.4.0で入った後退です。WebKitはこの戻るで行き先の履歴エントリのキーを渡さず、ルーターは覚えた位置を引けないので、このときだけ位置をブラウザに戻させます。

## 1.4.0

### Minor Changes

- 戻る・進むで、スクロール位置をブラウザに戻させるのをやめ、その履歴エントリを離れたときの位置にルーターが戻すようにしました。Chromiumでは、移った先のページが描画の中でレイアウトを走らせると（自分の大きさを測る部品、サイズのコンテナの中での`getComputedStyle`など）、前のページの位置が移った先で下げられる量に切り詰められ、その値に戻っていました。前のページの位置が移った先で下げられる量を超えていると、ページの下端に着いていました。ページを替える戻る・進むも、同じページの中の戻る・進むも、`refresh`で読み込み直すものも直ります。

  - 位置を戻す時機は変わりません。移った先のエントリの描画が画面に出てから戻します。ルートに`scroll-behavior: smooth`があっても、アニメーションせずに一度に置きます。
  - 読み込みの間に訪問者が前のページをスクロールしても、離れたときの位置に戻します。これまではブラウザが戻さず、Chromiumではページの先頭、WebKitではスクロールした位置に着いていました。
  - 読み込みの途中で取り消したページのように、一度も画面に出なかった履歴エントリへ進んだときは、新しいページと同じく、フラグメントの要素か先頭へスクロールします。
  - 再読み込みのあとも、それより前の履歴エントリへの戻る・進むは同じ文書のまま行われるので、離れたときの位置をタブの`sessionStorage`に`@k8ordo/router:left-at`のキーで書いておきます。書けないときは、その文書のあいだだけ覚えます。
  - 戻すのは文書のスクロール位置だけです。ページの中でスクロールする要素の位置と、ピンチズームの倍率は戻しません。

## 1.3.0

### Minor Changes

- 同じページの中の戻る・進む（クエリや履歴エントリの状態だけが違う履歴エントリへの移動）で、ブラウザが保存していたスクロール位置に戻すようにしました。これまでは状態の変更として扱い、スクロール位置を動かさないことを保証していましたが、その保証を変えます。位置は、移った先のエントリの描画が画面に出てから戻します。ページが`useDeferredValue`で遅らせて描く分も待つので、絞り込んだ一覧のように高さが変わるページでも、そのエントリを離れたときの位置に戻ります。このナビゲーションの`finished`は、その描画を待ってから解決します。

  - `useInterceptedNavigation`の`refresh`が`true`を返して読み込み直すナビゲーションも、戻る・進むでは、読み込み直したページが画面に出てから位置を戻します。`@k8ordo/framework`のserverモードで`search`をexportしたページがこれに当たります。
  - 別のページの読み込み中に、画面に残るページの履歴エントリへ戻ったときは、ページの切り替えの取り消しとして扱い、位置を動かしません。
  - クエリを書き換えるpushとreplace（`@k8ordo/state`の`update()`など）は変わりません。位置もフォーカスも動かさず、`finished`はすぐに解決します。
  - 同じページの中の戻る・進むも、ページがそのエントリを描く前に別のナビゲーションに追い越されると、`finished`がrejectし、位置は戻りません。

### Patch Changes

- `<Router>`が、画面に出した木ごとに、その木を当てたpathnameを`@k8ordo/state`に知らせるようにしました。URLを先に確定させる遷移のあいだ、画面に残るページのページの状態が、次のページのURLの値で描かれなくなります。公開のAPIは変わりません。

## 1.2.1

## 1.2.0

## 1.1.0

## 1.0.0

### Major Changes

- 1.0.0 として安定版にする。以後は semver に従い、公開 API を壊す変更は major でだけ出す。`@k8ordo/*` のうち form・state・router・i18n・color-scheme・framework の 6 つはそろって 1.0.0 になり、以後も同じ版で出す。どれか 1 つが版を上げれば、変更のないものも同じ版で出る（`@k8ordo/ui` は別の版で続く）。互いの peer は `^1.0.0` で結ぶ。

  0.1.0 から上げるときに手を入れるもの（詳しくは下の各項目）:

  - peer の `react` / `@types/react` を `>=19.3.0` にした。
  - `RouteOf` を削除した。表と照合するパスの型は `NavigablePath<typeof routes, Path>` を使う。
  - `href` の戻り値の型を、表のパスの形（`PathFor<P>`）から `string` にした。Vite の `base` を前に付けたリンク先の URL を返す。
  - `useInterceptedNavigation` の `apply` は transition の外で呼ばれる。ホストは `apply` で設定した値を `useDeferredValue` を通して描く。

  この版で足した主なもの: `bindParams`、`PageProps` / `LayoutProps`、`notFound()`、`route.ts` と `loading.tsx` のための型と `usePendingPathname()`、`<ViewTransition>` で使う transition type、Vite の `base` の付け外し（`withBase` / `withoutBase`）。

### Minor Changes

- `@k8ordo/state` の `href` が、ルート表に `/:locale` のような先頭の param があると、どんなパスでも受け付けていたのを直す。

  - `@k8ordo/router` の `RouteOf<typeof routes>`（表のリンク可能な pathname の union）を削除し、`NavigablePath<typeof routes, Path>` を追加。渡したパスを表のリンク可能なパターンと区間ごとに照合し、合えば `Path`、合わなければ `never` を返す。`:param` は空でない 1 区間（テンプレートリテラルの `${string}` を含む）を受ける。union では `/:locale` が `/${string}` になり、それがすべてのパスを吸収していた。
  - `@k8ordo/state` の `href` は渡されたパスを推論し、`Register` の `routes` の表とこの型で照合する。`'/ja/nowhere'` は `/:locale` の表でも型エラーになる。`RegisteredPath` は `RegisteredPath<Path>`（受け付けるなら `Path`、拒むなら表のリンクできるパターンの和集合）になった。型エラーには `never` でなく、そのパターンが並ぶ。

- - `bindParams(source)` を追加。`href` / `navigateTo` の一部の param を、呼ぶたびに関数から供給する版を作る。`bindParams(() => ({ locale: locales.getLocale() }))` と 1 回結べば、`href('/:locale/products/:id', { id })` は locale を綴らずに書け、`{ locale: 'en' }` を渡せば上書きもできる。パターンは `/:locale/…` のままなので表の型がそのまま効き、router は「locale」という概念を持たない（param 名と関数を知るだけ）。
  - `PageProps<'/products/:id'>` / `LayoutProps<'/products'>` を追加。フレームワークの route ファイルが受け取る props の型で、ページの `params` は生成された `Register` の schema 型から引き、レイアウトの `params` は URL が運んだ文字列のまま（`LayoutProps` の `P` は表にページがあるパターンに限る）。`@k8ordo/framework` の server モードでは生成器が `Register` に `request` を書くので同じ型が `request` を持ち、static モードで `request` を読むページは型で落ちる。router 自身はフレームワークに依存しない。
  - `useMatch` / `matchPath` に `{ inclusive: true }` を追加。`/x/*` にその index `/x` も含めて訊ける。

- 非同期アクションの中で `finished` を待っても止まらないようにしました。

  - 新しい木を `startTransition` ではなく `useDeferredValue` の優先度で描くようにしました。React は非同期アクションが保留中の間、すべての transition をそのアクションの lane にまとめて終わりまで止めるので、`startTransition(async () => { await navigateTo('/about').finished })` では URL だけが変わり、ページも `finished` も止まったままでした。無関係なアクションの保留中に始まったページ遷移や、`@k8ordo/state` の url の `update()` を別ページの読み込み中にアクション内で待つ場合も、同じ理由で止まっていました。
  - `finished` の意味（新しい木が画面に出た）、前のページを保つ挙動、`<ViewTransition>` と transition types は変わりません。
  - `useInterceptedNavigation` の `apply` は transition の外で呼ばれるようになりました。ホストは `apply` で設定した値を `useDeferredValue` を通して描画してください（GUIDE の「Under the framework」）。

- `@k8ordo/router` に `notFound()` と `isNotFound()` を足した。`@k8ordo/framework` のページが自分の pathname は実はページではない（id が名指す商品が無い）と言うと、いちばん近い `not-found.tsx` がその上のレイアウトの内側で 404 として答える。`redirect()` と同じくブランド付きで投げる。

- `@k8ordo/router` に型 `RouteContext<P>` を足した。`@k8ordo/framework` のルートファイル `route.ts` で、メソッドごとに export する関数（`GET` / `POST` など）が受け取る `{ request, params }` の型。

- `PageProps` に `search` を足した。`@k8ordo/state` の url スキーマを `export const search = listState.url` と export したページ（`@k8ordo/framework` の server モード）だけが持ち、型は生成される `Register` の `search` から引く。ほかのページの `PageProps` は search を持たない。`useInterceptedNavigation` には、pathname が変わらない遷移でも読み込むべきかをホストが答える `refresh(url)` を足した。

- Vite の `base` の下（`base: '/docs/'` など、オリジンのサブパス）にアプリを置いても動くようにした。ルート表はアプリの根から書いたままで、URL との境目で base を付け外しする。

  - `@k8ordo/router`: `href` / `navigateTo` / `bindParams` がリンクの前に `import.meta.env.BASE_URL` を付ける。`href` の戻り値はリンク先の URL なので、型を表のパスの形（`PathFor<P>`）から `string` に変えた。`usePathname` と `<Router>` の照合は base を外した pathname で行い、base の外の URL は `<Router>` が引き受けない。付け外しの手順として `withBase(pathname, base?)` / `withoutBase(pathname, base?)`（base の外は `null`）を公開する。
  - `@k8ordo/state`: `href(path, values)` の返すリンクの前に base を付ける。パスは表と同じく根から書く。Vite の外（Next.js など）では何も付けない。

- ページ遷移を React 19.3 の `<ViewTransition>` で animate できるようにしました（peer は `react` / `@types/react` とも `>=19.3.0`）。

  - ページの切り替えを描く commit に `addTransitionType` で型を付けます: `navigation` と、プラットフォームが報告した種類 `navigation-push` / `navigation-replace` / `navigation-traverse`。ページの穴を `<ViewTransition default="none" update={{ navigation: 'auto', default: 'none' }}>` で包むと、ページの差し替えだけがクロスフェードし、`Button` の action など他の transition では動きません。GUIDE に「Animating page changes」を足しました。
  - intercept の handler を passive effect ではなく layout effect で resolve するようにしました。`finished` の意味（新しい木が commit された）は変わらず、描画前になります。スクロール位置も描画前に置くので、新しいページが 1 フレーム古い位置で見えることが無くなります。`<ViewTransition>` があると React は保留中の遷移が finish するまで新しいスナップショットを待ち、passive effect はアニメーション後にしか走らないので、passive のままでは互いに待ち合っていました。

- `BrowserPathname` を足した。この下では、サーバーの描画は pathname を持たないものとして扱い、`usePathname`（と、それを読む `useMatch`）は `use(browser())` でブラウザに任せる。いちばん近い `<Suspense>` がブラウザで描かれる。`@k8ordo/framework` が `fallback.tsx` を包むのに使い、アプリが自分で書くものではない。`browser()` を使うので、`react-dom` を peer に足した。

- 表の枝が `loading`（`@k8ordo/framework` のルートファイル `loading.tsx`）を取れるようにした。置いた階層で、その下を Suspense で包み、サスペンドしている間に出す（その階層の `error.tsx` の境界の内側）。進行中のページの切り替えの行き先を返す `usePendingPathname()`（無ければ `null`）も足した。すでに出ている Suspense の下の切り替えは今までどおり前のページを残すので、その待ちはこれで見せる。

### Patch Changes

- 同梱ドキュメントを実装に追従させました。

  - `llms.txt` に公開型（`Routes` / `ErrorProps` / `NavigateToOptions` / `BoundLinks` / `MatchOptions` / `RegisteredPattern` など）を足し、`matchPath` の `options`、`bindParams` の `navigateTo` の引数、`bigint` を受ける param 値を書きました。
  - `LayoutProps` の制約、`error` を持つ枝が lazy なページの上に `<Suspense fallback={null}>` を挟むこと、`canIntercept` が false のナビゲーションも奪わないことを書き足しました。

- ページを遷移するたびに、表の `error` 境界より下がすべてマウントし直されていたのを直しました。

  - `RouteErrorBoundary` は、失敗したページを離れたときに失敗を消すため、境界に `NavigationGeneration` を key として付けていました。この番号はページが替わるたびに変わるので、失敗していないときも境界の下のレイアウトと DOM が毎回作り直されていました。ルートに `error.tsx` を置いたアプリではヘッダーやフッターまで作り直され、クライアント遷移がページの再読み込みのように見えていました（docs サイトがそうでした）。
  - key をやめ、`NavigationGeneration` が変わったときに失敗の状態だけを消すようにしました。失敗したページを離れると失敗が消えること、search だけの更新では失敗が残ることは変わりません。

- 型エラーと実行時のエラー文で、代わりに何を書けばよいかが分かるようにした。

  - 表に無いパターンを `href` / `navigateTo` / `PageProps` などに渡したときの型エラーが、型の名前でなく、表のパターンの和集合を並べるようになった（`parameter of type '"/" | "/members" | "/posts/:id"'`）。`RegisteredPattern` と `RegisteredNavigablePattern` が表す型は変わらない。
  - `useRoute` / `useParams` を `<Router>` の外で呼んだときのエラー文に、`@k8ordo/framework` のページは `params` を props で受け取り、その下では `useMatch` で読めることを足した。

- paramを持たないパターンの`ParamsOf`と`ParsedParams`、`PageProps`の`request`と`search`が無いときに足す型を、`{}`に解決される`Record<never, never>`から`object`にしました。`{}`は数値や文字列も受け取ってしまいます。

- GUIDE の「Testing」を直す。パッケージ自身のテストは Chromium だけでなく Firefox と WebKit でも回っている。Vitest の browser mode はテストを iframe の中で動かし、Firefox と WebKit はそこで戻る・進むのスクロール位置を正しく戻さない（Firefox は戻る遷移の handler も 2 回走らせる）ので、戻る・進むはトップレベルのページで確かめる、と書き足す。

- 任意の peer の `typescript` の下限を `>=7.0.2` から `>=7.0.0` にする。TypeScript 7 の正式版は 7.0.2 が最初なので、受け付ける版は変わらない。ドキュメントで「TypeScript 7以上」と書けるようにするため。

## 0.1.0

### Minor Changes

- route ファイルに `error.tsx` と `redirect.ts` が加わる。error.tsx は下の
  部分木が throw したとき layout の内側でそれを描く（router の表では branch の
  `error`）。redirect.ts は表より先に答え、server では 307/308、static では
  meta refresh のページとして書き出される。server は Server Action から
  `redirect()` で終われる（JS なしは 303、あれば遷移の指示）。server では
  page と layout が読み取り専用の `request`（headers と cookies）を受け取り、
  生成される型も server のときだけその項目を持つ。static はビルド時に throw した
  ページを書き出さず、ページ名を挙げて止まる。

- page.tsx / layout.tsx が `export const paramsSchema` でパラメータのスキーマを
  宣言できる。生成器がそれを拾い、ページの描画前に stack 沿いに実行して
  params を型付きの値にする。スキーマが拒んだ値はそのパターンが答えなかった
  ものとして次のパターン（最終的に not-found）へ進み、404 になる。
  static では paths に渡した値が拒まれるとビルドが落ちる。router の Register が
  `params` を持ち、`href` はページが受け取る型で値を受け取って綴る。

- ページ遷移後のスクロール位置をルーターが持つ。新しい木が画面に出た時点で
  先頭（URL が fragment を名指すならその要素）へ移動し、戻る/進むはブラウザの
  復元に任せる。あわせて、表を持たなくても「どの区間にいるか」を答える
  `useMatch(pattern)` / `matchPath(pattern, pathname)` と、末尾スラッシュの
  扱いを共有するための `normalizePathname` を公開する。
