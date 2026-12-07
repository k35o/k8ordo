---
"@k8ordo/ui": patch
---

非制御の`PromptInput`が、hydrateの前から欄にある文字を送るようになりました。Firefoxは再読み込みのとき、書きかけの文字をhydrateの前に欄へ戻します。スクリプトが動く前に打たれた文字も、同じく欄にだけあります。これまではReactの状態が空のまま残り、欄に文字が見えていても`PromptInput.Submit`は押せず、Enterでも送られませんでした。今はhydrateのときに欄の文字を取り込みます。hydrateの前の変更を知らせるのはReactの役目なので、`onChange`は呼びません。制御された`PromptInput`では、`PromptInput.Textarea`の`ref`で欄と`value`を比べて取り込んでください。
