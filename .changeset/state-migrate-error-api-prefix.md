---
'@k8ordo/state': major
---

ブラウザで`migrate`が投げたとき、そのエラーをそのまま`reportError`に渡すのをやめ、`useAppState: the migrate of "prefs" threw on the localStorage row k8ordo-state:prefs, which reads as nothing stored and is left as it is`のように、APIの名前とキーと保存した場所を書いたエラーに包むようにしました。`migrate`が投げたものは`cause`に入ります。読めない行を上書きしない`update()`のハンドルも、`update: the migrate of …`のエラーでrejectします。エラー監視で、どの定義のどの値が読めなかったかが分かります。
