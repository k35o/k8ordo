---
"@k8ordo/ui": minor
---

`FileField`と`PromptInput`にフォルダーをドロップしたとき、追加しなかったことを名前と理由で知らせるようにしました。これまでは、`accept`に当たらないファイルや上限を超えたファイルは知らせていましたが、フォルダーだけは何も言わずに捨てていました。

知らせは、ほかの追加しなかったファイルと同じ`role="status"`の領域に「ファイルではないため追加しなかったフォルダー: photos」のように出します。フォルダーの中身は、これまでどおり取り込みません。フォルダーかどうかは、`DataTransferItem.webkitGetAsEntry()`が返すエントリの`isDirectory`で見分けます。ブラウザはフォルダーにも`File`を渡し、その`size`と`type`では空のファイルと見分けられないためです。

組み込みの文言に`fileRefusedFolder`を足しました。

移行するときは、`registerMessages`に渡す辞書や`Messages`型の値を自分で書いているアプリが、その辞書に`fileRefusedFolder`を足します。`en`や`ja`を展開して作った辞書なら、書き足すものはありません。
