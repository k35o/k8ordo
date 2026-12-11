---
'@k8ordo/framework': major
---

開発者に向けたエラー文を、拒んだAPIやファイルの名前で始まる形にそろえました。

- ビルドと`vite dev`が設定やルートを拒む文は`framework:`で始まります。たとえば`framework: routes/ is not a valid pathname space:`、`framework: the pages are served under Vite's base, so base has to be a path from the root, like '/docs/' — got './'`です。static modeが拒む文と、ページを書き出せずに止まるときの文もそうで、`framework: static build cannot run guard.ts — …`、`framework: static build needs the values of /products/:id — …`、`framework: static build could not render /products/2 — see the error above`のようになります。設定を読んだときの`site`の文は`framework() under mode: 'static' needs site, …`です。
- `k8ordo generate`が`framework()`の無い設定で失敗するときの文は`k8ordo generate: the Vite config in <root> does not use framework() …`です。
- `guard.ts`、`route.ts`、`redirect.ts`、`paths.ts`の書き方の誤りは、`guard.ts: a guard ends the request with …`のようにファイルの種類で始まります。
- ページの描画中に呼んだ`redirect()`は`redirect: it ends what answers the request, …`、cookieの名前や属性の誤りは`cookies().set: "a b" cannot be a cookie name — …`です。

渡した値の誤りで投げるエラーは`TypeError`にそろえました。`framework()`と`vercel()`のオプション、Viteの`base`、`responseHeaders()`で書こうとした`Content-Security-Policy`がそうです。呼ぶ場所や順番の誤りは、これまでどおり`Error`です。

エラー文を文字列で照らし合わせているテストと、エラーのクラスで見分けているコードは、新しい形に合わせてください。
