---
'@k8ordo/framework': major
---

ルートファイルの型を、frameworkの1か所にまとめました。`PageProps`、`LayoutProps`、`RouteContext`、`RegisteredPageParams`は、routerの再exportではなくframework自身の型になり、検索（`search`）を読む型や`paths.ts`の型と同じところに置かれます。生成するルート表は、page・layout・`route.ts`・`search`の型を自分で書かず、`@k8ordo/framework/generated`からimportして照らし合わせます。

```ts
import type { PageProps } from '@k8ordo/framework';
```

アプリケーションが書くコードは変わりません。

- frameworkは自分の`Register`を持ちます。生成する`.k8ordo/register.gen.ts`は、ルート表と、リンクが受け取るparamsをrouterの`Register`（`@k8ordo/framework/generated`では`RouterRegister`）へ、ページが読む`search`、`paths.ts`が受け取る上のparams、`href`が埋める`locale`をframeworkの`Register`へ書きます。
- `@k8ordo/framework/generated`の`Register`はframeworkのものになりました。routerの`Register`は`RouterRegister`の名前で出します。生成コードが使う型として`Page`、`Layout`、`RouteModule`、`RoutesModule`、`SearchDefinition`、`ParamsDeclarationFor`、`RedirectFrom`を足し、`ParamsOf`、`ParamsSchemaFor`、`ParsedParams`、`RedirectTarget`を外しました。`RedirectTarget`は`@k8ordo/framework`から読みます。生成するルート表は、handlerが読む表をまとめたdefault exportを`satisfies RoutesModule<never, never>`で終えます。

移行: 前の版が書いた`.k8ordo/`のままでは、どのパターンも`no route table is registered`の型エラーになります。`vite dev`、`vite build`、`k8ordo generate`のどれかで書き直してから`tsc`を走らせます。
