---
'@k8ordo/router': minor
'@k8ordo/framework': minor
---

保存していない入力が残っているページを離れる前に、ユーザーに確かめる`useConfirmLeave`を足しました。`useConfirmLeave(form.isDirty ? '保存せずに移動しますか？' : null)`のように、聞くことがある間だけ文を渡します。

- リンクと、戻る・進むでのページの切り替えは、渡した文で聞きます。
- タブを閉じるとき、再読み込みするとき、ほかのサイトへ移るときは、ブラウザが決まった文で聞きます。iOSのSafariは聞きません。
- `navigation.navigate()`や、Server Actionの後の`redirect()`のように、コードから移動するときは聞きません。フォームの送信でも聞きません。
- パスの変わらない移動では聞きません。
