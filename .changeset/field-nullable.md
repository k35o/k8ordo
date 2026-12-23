---
'@k8ordo/field': minor
'@k8ordo/form': minor
'@k8ordo/framework': minor
'@k8ordo/state': minor
---

`null`を値として受け付ける宣言`field.nullable`を足しました。`field.nullable(field.string())`の値の型は`string | null`です。オブジェクトもリストも包めます。

```ts
const push = field.object({
  lastSend: field.nullable(field.object({ sentAt: field.string() })),
});
```

キーが無いときは`null`で補わず、`valueMissing`になります。`null`以外は中の宣言で読みます。中のテキストでは`''`も値なしにせず、`minLength`などの検査にかけます。`toStandardSchema`のJSON Schemaは`{ anyOf: [中の宣言, { type: 'null' }] }`で、キーは入力でも出力でも必須です。

`default`か`required`を書いた宣言と、`nullable`どうしの入れ子は、型と`TypeError`で断ります。文字列では`null`を書けないので、`@k8ordo/form`、`@k8ordo/framework`の`params`と`src/env.ts`、`@k8ordo/state`は、`nullable`の宣言を断ります。
