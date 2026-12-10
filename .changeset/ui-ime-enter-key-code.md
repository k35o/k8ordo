---
'@k8ordo/ui': patch
---

`PromptInput`、`NumberField`、`Combobox`、`Autocomplete`、`CommandPalette`が、Safariで変換を確定したEnterに反応しないようにしました。Safariは確定のEnterの`keydown`を`compositionend`のあとに届けるので（WebKit bug 165004）、`keydown`を受けた時点で`isComposing`が`false`に戻っています。これまでは`isComposing`だけを見ていたので、日本語の変換を確定したEnterで送信、値の確定、候補の選択、コマンドの実行が動くことがありました。今は`keyCode`が229のEnterも変換中とみなします。`keyCode`を見るのはEnterだけなので、変換中でなくても229を送るスマートフォンの仮想キーボードでも、矢印キーやBackspaceはこれまでどおり効きます。
