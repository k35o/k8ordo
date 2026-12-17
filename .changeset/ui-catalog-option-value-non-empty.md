---
'@k8ordo/ui': major
---

生成UIのカタログで、選択肢の`value`に空文字を書けなくしました。空文字は、選ぶ欄が何も選んでいないときに持つ値です。選択肢が同じ値を持つと、`press`を受け取ったアプリは「何も選んでいない」と「その選択肢を選んだ」を見分けられません。

`value`が空文字の選択肢を持つspecは、検査を通らず、描かれなくなります。対象は選択肢を持つ7つの項目です。

- 1つを選ぶ欄：`Select`、`Radio`、`RadioCard`、`Combobox`
- 複数を選ぶ欄：`CheckboxGroup`、`CheckboxCard`、`MultiCombobox`

```ts
catalogPropIssues('Select', {
  name: 'plan',
  label: 'プラン',
  options: [
    { value: '', label: '選択してください' },
    { value: 'pro', label: 'プロ' },
  ],
});
// ['Select.options.0.value: Expected a non-empty value: an empty string stands for no choice, which a Select offers with placeholder']

catalogPropIssues('Select', {
  name: 'plan',
  label: 'プラン',
  options: [{ value: 'pro', label: 'プロ' }],
  placeholder: '選択してください',
});
// []
```

各項目の`props`のスキーマをJSON Schemaにすると、選択肢の`value`に`minLength: 1`が出ます。

移行: `Select`の先頭に`{ value: '', label: '選択してください' }`を置いて未選択を表していたspecは、`placeholder`に書き換えてください。ほかの項目では、空文字の選択肢を消してください。`defaultValue`を書かなければ、何も選んでいない状態から始まります。
