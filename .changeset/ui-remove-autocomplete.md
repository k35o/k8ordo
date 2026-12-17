---
'@k8ordo/ui': major
---

`Autocomplete`を消しました。複数を選ぶ欄は`Combobox`の`multiple`が受け持ちます。2つの部品はほとんど同じ動きを別々に持っていて、大文字と小文字の扱い、閉じ方、`Alt+↓`の有無がずれていました。`Combobox`にまとめたので、複数を選ぶ欄でも打った文字をロケールに合わせて大文字と小文字を区別せずに絞り込み、`search`でサーバーに問い合わせられます。`id`は必須ではなくなりました。

組み込みの文言から`autocompletePlaceholder`、`autocompleteRemoveTag`、`autocompleteClear`、`autocompleteEmpty`を消しました。`registerMessages`に渡す辞書からこれらのキーを消し、タグを外すボタンの文言は`comboboxRemoveTag`と`comboboxClear`に移してください。`Combobox`には既定の`placeholder`がないので、案内を出していた欄は`placeholder`を渡します。

生成UIのカタログの`Autocomplete`は`MultiCombobox`になり、`multiple`を付けた`Combobox`で描きます。propsと値はこれまでと同じです。

移行: `Autocomplete`は`multiple`を付けた`Combobox`に書き換えます。値が変わったときの`onChange`は、ほかの選ぶ欄と同じく`changeAction`になります。カタログのspecは、`Autocomplete`を`MultiCombobox`に書き換えます。

```tsx
// これまで
<Autocomplete id="tags" options={tags} value={value} onChange={setValue} />

// これから
<Combobox id="tags" multiple options={tags} value={value} changeAction={setValue} />
```
