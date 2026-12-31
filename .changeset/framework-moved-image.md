---
'@k8ordo/framework': patch
---

`?img`で読んだAVIFを、中身を変えずに別のフォルダへ移しても、`vite dev`とビルドが`UNRESOLVED_IMPORT`で止まらなくなりました。`.k8ordo/images/`に残した一覧が元の画像の場所を覚えていて、移したあとも前の場所を読んでいました。同じ中身のAVIFが2か所にあるときも、それぞれ自分の場所のファイルを配ります。
