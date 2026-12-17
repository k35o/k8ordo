---
"@k8ordo/i18n": major
---

`locales.paramsSchema`を`locales.params`に名前を変え、Standard Schemaのスキーマから`@k8ordo/field`の宣言（`field.object({ locale: field.enum(…) })`のデータ）にしました。宣言はもうスキーマではないので、名前から外しました。型の`LocaleParamsSchema`はなくなりました。

宣言は、集合に無いロケールの値を拒むだけです。受け付けたロケールをサーバーの今のロケールにするのは、宣言を読む`@k8ordo/framework`です。

移行: `locales.paramsSchema`を読んでいたところは、`locales.params`を読みます。`@k8ordo/framework`のアプリは、`[locale]`のレイアウトの`export const { paramsSchema } = locales;`を、書き換えずに消します。フレームワークが`src/i18n.ts`の`locales`から読みます。
