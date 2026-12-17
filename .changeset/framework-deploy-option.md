---
'@k8ordo/framework': major
---

`vercel()`を、Viteのプラグインではなく`framework()`の`deploy`に渡す値にしました。`framework()`の隣に置いて、名前で互いを探す仕組みはなくなりました。

```ts
import { vercel } from '@k8ordo/framework/vercel';
import { framework } from '@k8ordo/framework/vite';

framework({ mode: 'server', deploy: vercel({ regions: ['hnd1'] }) });
```

- `vercel()`のオプションは、モードごとに型で決まります。`mode: 'static'`の`deploy`に`maxDuration`や`regions`を、`mode: 'server'`の`deploy`に`beforeFiles`や`beforeNotFound`を渡すと、理由を書いた型エラーになります。
- 型を検査しない`vite.config.js`でも、設定を読んだ時点で`framework()`が`TypeError`で拒みます。文は`framework() under mode: 'static' takes no vercel() maxDuration — a static build deploys no function for it to configure`と`framework() under mode: 'server' takes no vercel() beforeFiles — the handler answers every URL no file names`です。これまでの`vercel() takes beforeFiles and beforeNotFound under mode: 'static' only — …`と`vercel() takes maxDuration and regions under mode: 'server' only — …`はなくなりました。
- `vercel()`が返していない値を`deploy`に渡すと、`framework() takes deploy as what vercel() from @k8ordo/framework/vercel returns, and got an object`のように拒みます。
- `framework()`が受け取らないキーを拒む文が並べるキーに、`deploy`が加わりました（`… it takes mode, reactCompiler, headers, csp, deploy, site`）。
- serverモードのビルドに環境が欠けていたときの文は、`the build for Vercel ran without …`から`framework: the build ran without …`になりました。
- `maxDuration`が秒の整数でも`'max'`でもないときは、これまでどおり`vercel()`を呼んだ時点で拒みます。

移行: `plugins`に置いていた`vercel()`を、`framework()`の`deploy`に移します。

```ts
// これまで
plugins: [framework({ mode: 'static', site }), vercel({ beforeFiles })],
// これから
plugins: [framework({ mode: 'static', site, deploy: vercel({ beforeFiles }) })],
```
