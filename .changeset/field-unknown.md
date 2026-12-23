---
'@k8ordo/field': minor
'@k8ordo/form': minor
'@k8ordo/framework': minor
'@k8ordo/state': minor
---

中身を問わない値の宣言`field.unknown`を足しました。値の型は`unknown`で、渡された値をそのまま返します。

```ts
const report = field.object({
  type: field.string({ required: true }),
  body: field.record(field.unknown()), // Record<string, unknown>
});
```

`null`も値として通します。キーが無いときは`undefined`と読み、`required: true`を書くと`valueMissing`で断ります。`null`と省略をすでに受け付けるので、`field.nullable`と`field.optional`では包めません。

`toStandardSchema`のJSON Schemaは`{}`です。`@k8ordo/form`、`@k8ordo/framework`の`params`と`src/env.ts`、`@k8ordo/state`は、`unknown`の宣言を型と`TypeError`で断ります。
