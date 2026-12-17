---
'@k8ordo/ui': patch
---

`styles.css`の`scrollbar-gutter: stable`を`body`からルート要素に移し、`<dialog>`が開いている間にスクロールを止める`overflow: hidden`もルート要素に書くようにしました。ページをスクロールするのはビューポートで、`body`に書いた`scrollbar-gutter`はビューポートに効いていませんでした。スクロールバーが幅を取る環境では、`Dialog`や`Drawer`を開くとスクロールバーが消え、その幅だけページが横にずれていました。今はスクロールバーが消えても溝が残り、ページは動きません。スクロールしないページでも溝の幅を空けておくので、スクロールの有無でページの幅が変わりません。下から出す`Dialog`（`side="bottom"`）と、`24rem`より狭いページの`Drawer`は、溝を除いたページの幅に収まります。`Dialog`、`Drawer`、`CommandPalette`を開いている間、Firefoxでは暗幕が溝の上まで覆います。Chromiumは溝の上に要素を描かないので、溝はページの地の色の帯として残ります。
