---
"@k8ordo/i18n": major
---

エラー文を、拒んだAPIの名前で始めるようにしました。

- `locales.localize`に`/`で始まらない値を渡したときの文は、`localize:`ではなく`locales.localize:`で始まります。
- `AsyncLocalStorage`の無いサーバーで`[locale]`のロケールを受け付けたときの文は、`locales.paramsSchema:`ではなく`locales.params:`で始まります。
