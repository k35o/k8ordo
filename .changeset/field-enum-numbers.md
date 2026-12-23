---
'@k8ordo/field': minor
---

`field.enum`に、数の選択肢も渡せるようにしました。`field.enum([1, 2])`の値の型は`1 | 2 | undefined`です。

```ts
const feedback = field.object({
  rating: field.nullable(field.enum([1, 2])), // 1 | 2 | null
});
```

`read`は数だけを受け付け、`'1'`は断ります。`readText`は`'1'`から`1`を読むので、フォームの選択肢、URL、ルートの`params`、環境変数でもそのまま使えます。文字列と数は混ぜられません。

`EnumData`の`values`の型は`readonly string[] | readonly number[]`に、`default`の型は`string | number`になりました。
