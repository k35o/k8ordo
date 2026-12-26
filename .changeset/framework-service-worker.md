---
'@k8ordo/framework': minor
---

`src/service-worker.ts`を置くと、フレームワークが1つのファイルに束ねて`/service-worker.js`で配り、ページを読み込んだ後に登録するようにしました。プッシュ通知などのService Workerを、`public/`の素のJavaScriptではなく、TypeScriptで、ほかのモジュールをimportして書けます。

- URLはどのデプロイでも同じです。Viteの`base`の下に置くので、すべてのページが対象になります。
- `vite dev`でも、ビルドと同じ束ね方で配ります。
- Trusted Typesを強制しているサイトでも登録できます。登録に使うポリシーの名前は`k8ordo-service-worker`で、`framework({ csp })`に`trusted-types`があれば、フレームワークが足します。
- 画像のように別のファイルになるimportと、`public/service-worker.js`との重なりは、名前を挙げてビルドを止めます。
