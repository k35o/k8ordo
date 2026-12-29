---
'@k8ordo/framework': patch
---

`reactCompiler: true`で使う任意のpeerの`oxc-transform-react`の範囲を、`>=0.152.0 <0.157.0`から`>=0.152.0 <0.165.0`に広げました。フレームワークが使う`@vitejs/plugin-react`を6.4.0に上げ、そのpeerの範囲に合わせています。0.156系までを入れているアプリはそのまま動き、0.164系まで上げられます。
