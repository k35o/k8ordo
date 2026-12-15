---
'@k8ordo/ui': major
---

配色の切り替えを`.dark`クラスから`data-color-scheme`属性に変え、何も固定していないときはOSの設定に従うようにしました。`@k8ordo/color-scheme`が配色を固定したときだけ`<html>`に属性を書くようになったのに合わせた変更です。

- `.dark`クラスは読みません。要素に`data-color-scheme="dark"`を付けると、その要素と中がダークになります。`data-color-scheme="light"`はライトに固定します。ページの一部だけを固定する島にも使えます。
- `:root`の`color-scheme`は`light dark`になりました。`@k8ordo/color-scheme`を使わずに`@k8ordo/ui`だけを読んだページも、OSの設定がダークならダークになります。これまではOSの設定だけでは何も変わりませんでした。
- 印刷では、これまでどおりどこもライトになります。
- `tailwind.css`の`dark:`は、いちばん近い固定が`dark`のとき、または何も固定していなくてOSの設定がダークのときに効きます。`light:`はそれ以外で効き、印刷ではいつも`light:`の側です。固定は`<html>`とその中の島の2段まで読みます。

移行:

- 自分で`dark`クラスを付け外ししていたところは、`data-color-scheme`を`'light'`か`'dark'`に書き換えます。OSの設定に任せるときは属性を消します。
- アプリのCSSで`.dark`を見ていたところは、`[data-color-scheme='dark']`と、固定していないときの`@media (prefers-color-scheme: dark)`の両方を見ます。色なら`light-dark()`で書けば両方に従います。
- ライトだけのサイトは、自分のCSSのレイヤーの外に次を書きます。

```css
:root {
  color-scheme: light;
}
```

- これまでOSに従わせるために書いていた`:root { color-scheme: light dark; }`は要りません。
