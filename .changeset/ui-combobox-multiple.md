---
'@k8ordo/ui': minor
---

`Combobox`に`multiple`を足しました。付けると候補をいくつでも選べて、選んだ候補は入力欄の前にタグで並びます。値と`changeAction`の引数は、選んだ順の`string[]`です。選んである候補をもう一度選ぶと外れます。タグはそれぞれのボタンで外せて、まとめて外すボタンもあります。何も入力していない欄で`Backspace`を押すと、最後のタグが外れます。`name`を渡すと、見えない`<select multiple>`で選んだ値を1つずつ送ります。

```tsx
<Combobox aria-label="Tags" multiple name="tags" options={tags} />
```

`search`で見つけて選んだ候補は、次の検索で一覧から消えてもタグに表示名が残ります。組み込みの文言に、タグを外すボタンの`comboboxRemoveTag`と、まとめて外すボタンの`comboboxClear`が加わりました。
