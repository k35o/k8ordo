---
"@k8ordo/ui": patch
---

`Dialog`、`Drawer`、`CommandPalette`を開いている間、スクロールバーが幅を取るFirefoxで、ルート要素の`scrollbar-gutter: stable`が残す溝だけが暗幕で暗くならず、ページの地の色の帯として残っていたのを直しました。暗幕を溝の上まで広げます。Chromiumは溝の上に要素を描かないので、帯は残ります。
