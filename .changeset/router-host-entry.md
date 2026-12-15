---
"@k8ordo/router": major
---

ホストを作るための名前を、新しい入口`@k8ordo/router/host`に移しました。`@k8ordo/router`には、アプリが書くものだけが残ります。

移したのは、`useInterceptedNavigation`、`BrowserPathname`と、型の`NavigationHandler`です。`<Router>`と`@k8ordo/framework`はこれまでどおり自分で配るので、それを使うアプリのコードは変わりません。

移行: `useInterceptedNavigation`で自分のホストを作っているアプリは、これらを`@k8ordo/router/host`からimportします。

```ts
import {
  BrowserPathname,
  useInterceptedNavigation,
} from '@k8ordo/router/host';
```
