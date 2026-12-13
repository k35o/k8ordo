---
'@k8ordo/ui': major
---

`ListBox`を消しました。ボタンから開く一覧で1つを選ぶ部品は、メニューから選ぶ操作とフォームの値を選ぶ欄の2つの役を兼ねていました。選ぶ操作は`DropdownMenu.RadioGroup`、フォームで送る値は`Select`が受け持ちます。

生成UIのカタログからも`ListBox`を消しました。モデルが`ListBox`を書くと、知らない部品として`catalogPropIssues`が報告します。組み込みの文言の`listBoxPlaceholder`も無くなったので、`registerMessages`に渡す辞書からこのキーを消してください。

移行: 操作として選ぶ`ListBox`は、`DropdownMenu.RadioGroup`の`RadioItem`に置き換えます。`onChange`は`changeAction`になり、印の付いた項目を選び直したときは呼ばれません。

```tsx
// これまで
<ListBox label="表示する版" onChange={setVersion} options={versions} value={version} />

// これから
<DropdownMenu.Root>
  <DropdownMenu.Trigger label={`版 ${version}`} />
  <DropdownMenu.Content>
    <DropdownMenu.RadioGroup changeAction={setVersion} label="表示する版" value={version}>
      {versions.map((v) => (
        <DropdownMenu.RadioItem key={v.value} label={v.label} value={v.value} />
      ))}
    </DropdownMenu.RadioGroup>
  </DropdownMenu.Content>
</DropdownMenu.Root>
```

フォームで送る値を選んでいた`ListBox`は、`Select`に置き換えます。
