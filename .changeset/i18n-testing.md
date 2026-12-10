---
'@k8ordo/i18n': minor
---

テスト用の入口`@k8ordo/i18n/testing`を足しました。`resetLocales()`は、`defineLocales`が`globalThis`に登録したロケールの一覧と、サーバーで現在のロケールを持つストレージを消します。続くコードは一覧を定義していないアプリと同じになり、`text()`はエラーになって、`@k8ordo/ui`と`@k8ordo/form`は日本語で表示します。ルートのparamsで入ったロケールもストレージごと消えます。
