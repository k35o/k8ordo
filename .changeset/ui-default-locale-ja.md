---
"@k8ordo/ui": major
---

`@k8ordo/i18n`を任意のpeerにしました。入れていないアプリでも動きます。`@k8ordo/ui`は`@k8ordo/i18n`をimportせず、集合が決める今のロケールだけを読みます。

`@k8ordo/i18n`を入れていないアプリや、ロケールの集合を定義していないアプリでは、コンポーネントが自分で表示する文言（「閉じる」「必須」など）を英語から日本語にしました。集合を定義すると、これまでどおり今のロケールに従います。

- `registerMessages`は、BCP 47のタグでないロケールを`registerMessages: "en_US" is not a BCP 47 language tag`のエラーで拒みます。`locale`の型は、これまでどおり`@k8ordo/i18n`の`RegisteredLocale`です。`@k8ordo/i18n`を入れていないときは、どのタグも型検査を通ります。
- 辞書の無いロケールで表示したときのエラーは、`@k8ordo/ui:`ではなく`getMessages: no built-in text for "fr" — …`で始まります。

移行: 英語で表示するアプリは、`@k8ordo/i18n`を入れて`en`だけの集合を定義します（`defineLocales({ locales: { en: { timeZone: 'UTC', dir: 'ltr' } } })`）。集合なしで`registerMessages('en', …)`で文言を差し替えていたアプリも、`en`だけの集合を定義すればそのまま効きます。集合を定義しているアプリは変更不要です。
