---
'@k8ordo/router': major
---

`@k8ordo/framework`のためだけにあった型を、routerから消しました。routerのルートファイルを持たない、pathnameだけを持つという線引きに合わせています。

- 消した型: `PageProps`、`LayoutProps`、`RouteContext`、`RegisteredPageParams`、`ParamsDeclarationFor`、`ParsedParams`、`ParsedParamsMap`、`PathFor`。どれもframeworkのルートファイルの型で、`<Router>`の下のページはpropsを受け取りません。
- `Register`が持つキーは、ルート表の`routes`と、リンクが受け取るparamsの`params`だけになりました。ページが読む`search`などは、frameworkの`Register`に移っています。
- `@k8ordo/field`は、これまでどおり必須のpeerです。

移行:

- `@k8ordo/framework`のアプリケーションは、`PageProps`、`LayoutProps`、`RouteContext`、`RegisteredPageParams`を`@k8ordo/framework`からimportします。ガイドが書いてきたとおりの書き方で、変わりません。
- routerだけを使うアプリケーションで`PathFor`を使っていたところは、`` `/products/${string}` ``のようなテンプレートリテラル型を自分で書きます。
