# @k8ordo/field

## 5.2.0

### Minor Changes

- すべての種類の宣言に、値の説明を書く`description`を足しました。`toStandardSchema`がinputとoutputの両方のJSON Schemaに書くので、AIに渡すツールの引数を説明できます。

  `field.list`では`options`に、`field.object`では新しい第2引数に書きます。`description`に書かれる制約（`An absolute URL.`など）がある種類では、宣言の説明が先、制約の文が後になります。値の読み取りやフォームの表示は変わりません。

- `@k8ordo/field`の`read`を、JSONの値を型どおりに読むものに変えました。数と整数は`number`だけ、真偽値は`true`と`false`だけを受け付け、`'2'`や`'true'`は`typeMismatch`です。値なしは`undefined`と`null`で、`''`はテキスト以外では値なしではなく、受け付けない値です。配列の中の`null`は、その添え字の`typeMismatch`です。

  文字列から読む`readText`を足しました。これまでの`read`の文字列の扱い（HTMLの浮動小数点の書き方で数を読む、`'true'`と`'false'`を真偽値にする、テキスト以外の`''`と空の`File`を値なしにする、繰り返しのパラメータの1つ目を読む）は、こちらに移りました。文字列を種類に読んだあとの検査とエラーの理由の名前は、`read`と同じです。URL、フォーム、環境変数、ルートのパラメータは`readText`で読みます。

  `@k8ordo/state`の履歴エントリ、`localStorage`、`sessionStorage`、Cookieの値は、JSONとして型どおりに読むようになりました。数のフィールドに文字列の`"2"`が保存されていると、そのフィールドはデフォルト値に戻ります。URLとフラグメントの読み方は変わりません。

- 宣言を[Standard Schema](https://standardschema.dev)として渡すための入口`@k8ordo/field/standard`と、その関数`toStandardSchema`を足しました。MCPのTypeScript SDKやAI SDKのツールの入力、Honoのvalidatorのように、Standard Schemaを受け取るライブラリに`field`の宣言を渡せます。

  `validate`は`read`と同じ読み方をし、拒んだ値があれば`explain`の文とパスを返します。JSON Schemaは`draft-2020-12`と`draft-07`で出せます。JSON Schemaに対応するキーワードが無い制約（日付の`min`と`max`など）は`description`に書きます。`file`はJSON Schemaにできないので、求められたときに`TypeError`を投げます。

### Patch Changes

- `explain`が、`field.list`に配列でない値を渡したときの`typeMismatch`を`is not text`と書いていたのを直しました。今は`is not a list`と書きます。

- `field.number`と`field.integer`の`step`の判定を、数の大きさに合わせた誤差で行うように直しました。これまでは誤差が固定だったため、`step: 0.1`が正しい倍数の`1000000.2`を拒み、`step: 1e10`が倍数でない`1`を受け付けていました。

  許す誤差は、浮動小数点の丸めで生じる分だけです。整数どうしの判定では誤差を許しません。`step`に比べて大きすぎて、倍数かどうかを数から判別できない値は受け付けます。`toStandardSchema`が`multipleOf`を書くかどうかの判定も同じものになりました。

## 5.1.0

## 5.0.0

### Minor Changes

- `@k8ordo/field`を追加しました。`@k8ordo/*`が値を宣言する語彙で、値の種類、制約、既定値、フォームが出す文言を書きます。`field`で1回書いた宣言を、受け取るどのパッケージも同じ規則で読むので、URLとフォームとルートのparamで`?page=abc`の読み方が食い違いません。`field`のimport元は、どのファイルでも`@k8ordo/field`の1つです。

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

  - `field`は、すべての種類とオプションを持つ1つのビルダーです。型は`Builders`です。置き場所に置けない宣言は、受け取るパッケージが名前を挙げて拒みます。
  - 宣言を自分で読む`read`、URLに書く文字列を作る`write`、拒んだ理由を値を書かずに英語で説明する`explain`も、`@k8ordo/field`から出します。欄ごとの文言の型は`FieldMessages`です。
