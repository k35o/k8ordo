---
'@k8ordo/ui': patch
---

右から左の文書で、メニューとポップオーバーが逆向きに出ていたのを直しました。`placement`の`-start`と`-end`は、トリガーの始まりの端と終わりの端に揃えます。右から左の文書では`'bottom-start'`がトリガーの右端に揃い、縦書きで上下に出すときは右端に揃います（`Popover`、`Tooltip`、`DropdownMenu`、`ContextMenu`など）。`DropdownMenu`と`ContextMenu`の項目の文字は始まりの側に寄り、サブメニューは行の終わりの側（右から左なら左）に開きます。サブメニューを開くキーと閉じるキー（ArrowRightとArrowLeft）も入れ替わり、印もその向きを向きます。
