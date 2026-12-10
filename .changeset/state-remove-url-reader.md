---
'@k8ordo/state': major
---

`urlReader`を消しました。`@k8ordo/framework`はページが`search`にexportした定義の`parseUrl`でクエリを読むようになり、使う場所がなくなりました。

移行: `urlReader(listState.url)`を呼んでいたコードは、定義の`listState.parseUrl`を使います。
