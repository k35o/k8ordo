---
'@k8ordo/field': minor
'@k8ordo/form': minor
'@k8ordo/framework': minor
'@k8ordo/state': minor
---

判別キーで形が変わるオブジェクトの宣言`field.union`を足しました。値の型は、判別キーで絞り込めるunionです。

```ts
const target = field.union('kind', {
  text: field.object({ quote: field.string({ required: true }) }),
  block: field.object({ label: field.string({ required: true }) }),
});
// { kind: 'text'; quote: string } | { kind: 'block'; label: string }
```

判別キーの値は、変種の名前から決まります。変種の中には書きません。判別キーが無いときは`valueMissing`、知らない値のときは`typeMismatch`を、`['target', 'kind']`のように判別キーのパスで知らせます。`field.object`の外の宣言と、判別キーを自分で宣言した変種は、型と`TypeError`で断ります。

`toStandardSchema`のJSON Schemaは、変種ごとのオブジェクトの`anyOf`です。`@k8ordo/form`、`@k8ordo/framework`の`params`と`src/env.ts`、`@k8ordo/state`は、`union`の宣言を型と`TypeError`で断ります。
