---
'@k8ordo/framework': minor
---

Server Actionに送られた本文に上限を付けました。既定は1MiBで、`framework({ mode: 'server', actionBodyLimit: 4 * 1024 * 1024 })`のようにバイト数で変えられます。これまでは、どれだけ大きな本文も最後まで読んでいました。

- 上限を超えた本文には、Server Actionを動かす前に`413`を返します。超えた先は読みません。ファイルを受け取るフォームでは、上限を上げてください。
- `route.ts`は自分で本文を読むので、対象外です。
- ページではない答え（`403`・`413`や、guardが返した`Response`）がServer Actionの呼び出しに返ったとき、ブラウザで出るエラーがステータスを含むようになりました。これまでは「Connection closed.」とだけ出ていました。
- `serve`は、本文を読み終える前に答えたとき、`Connection: close`を付けます。
