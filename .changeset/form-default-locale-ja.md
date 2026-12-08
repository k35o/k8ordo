---
"@k8ordo/form": major
---

`@k8ordo/i18n`を入れていないアプリや、ロケールの集合を定義していないアプリで、値が拒まれたときの組み込みの文言を英語から日本語にしました。`prepareForm`と`parseForm`が返す文言は、たとえば`Fill in this field.`から`入力してください`になります。

移行: 英語で表示するアプリは、`@k8ordo/i18n`を入れて`en`だけの集合を定義します（`defineLocales({ locales: { en: { timeZone: 'UTC', dir: 'ltr' } } })`）。集合なしで`registerMessages('en', …)`で文言を差し替えていたアプリも、`en`だけの集合を定義すればそのまま効きます。集合を定義しているアプリと、すべての欄の文言を`messages`で書いているアプリは変更不要です。
