---
"@k8ordo/i18n": major
---

Next.jsのApp Routerのための入口`@k8ordo/i18n/next`を足しました。最上位のレイアウトを`app/[locale]/layout.tsx`に置くと、Server ComponentとClient Componentの文言が、URLの`[locale]`で描かれます。`@k8ordo/ui`と`@k8ordo/form`の組み込みの文言も同じです。ロケールは、Next.js 16.3以降の`next/root-params`から読みます。

```tsx
// app/[locale]/layout.tsx
<html dir={locales.definitions[locale].dir} lang={locale}>
  <body>
    <LocaleProvider>{children}</LocaleProvider>
  </body>
</html>

// app/[locale]/news/page.tsx
export default async function NewsPage() {
  await accept();
  const news = await loadNews();
  return <h1>{text({ ja: 'お知らせ', en: 'News' })}</h1>;
}
```

- `LocaleProvider`は、`<body>`の中に1つだけ置きます。その下のClient Componentにロケールを渡します。
- asyncでないServer ComponentとClient Componentは、何も書きません。ページは静的なままです。
- asyncのServer Componentと`generateMetadata`は、最初に`await accept()`を書きます。書き忘れて`await`の後で文言を読むと、`@k8ordo/i18n/next: text was read after an await — …`のエラーになります。
- Server ActionとRoute Handlerには、Next.jsがroot paramsを渡しません。ページが`bind`でロケールを渡し、アクションは`locales.run`の中で文言を呼びます。ここで`accept()`を呼ぶと、`accept: not inside a Server Component render — …`のエラーになります。
- 集合に無い`[locale]`は`notFound()`になります。
- ブラウザの文言は、URLではなく`LocaleProvider`が最後に描いたロケールを読みます。`next/link`で別のロケールへ移っても、文言はすべて新しいロケールで描かれます。

`react`を必須のpeerにしました。`next`は、`@k8ordo/i18n/next`を使うときだけ要る任意のpeerです。
