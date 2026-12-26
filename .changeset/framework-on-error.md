---
'@k8ordo/framework': minor
---

起きたエラーをアプリケーションが受け取れるようにしました。ファイルを置くと、フレームワークが見つけて呼びます。

- `src/on-error.client.ts`は、ブラウザでコンポーネントが描くときに投げたエラーを受け取ります。`error.tsx`が受けたものも、どこも受けなかったものも、1件につき1回です。
- `src/on-error.server.ts`は、`mode: 'server'`で、guard・`route.ts`・Server Action・描画が投げたエラーと、失敗した`waitUntil()`を受け取ります。staticモードでは呼ばれる場面が無いので、置いてあるとビルドが止まります。
- 型は`ClientErrorHandler`と`ServerErrorHandler`です。コンソールへの出力はこれまでどおりです。

一番外側のレイアウトがブラウザで投げたときに出す画面を、`src/document-error.tsx`に書けるようにしました。これまでは、どの`error.tsx`でも受けられず、画面全体が消えていました。
