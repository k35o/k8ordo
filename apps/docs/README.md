# docs

k8ordo のドキュメントサイト。<https://ordo.k8o.me> で公開している。

`/` が全体の入口で、各パッケージは `/<package>` 以下を持つ。
URL の構成とパッケージの増やし方は [`CLAUDE.md`](CLAUDE.md) にある。
`/storybook/` は `@k8ordo/ui` の Storybook で、`build` がサイトを組んだあとに
`dist/client/storybook/` へビルドする。

## 技術スタック

- [@k8ordo/framework](../../packages/framework) - このリポジトリのフレームワーク。static モードで全ページを事前描画してファイルにする
- [@k8ordo/router](../../packages/router) - Navigation API と URLPattern の上に立つルーター
- CSS Modules - `@k8ordo/ui` のトークンで書き、[@k8ordo/css-modules](../../packages/css-modules) で検査する

## 開発

```bash
pnpm --filter docs dev
```
