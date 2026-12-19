# @k8ordo/field

## 5.1.1

### Patch Changes

- `explain`が、`field.list`に配列でない値を渡したときの`typeMismatch`を`is not text`と書いていたのを直しました。今は`is not a list`と書きます。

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
