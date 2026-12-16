---
'@k8ordo/color-scheme': major
---

`<html>`の`dark`クラスをやめ、配色を固定したときだけ`data-color-scheme="light"`か`"dark"`を書くようにしました。固定するのは、訪問者が選んだとき、または`defaultPreference`が`'light'`か`'dark'`のときです。`'system'`のあいだは何も書かず、配色はスタイルシートが`prefers-color-scheme`で決めます。これまではOSの設定に従うときもスクリプトとプロバイダーが`matchMedia`を読んでクラスを付け外ししていたので、JavaScriptが動かない訪問者は常にライトでした。

- インラインスクリプトは`matchMedia`を読まなくなりました。
- `ColorSchemeProvider`は、OSの設定が変わっても`<html>`を書き換えません。`useColorScheme()`の`scheme`は、これまでどおり画面の配色（`'system'`ならOSの答え）を返します。
- `@k8ordo/color-scheme/testing`の`resetColorScheme()`は、`dark`クラスではなく`data-color-scheme`を消します。

移行: スタイルシートの`.dark`を`[data-color-scheme='dark']`に置き換え、固定していないときのために`prefers-color-scheme`も読みます。`@k8ordo/ui`の`styles.css`、`tokens.css`、`tailwind.css`は同じ版で対応しています。

```css
:root {
  color-scheme: light dark;
}
[data-color-scheme='light'] {
  color-scheme: light;
}
[data-color-scheme='dark'] {
  color-scheme: dark;
}
```

テストで`document.documentElement.classList.contains('dark')`を見ていたところは、`document.documentElement.getAttribute('data-color-scheme')`を見ます。OSの設定に従っているあいだは`null`です。
