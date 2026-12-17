---
'@k8ordo/ui': major
---

文字列の値で何も選んでいないことを、どの部品でも`''`で表すようにしました。これまで`null`を使っていた次の3つが変わります。

- `Calendar`の`value`: 日を選んでいない状態は`''`です。`null`は受け取りません。
- `Tree`の`selectedId`と`defaultSelectedId`: 項目を選んでいない状態は`''`です。`defaultSelectedId`の既定値も`''`になりました。
- `Message.Feedback`の`value`と`defaultValue`: 評価していない状態は`''`です。既定値も`''`になりました。押している評価をもう一度押して取り消すと、`changeAction`は`''`を受け取ります。これまでの`onChange`は`null`を受け取っていました。

`Combobox`と`DatePicker`は、もとから`''`でした。この版で足した`DropdownMenu.RadioGroup`も`''`です。

移行: `useState<string | null>(null)`は`useState('')`に、`value === null`の判定は`value === ''`に書き換えます。`Message.Feedback`の`onChange`で`null`を見ていたところは、`changeAction`で`''`を見るようにします。
