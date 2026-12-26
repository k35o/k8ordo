---
'@k8ordo/framework': minor
---

ページのURLを1つにそろえました。これまでは`/about`と`/about/`のどちらも、同じページを`200`で返していました。

- 末尾に`/`の付いたURLを、付かないURLへ`308`で転送します。クエリは残します。`vite dev`・`vite preview`・`node dist/server.js`・`serve`・`vercel()`のどれでも同じです。
- staticモードでは、`/about/index.html`も`/about`へ転送し、`/404.html`を名指した要求には`404`で答えます。
- `public/`に自分で置いたディレクトリの`index.html`は、これまでどおり末尾の`/`付きで配ります。
- 転送するのは`GET`と`HEAD`だけです。`redirect.ts`のURLは、末尾の`/`が付いていても、これまでどおり直接その行き先へ転送します。

`vercel()`の`beforeFiles`に同じ転送を手で書いているなら、消せます。NetlifyやCloudflareでは、ホストの設定に従います。Cloudflareの既定は`/about`を`/about/`へ転送するので、`fallback.tsx`が無ければ`assets.html_handling`を`"drop-trailing-slash"`にしてください。`fallback.tsx`があるときは既定のままにします。
