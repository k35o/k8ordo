---
'@k8ordo/field': minor
'@k8ordo/form': minor
'@k8ordo/framework': minor
'@k8ordo/state': minor
---

JSONの型で分かれる値の宣言`field.either`を足しました。数か文字列のID、1行か行の並びの文章、数か`'auto'`のような値を宣言できます。

```ts
const grid = field.object({
  cols: field.either([field.enum([1, 2, 3]), field.enum(['auto'])]),
  message: field.either([field.string(), field.list(field.string())]),
});
// { cols: 1 | 2 | 3 | 'auto'; message: string | string[] }
```

値のJSONの型（文字列、数、真偽値、配列、オブジェクト）がどの宣言で読むかを決めます。どれにも合わない値は、許す値を全部挙げて`typeMismatch`で断ります。`toStandardSchema`のJSON Schemaは`anyOf`です。

`integer`と`number`、`string`と`date`のようにJSONの型が同じ宣言を並べると、型と`TypeError`で断ります。値の欠けと`null`は`valueMissing`で断るので、許すときは`field.optional`か`field.nullable`で包みます。`@k8ordo/form`、`@k8ordo/framework`の`params`と`src/env.ts`、`@k8ordo/state`は、`either`の宣言を断ります。
