---
'@k8ordo/framework': patch
---

`serve`と`node dist/server.js`は、`Cache-Control: no-cache`が付いた条件付きの要求にも、手元のコピーが今のファイルと同じなら`304`を返すようになりました。これまでは、`no-cache`が付いているとファイル全体を送り直していました。依存の`fresh`を3.0.0に上げています。
