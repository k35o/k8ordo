---
'@k8ordo/router': major
'@k8ordo/framework': major
---

`@k8ordo/router`から`normalizePathname`と`withoutBase`のexportを、`@k8ordo/framework`から`normalizePathname`の再exportを消しました。pathnameを比べるのは`matchPath`と`useMatch`の仕事で、baseを外すのはrouterとframeworkが内部で済ませるので、どちらもアプリが使う場面がありませんでした。表の外のパスにbaseを付ける`withBase`は残ります。
