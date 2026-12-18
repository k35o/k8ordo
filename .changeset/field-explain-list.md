---
'@k8ordo/field': patch
---

`explain`が、`field.list`に配列でない値を渡したときの`typeMismatch`を`is not text`と書いていたのを直しました。今は`is not a list`と書きます。
