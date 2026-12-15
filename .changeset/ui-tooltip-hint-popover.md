---
'@k8ordo/ui': patch
---

`Tooltip`を`popover="hint"`のポップオーバーにしました。ツールチップの外を押すと閉じ、別の`Tooltip`が開くと前の`Tooltip`は閉じます。開いているメニューやポップオーバー、`Dialog`はこれまでどおり閉じません。Escapeで閉じるのは、自前の処理ではなくブラウザが受け持ちます。
