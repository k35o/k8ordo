---
"@k8ordo/ui": major
---

`@k8ordo/i18n`を入れていないアプリや、ロケールの集合を定義していないアプリで、コンポーネントが自分で表示する文言（「閉じる」「必須」など）を英語から日本語にしました。このとき`getLocale()`は`ja`を、`getMessages()`は`ja`の辞書を返します。

移行: 英語で表示するアプリは、`@k8ordo/i18n`を入れて`en`だけの集合を定義します（`defineLocales({ locales: { en: { timeZone: 'UTC', dir: 'ltr' } } })`）。集合なしで`registerMessages('en', …)`で文言を差し替えていたアプリも、`en`だけの集合を定義すればそのまま効きます。集合を定義しているアプリは変更不要です。
