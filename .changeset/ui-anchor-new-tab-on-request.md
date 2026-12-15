---
'@k8ordo/ui': major
---

`Anchor`は、`openInNewTab`を渡したときだけ新しいタブで開くようにしました。これまでは`https://`や`//`で始まる別のサイトへのURLを、渡さなくても新しいタブで開いていました。新しいタブを示すアイコンと、読み上げ専用の「新しいタブで開きます」も、`openInNewTab`のときだけ付きます。

```tsx
// これまでと同じく新しいタブで開くには、openInNewTab を渡す
<Anchor href="https://example.com" openInNewTab>
  example.com
</Anchor>
```

`renderAnchor`に渡る`kind`の意味は変わりません。同じタブで開くホストの無いURL（パス、`?…`だけのURL、`mailto:`など）が`'internal'`、ホストのあるURLと`openInNewTab`のリンクが`'external'`で、フレームワークの`Link`に渡せるかを分けるのに使います。

生成UIのカタログの`Anchor`は、モデルが書いた`http(s)`のURLをこれまでどおり新しいタブで開きます。
