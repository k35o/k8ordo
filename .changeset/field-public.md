---
'@k8ordo/field': minor
'@k8ordo/color-scheme': major
'@k8ordo/i18n': major
'@k8ordo/router': major
---

`@k8ordo/field`を追加しました。`@k8ordo/*`が値を宣言する語彙で、値の種類、制約、既定値、フォームが出す文言を書きます。`field`で1回書いた宣言を、受け取るどのパッケージも同じ規則で読むので、URLとフォームとルートのparamで`?page=abc`の読み方が食い違いません。`field`のimport元は、どのファイルでも`@k8ordo/field`の1つです。`@k8ordo/state`、`@k8ordo/form`、`@k8ordo/framework`は`field`を出さず、宣言を受け取ります。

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
