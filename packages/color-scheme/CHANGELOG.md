# @k8ordo/color-scheme

## 5.0.0

### Major Changes

- 配色の設定を、`defineColorScheme`の定義1つから導く形にしました。zodはpeerから外れます。

  ```ts
  // src/color-scheme.ts
  import { defineColorScheme } from '@k8ordo/color-scheme';

  export const colorScheme = defineColorScheme({
    defaultPreference: 'system',
    themeColor: { light: '#ffffff', dark: '#0b1020' },
  });
  ```

  ```tsx
  <ColorSchemeScript scheme={colorScheme} />
  <ColorSchemeProvider scheme={colorScheme}>{children}</ColorSchemeProvider>
  await colorSchemeScriptHash(colorScheme);
  ```

  これまでは`defaultPreference`を`ColorSchemeScript`と`ColorSchemeProvider`の両方に、`themeColor`を`ColorSchemeScript`と`colorSchemeScriptHash`の両方に渡していました。食い違うと、描く前のスクリプトと描いた後のProviderが違う配色を選びます。定義は関数を持たないデータなので、Server Componentのroot layoutからClient ComponentのScriptとProviderへpropsで渡せます。

  移行:

  - `defaultPreference`と`themeColor`を`defineColorScheme`に移し、`ColorSchemeScript`、`ColorSchemeProvider`、`colorSchemeScriptHash`には、その定義を`scheme`として渡します。
  - 型の`ColorSchemeScriptOptions`は`ColorSchemeDefinition`になりました。
  - Storybookのように既定の配色をストーリーごとに変えるときは、その場で`defineColorScheme({ defaultPreference: theme })`を作って`ColorSchemeProvider`に渡します。

- `ColorSchemeProvider`の外で`useColorScheme`を呼んだときのエラー文を、`useColorScheme: no <ColorSchemeProvider> above it — put one in the root layout, inside <body>`にしました。開発者に向けたエラー文を、拒んだAPIの名前で始める形にそろえています。エラー文を文字列で照らし合わせているテストは、新しい文に合わせてください。

- `useColorScheme()`が`[{ scheme, preference }, update]`を返すようにしました。配色を切り替える部品は、このフック1つで画面の配色と訪問者の選択を読み、選択を変えます。

  ```tsx
  const [{ scheme, preference }, update] = useColorScheme();
  update({ preference: scheme === 'dark' ? 'light' : 'dark' });
  update({ preference: undefined }); // 何も選んでいない状態（system）に戻す
  ```

  - `scheme`は画面の配色（`'light'`か`'dark'`）、`preference`は訪問者が選んだ値（`'light'`か`'dark'`、何も選んでいないときは`undefined`）です。
  - `update`は、選択を保存する`@k8ordo/state`のローカル状態の`update`そのものです。今の値からパッチを作る関数も受け取り、`{ committed, finished }`を返します。
  - `colorSchemeState`は公開から外しました。読み書きは`useColorScheme()`だけで行います。
  - localStorageのキー（`k8ordo-state:color-scheme`）と保存する値の形は変わらないので、訪問者の選択はそのまま残ります。

  移行:

  - `const { scheme, preference, setPreference } = useColorScheme()`は、`const [{ scheme, preference }, update] = useColorScheme()`にします。
  - `setPreference('dark')`は`update({ preference: 'dark' })`、`setPreference('system')`は`update({ preference: undefined })`です。
  - 何も選んでいないときの`preference`は、`'system'`ではなく`undefined`になりました。以前の値は`preference ?? 'system'`です。
  - `colorSchemeState.storageKey`で保存した値を消していたテストやStorybookは、`@k8ordo/color-scheme/testing`の`resetColorScheme()`を呼びます。
  - 型の`UseColorScheme`は、`ColorSchemeValues`（`{ scheme, preference }`）と`ColorSchemeUpdate`になりました。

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

### Minor Changes

- テスト用の入口`@k8ordo/color-scheme/testing`を足しました。`resetColorScheme()`は、テストの間で文書を初めて訪れたときの状態に戻します。保存した選択と`<html>`の`dark`クラス、インラインスクリプトが書いたtheme-colorの`<meta>`を消し、好みのストアがある`@k8ordo/state`のレジストリを空にします（ほかのstateのストアも消えます）。これまでテストで書いていた`localStorage.clear()`、クラスの取り外し、`resetState()`の3つは、これ1つで済みます。

### Patch Changes

- `@k8ordo/color-scheme`を使うアプリでは、フレームワークが`src/color-scheme.ts`を見つけて、配色のスクリプトとプロバイダを置くようになりました。`src/i18n.ts`と同じ見つけ方です。ルートレイアウトには`ColorSchemeScript`も`ColorSchemeProvider`も書きません。

  ```ts
  // src/color-scheme.ts
  import { defineColorScheme } from '@k8ordo/color-scheme';

  export const colorScheme = defineColorScheme();
  ```

  - `ColorSchemeScript`は`<head>`の先頭に入ります。`<meta charSet>`とstaticモードのポリシーの`<meta>`の後ろで、スタイルシートとレイアウト自身のインラインスクリプトより前です。serverモードでは応答のnonceを付け、staticモードではハッシュをポリシーに足します。アプリが`nonce()`や`colorSchemeScriptHash()`を書く必要はありません。ルートレイアウトが`<head>`を書かないときは、フレームワークが`<html>`の直後に開きます。
  - `ColorSchemeProvider`はページ全体を包むので、どのページでも`useColorScheme()`が使えます。
  - スクリプトは`<html>`のクラスを変えるので、ルートレイアウトが返す`<html>`は`suppressHydrationWarning`付きでハイドレーションされます。ルートレイアウトがClient Componentのときだけ、自分で付けます。
  - `@k8ordo/color-scheme`を任意のpeerとして宣言しました。依存していないアプリには何も置きません。
  - `src/color-scheme.ts`が`colorScheme`を名前でexportしていないと何も置かず、ビルドと`vite dev`が警告します。

  `@k8ordo/color-scheme`は、ドキュメントにフレームワークの下での置き方を書き足しました。動作は変わりません。

  移行: 配色の定義を`src/color-scheme.ts`に置き、`colorScheme`としてexportします。ルートレイアウトから`ColorSchemeScript`と`ColorSchemeProvider`、`<html>`の`suppressHydrationWarning`を消します。staticモードの`csp`に足していた`colorSchemeScriptHash(colorScheme)`も消します。

- Updated dependencies:
  - @k8ordo/field@5.0.0
  - @k8ordo/state@5.0.0

## 4.0.0

### Patch Changes

- ガイドの「Contrast」の説明を、`@k8ordo/ui`の今のスタイルシートに合わせました。これまでは、ハイコントラストの値が`:root`と`.dark`の両方に宣言されていると書いていました。いまは`@media (prefers-contrast: more)`の中の`:root`に`light-dark()`の組で1回だけ宣言され、クラスから決まる`color-scheme`がどちらの値にするかを選びます。自分のスタイルシートで対応するときも、同じ書き方をすればよいことを書き添えました。

- `@k8ordo/framework`のガイドに「Preferences」の節を足し、訪問者の設定をどこに置くかを3つの規則にまとめました。見た目だけを変える設定は`defineLocalState`に置き、`inlineRead()`のインラインスクリプトで描く前に当てます。サーバーが値で応答を変える設定は、serverモードで`defineCookieState`に置き、`parseCookies`で読み、`cookie(patch, current)`か`update()`で書きます。言語の選択は素のCookieに置き、`negotiateRequest`の`chosen`に渡します。`@k8ordo/state`の例で密度をCookieに置いているのは、JavaScriptの無いフォームで変え、それを受けるServer ActionがCookieにしか書けないからだと、2つ目の規則に書きました。

  これまでは、`@k8ordo/color-scheme`のガイドが表示の設定をlocalStorageに置くよう勧め、`@k8ordo/state`のガイドとexampleは密度をCookieに置いていて、どちらを選ぶかの基準がありませんでした。`@k8ordo/state`、`@k8ordo/color-scheme`、`@k8ordo/i18n`のガイドからは、この節へ1文で案内します。docsサイトでは、frameworkの`request`のページに同じ節を足し、stateのCookieとcolor-schemeの保存先のページから案内します。

  `request`を読む例（`references/guards.md`）は、素の`theme`のCookieから`data-theme`を、`Accept-Language`から`<html lang>`を書いていて、この規則と`getLocale()`で`lang`を書く決まりの両方に反していました。Cookieの状態を`parseCookies(request.cookies)`で読んで`initialCookie`に渡し、ヘッダーは`Sec-GPC`を読む例に書き換えました。

- `resetStateRegistry`を、本体の`@k8ordo/state`からテスト用の入り口`@k8ordo/state/testing`に移しました。テストでしか使わない関数が、アプリがimportする本体から出ていて、同じテスト用の`mountPageUrl`とは別の入り口に分かれていました。`mountPageUrl`の後始末も`resetStateRegistry`を呼ぶので、2つを同じ入り口にそろえました。

  移行するには、`import { resetStateRegistry } from '@k8ordo/state'`を`import { resetStateRegistry } from '@k8ordo/state/testing'`に書き換えます。Storybookの`preview`で呼んでいる場合も同じです。

  `@k8ordo/color-scheme`のガイドの「Testing」も、`resetStateRegistry()`を`@k8ordo/state/testing`から読む書き方にしました。

- Updated dependencies:
  - @k8ordo/state@4.0.0

## 3.0.0

### Patch Changes

- `ColorSchemeScript`をClient Componentにして、スクリプトの中身がページのペイロードに載らないようにしました。これまではServer Componentとして描いた`<script>`の中身が、各ページの`.rsc`と、HTMLに埋め込むペイロードにも入っていました。遷移で届いた`<script>`は実行されないので、使われないバイトでした。今はペイロードに`themeColor`などのpropsだけが載り、サーバーの描画とハイドレーションが同じ中身を作ります。props、HTMLに書くスクリプト、`colorSchemeScriptHash()`が返すハッシュは変わりません。

- Updated dependencies:
  - @k8ordo/state@3.0.0

## 2.3.1

### Patch Changes

- `@k8ordo/*`のパッケージを、すべて同じバージョンで出すようにしました。これまで`@k8ordo/ui`だけは別にバージョンを上げていたので、ほかのパッケージは2.0.0から2.3.1へ飛びます。このリリースに中身の変更はありません。

## 2.0.0

### Major Changes

- 最初の描画の前に`<html>`へ`dark`クラスを付けるインラインスクリプトを`ColorSchemeProvider`から外し、`<head>`に置く`ColorSchemeScript`にしました。`<body>`の先頭にあったスクリプトは`<head>`のスタイルシートが届くまで動かず、その間にブラウザが背景だけのライトの画面を描くことがありました。k8o.meをChromiumで計ると、ダークで終わる読み込み32回のうち12回で、最初の画面がライトでした。

  ```tsx
  <html suppressHydrationWarning>
    <head>
      <ColorSchemeScript />
    </head>
    <body>
      <ColorSchemeProvider>{children}</ColorSchemeProvider>
    </body>
  </html>
  ```

  - ルートレイアウトの`<head>`に`<ColorSchemeScript />`を置きます。`@k8ordo/framework`は、`<head>`に書いたインラインスクリプトをどのスタイルシートよりも前に移します。
  - `ColorSchemeProvider`の`nonce`はなくなりました。nonceは`<ColorSchemeScript nonce={nonce()} />`に渡します。
  - `defaultPreference`を渡しているときは、`ColorSchemeScript`と`ColorSchemeProvider`に同じ値を渡します。`colorSchemeScriptHash()`に渡す値も同じです。

- `ColorSchemeScript`に`themeColor`でライトとダークの色を渡すと、手で選んだ配色を`<meta name="theme-color">`にも反映するようにしました。`media`で`prefers-color-scheme`を指定した`theme-color`はOSの設定に従います。そのため、OSがライトで訪問者がダークを選んでいると、アドレスバーなどのブラウザのUIはライトの色のままでした。

  ```tsx
  <ColorSchemeScript themeColor={{ light: '#ffffff', dark: '#18181b' }} />
  ```

  - スクリプトは`<html>`にクラスを付けるのと同時に、配色ごとの`theme-color`の`meta`を書きます。Reactは`<meta>`をスタイルシートの後ろに書き、スクリプトはその前で動くので、`meta`はスクリプトが作ります。
  - 配色を選んでいるか、既定値が`'light'`か`'dark'`なら、その配色の色になります。既定値が`'system'`で何も選んでいない間は、配色ごとの`meta`がOSの設定に従います。
  - `ColorSchemeProvider`は、ハイドレーションのあとも選択に合わせて`meta`を書き換えます。`setPreference('system')`でOSの設定に従う形に戻ります。
  - ページで`theme-color`の`meta`を書いているなら、消します。スクリプトが書いた`meta`より後ろになり、使われません。
  - `colorSchemeScriptHash()`は、`ColorSchemeScript`に渡す値（`nonce`を除く）をオブジェクトで受け取ります。`colorSchemeScriptHash('dark')`は`colorSchemeScriptHash({ defaultPreference: 'dark' })`に書き換えます。`themeColor`を渡しているなら、同じ値を渡します。

### Patch Changes

- Updated dependencies:
  - @k8ordo/state@2.0.0

## 1.4.4

## 1.4.3

## 1.4.2

### Patch Changes

- サイトのデータの保存を止めたブラウザで、`defineLocalState`と`defineSessionState`を使うページがエラーになるのを直しました。

  - このブラウザでは、`localStorage`と`sessionStorage`を読むと`SecurityError`になります。このエラーでページの描画が止まり、`@k8ordo/color-scheme`の`ColorSchemeProvider`を置いたアプリでは、どのページもエラー画面になっていました。
  - これからは既定値で描画します。`update()`で変えた値は次に読み込むまでメモリに残り、ハンドルはそのエラーでrejectします。
  - `getItem`がエラーになったときも、描画は既定値で続きます。`storage`イベントでは表示中の値を保ちます。`update()`は何も書かずにrejectするので、読めなかったフィールドは消えません。

## 1.4.1

## 1.4.0

## 1.3.0

## 1.2.1

## 1.2.0

## 1.1.0

### Patch Changes

- peerの`zod`の下限を`^4.4.3`から`^4.6.6`に上げました。4.6.5以前の`zod`は、大きな配列を渡されると要素ごとの検証エラーをすべて積み上げ、メモリを使い果たすおそれがあります（[GHSA-mrhx-c7xc-m3w5](https://github.com/advisories/GHSA-mrhx-c7xc-m3w5)）。フォームの送信やURLのように外から来た値をスキーマで検証するので、修正の入った4.6.6を下限にしました。

## 1.0.0

### Major Changes

- 1.0.0 として安定版にする。以後は semver に従い、公開 API を壊す変更は major でだけ出す。`@k8ordo/*` のうち form・state・router・i18n・color-scheme・framework の 6 つはそろって 1.0.0 になり、以後も同じ版で出す。どれか 1 つが版を上げれば、変更のないものも同じ版で出る（`@k8ordo/ui` は別の版で続く）。互いの peer は `^1.0.0` で結ぶ。

  0.1.0 から上げるときに手を入れるもの: peer の `@k8ordo/state` を `^0.2.0` から `^1.0.0` にした。API と保存する行（localStorage の `k8ordo-state:color-scheme`）は変わらないので、訪問者が選んだ配色はそのまま読める。

  この版で足した主なもの: インラインスクリプトの `nonce` と、CSP のハッシュを返す `colorSchemeScriptHash()`。

### Minor Changes

- `<ColorSchemeProvider>` に、インラインスクリプトへ付ける `nonce` を足し、そのスクリプトのハッシュを CSP のソース（`'sha256-…'`）として Promise で返す `colorSchemeScriptHash(defaultPreference?)` を足した。Content-Security-Policy の下で、nonce（`@k8ordo/framework/server` の `nonce()`）でもハッシュ（`@k8ordo/framework` の static モードの `csp`）でも許せる。

### Patch Changes

- 同梱の GUIDE.md で、CSP がインラインスクリプトを止めたときの説明を直した。ハイドレーションまで `<html>` に `dark` クラスが付かないので、既定値が `'dark'` でもライトで描かれる（「既定値の配色で描かれる」は誤りだった）。

- ドキュメントを厚くしました。

  - docs サイトの `/color-scheme` に、スタイル（`dark` クラス、@k8ordo/ui との関係、CSS の `color-scheme` プロパティ、高コントラストは OS の設定に従うこと）、保存（@k8ordo/state のローカル状態としての行、hook を通さずに読む方法、タブ間の同期）、CSP（nonce とハッシュで許す方法、許さないと何が起きるか）のページを足しました。入門と仕組みのページからは、それぞれへ移した節を外しています。
  - 仕組みのページに残っていた「Provider は `nonce` を受け取らない」という記述と、型の例に無かった `nonce` を、今の実装に合わせました。
  - 同梱の `GUIDE.md` に、コントラストを持たないこと、スクリプトがブロックされたときに起きること、保存される行の形を書き足しました。

- 同梱ドキュメントを実装に追従させました。

  - Tailwind CSS 4 の既定の `dark:` はメディアクエリで、`<html>` の `dark` クラスを読むのは `@k8ordo/ui` の dark variant（Tailwind を直接使うなら `@custom-variant` の宣言が要る）だと直しました。
  - 既定の `'system'` のとき、サーバーはシステムの設定を知らないので `scheme` を `'light'` で描く、と書きました。
  - `setPreference('system')` は保存行を消すのではなく preference を外すこと、クライアントだけでマウントしたときはインラインスクリプトが実行されないことを書きました。
  - CSS の `color-scheme` プロパティ（フォーム部品やスクロールバー）はこのパッケージが設定せず、`@k8ordo/ui` のスタイルシートがトークンと一緒に設定する、と書きました。
  - README の peer 表に optional peer の `@types/react` を足しました。

- README の「AI Agent Documentation」節を他のパッケージに揃えました。エージェントの `CLAUDE.md` / `AGENTS.md` に貼るスニペットと、同梱ドキュメント・サイトの `llms.txt`・web 上の markdown twin の表を足し、License 節に LICENSE へのリンクを書いています。

- 任意の peer の `typescript` の下限を `>=7.0.2` から `>=7.0.0` にする。TypeScript 7 の正式版は 7.0.2 が最初なので、受け付ける版は変わらない。ドキュメントで「TypeScript 7以上」と書けるようにするため。

- Updated dependencies:
  - @k8ordo/state@1.0.0
