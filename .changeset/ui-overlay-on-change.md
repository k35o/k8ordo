---
'@k8ordo/ui': major
---

`Dialog`、`Drawer`、`CommandPalette`の`onClose`を`onChange`にしました。`Popover`や`Accordion.Item`と同じく、開閉を`onChange(isOpen)`で知らせます。

閉じたときは`false`で、起動ボタンや`<dialog>`の`showModal()`で開いたときは`true`で呼びます。`isOpen`を変えたときは呼びません。閉じたことは`<dialog>`が閉じるその場で知らせます。これまでは、閉じた後のタスクで届く`close`イベントで`onClose`を呼んでいました。`onChange`の中で`<dialog>`の`open`を読むと、まだ`true`です。

`<Activity>`で隠れたときも呼びません。これまでは隠れたことを閉じる操作として`onClose`に知らせていたので、`onClose`で`isOpen`を`false`にするダイアログは、表示し直しても閉じたままでした。開いたダイアログは、これまでどおり隠れるときにトップレイヤーから外れます。見えないダイアログの後ろで、ページが操作できないまま残ることはありません。`<Activity>`がまた表示すると、`isOpen`のとおりに開き直します。`isOpen`を渡していないときは、隠れる前に開いていれば開き直します。

移行: `onClose={() => setOpen(false)}`は`onChange={setOpen}`に書き換えます。閉じたときだけ処理するなら、`onChange={(isOpen) => { if (!isOpen) … }}`と書きます。隠れるときに`key`を変えて作り直したり、`useLayoutEffect`の後始末で`isOpen`を`false`にしたりして閉じている場合は、その処理を消せます。
