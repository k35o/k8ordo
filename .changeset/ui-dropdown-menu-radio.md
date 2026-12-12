---
'@k8ordo/ui': minor
---

`DropdownMenu`に、1つを選ぶ項目`DropdownMenu.RadioGroup`と`DropdownMenu.RadioItem`を足しました。表示する版や並び順のように、メニューから値を1つ選ぶ操作に使います。

`RadioItem`は`<button role="menuitemradio">`になり、グループの`value`（または`defaultValue`）と同じ`value`の項目に印が付きます。印の無い項目を選ぶとグループの`changeAction`をその`value`で呼んでメニューを閉じ、印の付いた項目を選ぶとメニューを閉じるだけです。`changeAction`が返したPromiseを待つあいだ、グループは`aria-busy`、項目は`aria-disabled`になり、選んでも何も起きません。`label`はグループの読み上げ用の名前です。

```tsx
<DropdownMenu.Root>
  <DropdownMenu.Trigger label={`版 ${version}`} />
  <DropdownMenu.Content>
    <DropdownMenu.RadioGroup changeAction={setVersion} label="表示する版" value={version}>
      <DropdownMenu.RadioItem label="版 1" value="1" />
      <DropdownMenu.RadioItem label="版 2" value="2" />
    </DropdownMenu.RadioGroup>
  </DropdownMenu.Content>
</DropdownMenu.Root>
```
