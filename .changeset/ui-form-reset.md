---
'@k8ordo/ui': patch
---

`NumberField`・`Slider`・`Combobox`・`FileField`は、アプリが`onReset`で`preventDefault()`したリセットでは値を戻さなくなりました。これまでは、リセットを取り消しても、`Combobox`の選択と`FileField`のファイルが消え、`NumberField`と`Slider`の`aria-valuenow`が画面の値とずれていました。`form`属性で結んだフォームが欄よりあとに現れたときも、`RangeSlider`と`ColorPicker`を含めてリセットに従います。

リセットで届く欄の`onChange`は、フォームの`onReset`のあとに呼ばれるようになりました（これまでは先でした）。両方で同じ状態を書いているときは、`onChange`の値が残ります。
