---
'@k8ordo/framework': minor
---

読み込んだ値をリクエストをまたいで使い回す`cached()`を、`@k8ordo/framework/server`に追加しました。

```ts
export const productOf = cached((id: number) => db.products.find(id), {
  maxAge: 60,
});
```

- 同じ引数の呼び出しには、`maxAge`秒が過ぎるまで同じ値を返します。読み込みの途中に来た呼び出しは、その1回の読み込みを待ちます。失敗は残しません。
- 値を書き換えた後は、`productOf.forget(id)`か`productOf.forgetAll()`で消します。
- 値はすべての訪問者で共有するので、包んだ関数の中で`cookies()`や現在のロケールなどを読むと、名前を挙げて止めます。
- 値はプロセスごとのメモリに、関数ごとに最近使った1000件まで持ちます。ほかの台の`forget()`は届きません。
