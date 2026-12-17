---
'@k8ordo/framework': major
---

serverモードのページとレイアウト、`not-found.tsx`は、`guard.ts`やServer Actionと同じく`@k8ordo/framework/server`の`cookies()`と`requestHeaders()`でリクエストを読むようになりました。propsの`request`は無くなり、`PageProps`と`LayoutProps`からも`request`を外しました。型の`RouteRequest`も無くなります。

```tsx
// src/routes/layout.tsx
import type { LayoutProps } from '@k8ordo/framework';
import { cookies, requestHeaders } from '@k8ordo/framework/server';

export default function RootLayout({ children }: LayoutProps<'/'>) {
  const { density } = prefsState.parseCookies(cookies());
  const language = requestHeaders().get('accept-language');
  // …
}
```

- ページの`cookies()`は、同じリクエストの中でguardやServer Actionが書いた値を重ねたものを返します。これまでの`request.cookies`と同じ値です。
- ページの描画中に`cookies().set`や`cookies().delete`を呼ぶと、`cookies().set: a page is a render, and a render does not write the response — …`のエラーになります。Cookieを書くのは、これまでどおり`guard.ts`と`route.ts`、Server Actionです。
- `guard.ts`と`route.ts`は、これまでどおり引数で`request`を受け取ります。

移行: `({ request }: PageProps<…>)`の`request.cookies`を`cookies()`に、`request.headers`を`requestHeaders()`に置き換え、`@k8ordo/framework/server`からimportします。staticモードには読むリクエストが無く、`@k8ordo/framework/server`をimportするモジュールはこれまでどおりビルドがエラーにします。
