---
'@k8ordo/framework': major
'@k8ordo/router': major
---

ルートファイルがexportするパラメータの宣言を、Standard Schema（zodなど）の`paramsSchema`から、`@k8ordo/field`の`field`で書く`params`に替えました。`@k8ordo/state`と`@k8ordo/form`と同じ`field`で、値の種類と制約を書きます。名前は、ページが受け取るpropの`params`と同じで、ページがexportする`search`と受け取る`search`と同じ並びです。`@k8ordo/field`は`@k8ordo/framework`の必須のpeerになり、`@k8ordo/framework`は`field`も宣言の型もexportしません。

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
- routerの型`StandardSchemaLike`と`SchemaOutput`はなくなり、`ParamsSchemaFor`は`ParamsDeclarationFor`になりました。宣言が読む値の型は`@k8ordo/field`の`ValueOf`で表します。`ParsedParams`と`ParsedParamsMap`の型引数の名前も`Declarations`に変えています。
- 生成する`.k8ordo/routes.gen.ts`の`paramSchemas`、`ParamSchemas`、`catchAllSchemas`、`PathsSchemas`、`SchemaChecks`は、`paramDeclarations`、`ParamDeclarations`、`catchAllDeclarations`、`PathsDeclarations`、`ParamsChecks`になりました。
- 静的ビルドのエラー文の`a params schema`は、`a params declaration`になりました。

zodでできた次のことは、宣言ではできません。

- 値の変換（大文字にする、`Date`にする）
- 関数による検査
- 非同期の検査

日付は`'YYYY-MM-DD'`の文字のまま読みます。`fallback.tsx`の殻ではページの`params`が走りません。ブラウザでURLの値を確かめるときは、同じスキーマで読み直す代わりに、記事をURLの綴りで引きます。

移行: `export const paramsSchema = z.object({ … })`を`export const params = field.object({ … })`に書き換えます。`z.coerce.number().int().positive()`は`field.integer({ min: 1 })`です。`[locale]`のレイアウトの`export const { paramsSchema } = locales;`は、書き換えずに消します。
