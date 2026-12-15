---
'@k8ordo/ui': major
---

`Code`の色見本は、`previewColors`を渡したときだけ付くようにしました。これまでは中の文字に色の値を見つけると、いつも見本を付けていたので、`red`や`teal`のような単語を書いただけで見本が付いていました。

```tsx
// これまでと同じく色見本を付けるには、previewColors を渡す
<Code previewColors>{`color: #ff0080;`}</Code>
```

あわせて、色の値として`oklch()`、`oklab()`、`lab()`、`lch()`、`hwb()`、`color()`のCSS Color 4の関数と、不透明度を含む4桁と8桁のHEX（`#f08c`、`#ff008080`）も拾うようにしました。判定はこれまでどおりサーバーで行うので、`Code`はServer Componentのままで、見本は最初のHTMLに入ります。

生成UIのカタログの`Code`にも、省略できる`previewColors`を足しました。
