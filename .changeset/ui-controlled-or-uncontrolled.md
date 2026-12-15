---
'@k8ordo/ui': major
---

値を持つ部品に、制御の値と非制御の初期値を一緒に渡すと、型エラーになるようにしました。これまで次の部品は両方を黙って受け取り、制御の値を使っていました。

- `Pagination`、`Stepper`、`Calendar`、`DatePicker`、`ResizablePanels.Root`、`PromptInput.Root`、`Message.Feedback`: `value`と`defaultValue`
- `Tree`: `selectedId`と`defaultSelectedId`、`expandedIds`と`defaultExpandedIds`

`Select`や`Checkbox`、`Tabs.Root`のように、もとから型で拒んでいた部品と同じ形です。この版で足した`DropdownMenu.RadioGroup`の`value`と`defaultValue`も同じです。制御するときは値だけを、制御しないときは初期値だけを渡します。値を変える`changeAction`や`onChange`の渡し方は変わりません。

移行: 両方を渡しているところは、制御するなら`defaultValue`（`defaultSelectedId`、`defaultExpandedIds`）を、制御しないなら`value`（`selectedId`、`expandedIds`）を消します。
