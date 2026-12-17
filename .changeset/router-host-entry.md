---
'@k8ordo/router': major
---

ホストを作るための名前を、新しい入口`@k8ordo/router/host`に移しました。`@k8ordo/router`には、アプリが書くものだけが残ります。`<Router>`や`@k8ordo/framework`を使うアプリのコードは変わりません。

- `useInterceptedNavigation`と`BrowserPathname`は、`@k8ordo/router/host`からimportします。
- ホストが木のまわりに置くcontextを、1つの部品`HostProvider`にまとめました。`NavigationGeneration`、`TreePathname`、`PathnameProvider`はexportしません。`HostProvider`は、`useInterceptedNavigation`が返したものを`navigation`に、サーバーの描画とhydrateが対象にするpathnameを`pathname`に、画面に出ているページのpathnameを`treePathname`に受け取ります。
- `useInterceptedNavigation`が返すものに、画面のページを表す`shown`が加わりました。`HostProvider`の`navigation`にそのまま渡すと、その下で`usePageView`が使えます。
- ホストの中で、どの遷移が木を画面に出したかを読むには、新しい`useNavigationGeneration`を使います。
- `useInterceptedNavigation`に渡すものの型`NavigationHandler`は、exportしなくなりました。渡すものの形は変わりません。

移行: `useInterceptedNavigation`で自分のホストを作っているアプリは、importを`@k8ordo/router/host`に移し、contextの入れ子を`HostProvider`に置き換えます。`NavigationGeneration`を`use()`で読んでいた部品は、`useNavigationGeneration()`で読みます。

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
