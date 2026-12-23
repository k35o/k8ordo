---
'@k8ordo/field': minor
'@k8ordo/form': minor
'@k8ordo/framework': minor
'@k8ordo/state': minor
---

省略できる値の宣言`field.optional`を足しました。キーが無いときは`undefined`と読み、値があるときは中の宣言で読みます。省略と空文字列を分けたいときに使います。

```ts
const search = field.object({
  // 省略すると絞り込まない。空文字列は断る
  type: field.optional(field.string({ minLength: 1 })),
});
```

`null`は省略として扱わず、`typeMismatch`です。`null`も値として受け付けるときは`field.optional(field.nullable(…))`と書きます。`toStandardSchema`のJSON Schemaは中の宣言と同じで、キーは入力でも出力でも`required`に入りません。

`default`か`required`を書いた宣言、`optional`どうしの入れ子、`nullable`の中の`optional`、`list`の項目の`optional`は、型と`TypeError`で断ります。`@k8ordo/form`、`@k8ordo/framework`の`params`と`src/env.ts`、`@k8ordo/state`は、`optional`の宣言を断ります。
