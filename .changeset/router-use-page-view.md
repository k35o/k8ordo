---
'@k8ordo/router': minor
'@k8ordo/framework': minor
---

ページが表示されたときにcallbackを呼ぶ`usePageView`を足しました。閲覧数を数える処理や、計測ツールにページビューを送る処理を、アプリに`useEffect`を書かずに書けます。ルートレイアウトに置けばすべてのページで呼ばれ、ページに置けばそのページだけで呼ばれます。`@k8ordo/framework`からも`usePageView`と`PageView`型をexportしています。

```tsx
usePageView(({ url }) => {
  gtag('event', 'page_view', { page_location: url.href });
});
```

DOMの`pageshow`イベントとは別のものです。`pageshow`は文書の読み込みとバックフォワードキャッシュからの復元でだけ発火し、ルーターが描くページの移動では発火しません。

- 呼ぶのは、文書の読み込み（hydrateのとき）、別のページへの移動、バックフォワードキャッシュからの復元のときです。戻る/進むも移動に含みます。
- クエリやフラグメントだけの変更、`refresh(url)`での読み直し、読み込み中に取り消した移動では呼びません。
- 新しいページを描画したあとに、1つのコンポーネントで1回の表示につき1回だけ呼びます。Strict Modeや`<Activity>`でeffectが付け直されても、同じ表示ではもう呼びません。
- callbackは`{ url, navigationType }`（型は`PageView`）を受け取ります。文書の読み込みでは、`navigation.activation`の種類とURLです。
- `<Router>`の下か、`@k8ordo/framework`が描くページの中で呼びます。それ以外では`usePageView: no <Router> above it, and no page rendered by @k8ordo/framework around it`のエラーになります。
