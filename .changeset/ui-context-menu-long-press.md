---
'@k8ordo/ui': minor
---

`ContextMenu`を、タッチやペンで0.5秒長押しした位置にも開くようにしました。iPhoneのSafariは長押しで`contextmenu`を出さないので、これまでは開けませんでした。押した点から10px動くか、指を離すか、スクロールなどでブラウザが取り消すと開きません。Androidのように長押しで`contextmenu`も届くブラウザでは、先に来たほうで1回だけ開きます。押している間は領域に`user-select: none`を当て、長押しで文字が選ばれないようにします。リンクや画像の上の長押しは、iOSが自分のメニューを出すので開きません。

`ContextMenu.Trigger`の`renderItem`に渡すpropsに、`onPointerDown`、`onPointerMove`、`onPointerUp`、`onPointerCancel`を足しました。型は`ContextMenuTriggerProps`として公開しています。propsを`{...props}`で要素に広げていれば、変える所はありません。`onContextMenu`だけを取り出して渡していたときは、長押しで開くように4つも渡してください。
