---
'@k8ordo/framework': patch
---

`@k8ordo/framework`を`dependencies`か`peerDependencies`に挙げるパッケージを、`vite dev`とstaticのビルドでもrscとssrの環境に取り込むようにしました。これまでは外部に残ったままNodeに読まれ、`@k8ordo/framework/server`をハンドラとは別に読み込むので、そのパッケージの`cookies()`や`redirect()`は答えている途中のリクエストに届きませんでした。staticのビルドは、そうしたパッケージの`@k8ordo/framework/server`のimportも、アプリのモジュールと同じく`node_modules/…`として名指しで拒みます。
