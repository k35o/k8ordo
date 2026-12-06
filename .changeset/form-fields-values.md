---
'@k8ordo/form': minor
---

`prepareForm(definition, { values })`で、フォームが始まる値を渡せるようにしました。GETの絞り込みフォームなら、ページの状態の`parseUrl`で読んだリクエストのsearchを、編集フォームなら記録を渡します。値は送信したときと同じ綴りで各欄の既定値になり、JavaScriptが動く前のHTMLにも入ります。

```tsx
<Filters prepared={prepareForm(listForm, { values: listState.parseUrl(search) })} />
```

後の描画で違う値が渡ると、`useForm`がフォームをその値に戻します。リンクでsearchが変わったとき、入力したまま送っていない文字も戻るので、URLに無い値が欄に残りません。同じ値のままの描画では、フォームに触りません。アプリは`defaultValue`や`key`を書く必要がありません。

`password`と`file`の欄に値を渡すとエラーになります。ページに値を書き戻さない欄だからです。
