---
'@k8ordo/router': major
---

`defineRoutes`が返す表から`kind`を消し、`@k8ordo/router/host`から`NavigationHandler`型のexportを消しました。どちらもどこからも読まれていませんでした。`useInterceptedNavigation`に渡すものの形は変わりません。
