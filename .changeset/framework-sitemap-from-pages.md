---
'@k8ordo/framework': minor
---

staticモードのビルドが書く`sitemap.xml`に、ページが自分のHTMLに書いたことを写すようにしました。設定はありません。

- robotsの`<meta>`が`noindex`のページは載せません。これまでは載せていました。
- `article:modified_time`の`<meta>`があるページには、その値を`<lastmod>`として書きます。`2026-01-31`や`2026-01-31T09:00:00Z`の形でない値があると、ページを名指ししてビルドを止めます。
- `src/i18n.ts`があるとき、`[locale]`の下で複数のロケールに同じページがあれば、互いのURLを`hreflang`付きで書きます。

`src/routes/sitemap.xml/route.ts`を置いたアプリケーションでは、これまでどおりその内容になります。
