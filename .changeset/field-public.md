---
'@k8ordo/color-scheme': major
'@k8ordo/i18n': major
'@k8ordo/router': major
---

`@k8ordo/field`を必須のpeerにしました。`@k8ordo/field`はこの版で加わったパッケージで、`@k8ordo/*`が受け取る値の宣言（値の種類、制約、既定値、フォームが出す文言）を書く語彙です。`field`で1回書いた宣言を、受け取るどのパッケージも同じ規則で読みます。`field`のimport元は、どのパッケージと使うときも`@k8ordo/field`の1つです。

- `@k8ordo/color-scheme`は、訪問者の選択を保存する値を`field`で宣言します。zodはpeerから外れました。
- `@k8ordo/i18n`の`locales.params`は、`field`の宣言です。
- `@k8ordo/router`の`Register`の`params`は、`@k8ordo/framework`が`field`の宣言から読んだparamの型です。

`@k8ordo/state`、`@k8ordo/form`、`@k8ordo/framework`も、同じ版で`@k8ordo/field`を必須のpeerにしています。

移行: `@k8ordo/field`をインストールします。`@k8ordo/color-scheme`、`@k8ordo/i18n`、`@k8ordo/router`だけを使うアプリも入れてください。
