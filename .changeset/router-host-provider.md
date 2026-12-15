---
'@k8ordo/router': major
---

ホストが木のまわりに置くcontextを、1つの部品`HostProvider`（`@k8ordo/router/host`）にまとめました。`NavigationGeneration`、`TreePathname`、`PathnameProvider`はexportしません。`<Router>`と`@k8ordo/framework`は同じ入れ子をそれぞれ手で書いていましたが、どちらも`HostProvider`を1つ置くだけになり、配り忘れや入れ子の順番の違いが起きなくなります。

`HostProvider`は、`useInterceptedNavigation`が返したものを`navigation`に、サーバーの描画とhydrateが対象にするpathnameを`pathname`に、画面に出ているページのpathnameを`treePathname`に受け取ります。ホストの中で、どの遷移が木を画面に出したかを読むには、新しい`useNavigationGeneration`を使います。`useInterceptedNavigation`と`BrowserPathname`は変わりません。

`<Router>`や`@k8ordo/framework`を使うアプリのコードは変わりません。

移行: `useInterceptedNavigation`で自分のホストを作っているアプリは、contextの入れ子を`HostProvider`に置き換えます。

```tsx
import { HostProvider, useInterceptedNavigation } from '@k8ordo/router/host';

const intercepted = useInterceptedNavigation({ claim, load, apply });
const current = useDeferredValue(latest);

return (
  <HostProvider
    navigation={intercepted}
    pathname={pathname}
    treePathname={current.pathname}
  >
    {current.tree}
  </HostProvider>
);
```

`NavigationGeneration`を`use()`で読んでいた部品は、`useNavigationGeneration()`で読みます。
