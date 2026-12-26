---
'@k8ordo/framework': minor
---

`src/fonts.ts`に書いた書体を、フレームワークがサイトに出る字だけに切り出して配るようにしました。`@k8ordo/framework/fonts`の`defineFonts`で、書体の名前、元のファイル、太さ、切り出すファイルごとの字と`unicode-range`を書きます。`@font-face`、ハッシュの付いたファイル、先読みの`<link>`はフレームワークが置きます。

- 字は、文字列で書くか、ファイルのパターンで集めます。同じ字を2つのファイルに書いたときは、ブラウザが先に読む後ろのファイルにだけ入れます。
- 切り出しには`subset-font`を使います。`src/fonts.ts`を置くアプリケーションは、devDependenciesに足します。
- Storybookのようにフレームワークが動かないところでは、`@k8ordo/framework/vite`の`fonts()`を入れて、`virtual:k8ordo/fonts.css`を読み込みます。
