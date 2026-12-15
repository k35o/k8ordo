---
'@k8ordo/ui': patch
---

`styles.css`の`scrollbar-gutter: stable`を`body`からルート要素に移し、`<dialog>`が開いている間にスクロールを止める`overflow: hidden`もルート要素に書くようにしました。ページをスクロールするのはビューポートで、`body`に書いた`scrollbar-gutter`はビューポートに効いていませんでした。スクロールバーが幅を取る環境では、`Dialog`や`Drawer`を開くとスクロールバーが消え、その幅だけページが横にずれていました。
