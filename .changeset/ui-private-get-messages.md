---
"@k8ordo/ui": major
---

`@k8ordo/ui/i18n`から`getMessages`を外しました。アプリが自分で描く要素の文言はアプリが書くものなので、組み込みの辞書を読む入口を閉じ、文言の出どころを1つにしました。`@k8ordo/ui/i18n`に残るのは、`registerMessages`、`ja`、`en`、`Messages`型です。

移行: `getMessages()`から読んでいた文言は、アプリで書きます。`@k8ordo/i18n`を使うアプリは`text({ ja: '閉じる', en: 'Close' })`のように書き、使わないアプリは文字列で書きます。
