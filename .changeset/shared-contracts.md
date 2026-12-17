---
'@k8ordo/router': patch
'@k8ordo/state': patch
---

- `@k8ordo/state/testing`の`mountPageUrl`は、`@k8ordo/router`と同じ条件でナビゲーションを横取りします。再読み込み、JavaScriptなしのフォーム送信、ダウンロードはブラウザに任せます。これまではページ内のfragmentへの移動だけを任せていました。
- `@k8ordo/router`の`notFound()`が投げる値の目印を`Symbol.for('@k8ordo/router/not-found')`に変えました。ほかの`@k8ordo/*`の名前と綴りを揃えたためです。`isNotFound()`は同じ版の`@k8ordo/router`が投げた値を見分けます。
