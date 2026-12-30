---
'@k8ordo/framework': patch
---

`serve`と`node dist/server.js`が、本文を読み終えた`Response`を受け取っても落ちなくなりました。`guard.ts`がモジュールの直下に置いた1つの`Response`を何度も返すような場合、これまでは2回目の要求でプロセスごと終わっていました。その要求にだけ`500`を返し、サーバーは動き続けます。
