---
"@k8ordo/ui": patch
---

サーバーが描くHTMLに`style`属性を書かないようにしました。`style-src`でスタイルを制限したページでは、ブラウザがHTMLの`style`属性を無視し、hydrateしてもReactは書き直さないため、次の見た目が崩れていました。

- `Progress`、`Slider`、`RangeSlider`の塗り
- `ColorPicker`の見本と溝、`Code`の色の見本
- `Tree`の字下げ、`ResizablePanels`の大きさ
- `Tabs`の選択の印、`Combobox`の一覧の位置と幅
- `Popover`とそれを使う部品（`DropdownMenu`、`Tooltip`など）、`ContextMenu`の位置
- `CodeBlock`のトークンの色と注記の字下げ

値は`data-*`属性（`Progress`は`aria-valuenow`、`Tree`は`aria-level`）に書き、CSSの`attr()`で読みます。anchorの名前は部品ごとに決まった名前を`anchor-scope`で閉じ、`useId`から作った名前は書きません。これらの部品のために`style-src`へ`'unsafe-inline'`や`style-src-attr`を足す必要はありません。`Response`は、描画するstreamdownが`style`属性を書くので対象外です。
