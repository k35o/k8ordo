---
'@k8ordo/ui': major
---

1回の操作で値が決まる部品の`onChange`を`changeAction`にしました。`Switch`、`Checkbox`、`CheckboxGroup`、`CheckboxCard`、`Radio`、`RadioCard`、`Select`、`Combobox`、`DatePicker`、`Calendar`、`Tabs.Root`、`Pagination`、`Stepper`、`Tree`の選択、`Message.Feedback`が対象です。`DataTable`は`onSortChange`を`sortChangeAction`に、`onSelectedIdsChange`を`selectedIdsChangeAction`にしました。

`changeAction`は新しい値だけを受け取り、transitionの中で呼ばれます。部品は選んだ値をすぐに見せ（`useOptimistic`）、返したPromiseを待つ間は`aria-busy`を立てて次の変更を受け付けません。Promiseを返さなければ待ちません。throwすると値は元に戻り、エラーは最寄りのError Boundaryに届きます。Server Actionもそのまま渡せます。

打鍵やドラッグで値が流れ続ける部品（`TextField`、`Slider`、`ColorPicker`など）と、開いた、閉じたの知らせ（`Dialog`などの`onChange(isOpen)`）、`Tree`の`onExpandedIdsChange`、`DataTable`の`onHiddenColumnIdsChange`は変わりません。`Select`は値を1つ選ぶ部品として、`multiple`を受け取らなくなりました。生成UIのカタログの描画も`changeAction`で値を書きます。

移行: `onChange={setValue}`は`changeAction={setValue}`に書き換えます。`Checkbox`、`Switch`、`Radio`、`Select`が渡していたイベントは渡らないので、値だけを受け取る形にします（`Select`は`event.target.value`ではなく値そのもの）。フォームの中の欄は送信が値を運ぶので、`changeAction`を付けずに非制御のまま使います。
