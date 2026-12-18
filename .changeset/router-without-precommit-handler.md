---
'@k8ordo/router': patch
---

`precommitHandler`を持たないブラウザ（Safari 27.3より前）で、ページを切り替えるpushとreplaceがURLだけを変え、次のページを出さないまま止まっていたのを直しました。そのブラウザでは、戻る・進むと同じく先にURLを確定させ、次のページを読み終えてから画面に出します。
