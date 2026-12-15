---
'@k8ordo/ui': minor
---

`FileField`と`PromptInput`が追加しなかったファイルを、名前と理由で知らせるようにしました。これまでは、ドロップした`accept`に当たらないファイル、`maxFiles`を超えたファイル、`multiple`でない`FileField`にまとめてドロップした2つ目からのファイルを、何も言わずに捨てていました。

知らせは欄の下に「種類が合わないため追加しなかったファイル: report.pdf」「上限を超えるため追加しなかったファイル: extra.png」のように出し、`role="status"`の領域に入れるので、スクリーンリーダーも読み上げます。領域は文が無いうちから描いておき、文だけを出し入れします。次にファイルを選ぶか落とすと置き換わり、すべて追加できたときと、`FileField`ではフォームのリセット、`PromptInput`では送信で消えます。

組み込みの文言に`fileRefusedType`と`fileRefusedLimit`を足しました。ファイル名の一覧は今のロケールの`Intl.ListFormat`でつなぎます。

移行するときは、`registerMessages`に渡す辞書や`Messages`型の値を自分で書いているアプリが、その辞書に`fileRefusedType`と`fileRefusedLimit`を足します。`en`や`ja`を展開して作った辞書なら、書き足すものはありません。
