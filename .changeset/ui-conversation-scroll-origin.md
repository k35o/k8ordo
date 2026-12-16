---
'@k8ordo/ui': major
---

`Conversation.Messages`のスクロール領域を`flex-direction: column-reverse`にして、スクロールの原点を下端に置きました。サーバーレンダリングしたHTMLの時点で最新のメッセージが見え、JavaScriptが動く前から最下部で開きます。最下部にいる間に新しいメッセージが来たときの追従は、JavaScriptで`scrollTo`を呼ぶのをやめ、ブラウザに任せます。

スクロール領域（`role="log"`）の`scrollTop`の向きが変わります。最下部が`0`で、上にスクロールするほど負の値になります。

移行: `scrollTop`を読んで最下部にいるかを判定していたところは、`Math.abs(scrollTop) < 1`で判定します。上端へスクロールさせていた`scrollTop = 0`は、`scrollTop = -scrollHeight`に書き換えます。
