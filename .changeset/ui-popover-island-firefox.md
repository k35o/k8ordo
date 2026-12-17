---
'@k8ordo/ui': patch
---

ページの一部だけを縦書きや右から左にしたとき、その中の`DropdownMenu`、`ContextMenu`、`Popover`、`Tooltip`、`DatePicker`のカレンダー、`DataTable`の列の選択が、Firefoxで左右にずれて出る（サブメニューは画面の外に出る）のを直しました。Firefoxは、置き場所を画面ではなくpopoverの親要素の書字方向で決めるので（[Bug 2019601](https://bugzilla.mozilla.org/show_bug.cgi?id=2019601)）、popoverを画面と同じ書字方向の要素で包むようにしました。popoverの要素は、トリガーのすぐ次の兄弟ではなく、その包む要素の子になります。
