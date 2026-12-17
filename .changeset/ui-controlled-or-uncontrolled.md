---
'@k8ordo/ui': major
---

値や開閉の状態を持つ部品に、制御の値と非制御の初期値を一緒に渡すと、型エラーになるようにしました。これまで次の部品は両方を黙って受け取り、制御の値を使っていました。

- `Select`、`Pagination`、`Stepper`、`Calendar`、`DatePicker`、`ResizablePanels.Root`、`PromptInput.Root`、`Message.Feedback`: `value`と`defaultValue`
- `Tree`: `selectedId`と`defaultSelectedId`、`expandedIds`と`defaultExpandedIds`
- `Dialog`、`Drawer`、`Popover.Root`、`Tooltip.Root`、`DropdownMenu.Root`、`ContextMenu.Root`、`CommandPalette`、`Accordion.Item`、`Reasoning`、`ToolInvocation`: `isOpen`と`defaultOpen`

`Checkbox`や`Tabs.Root`のように、もとから型で拒んでいた部品と同じ形です。この版で足した`DropdownMenu.RadioGroup`の`value`と`defaultValue`も同じです。制御するときは値だけを、制御しないときは初期値だけを渡します。値や開閉を変える`changeAction`や`onChange`の渡し方は変わりません。ただし`Select`は、`Checkbox`や`Radio`と同じく、`value`を渡すときは`changeAction`も渡します。

移行: 両方を渡しているところは、制御するなら`defaultValue`（`defaultSelectedId`、`defaultExpandedIds`、`defaultOpen`）を、制御しないなら`value`（`selectedId`、`expandedIds`、`isOpen`）を消してください。`value`を渡す`Select`には、`changeAction`も渡してください。
