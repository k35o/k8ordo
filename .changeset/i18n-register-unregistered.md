---
'@k8ordo/i18n': minor
---

ロケールの型を`Register`に登録していないとき、`RegisteredLocale`を理由を書いた型にしました。これまでは`string`に戻り、`message`がどのロケールの組み合わせでも通っていました。`@k8ordo/framework`で`.k8ordo/`を生成し忘れたときや、tsconfigの`include`から漏れたときも、ロケールの欠けが型エラーにならないまま型検査が通っていました。

いまは、すべての`text()`の呼び出しが次の型エラーになります。`RegisteredLocale`も同じ型になるので、ロケールと比べたところも型エラーになります。

```
Object literal may only specify known properties, and 'ja' does not exist in type 'Readonly<Record<"@k8ordo/i18n: no locale set is registered; declare Register.locale, or under @k8ordo/framework generate .k8ordo/ and include it in tsconfig", …>>'.
```

`locale: string`のように、リテラルの和集合でない型を登録したときも、`Register.locale is not a literal union`の型エラーになります。検査を外して広い型で使う方法はありません。

移行: `Register`を拡張していなかったアプリは、ロケールの集合を定義するモジュールで登録します。

```ts
declare module '@k8ordo/i18n' {
  interface Register {
    locale: LocaleOf<typeof locales>;
  }
}
```

`@k8ordo/framework`のアプリは、`k8ordo generate`か`vite dev`、ビルドで`.k8ordo/`を生成し、tsconfigの`include`に`.k8ordo/**/*.ts`を書きます。未登録のまま文言を書いていたテストは、テストが使うロケールの和集合を登録します。
