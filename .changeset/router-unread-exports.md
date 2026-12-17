---
'@k8ordo/router': major
---

`defineRoutes`が返す表から`kind`を消しました。どこからも読まれていませんでした。

移行: `kind`を読んでいたコードは、その読み出しを消してください。
