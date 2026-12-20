---
'@k8ordo/field': minor
'@k8ordo/state': minor
---

`@k8ordo/field`の`read`を、JSONの値を型どおりに読むものに変えました。数と整数は`number`だけ、真偽値は`true`と`false`だけを受け付け、`'2'`や`'true'`は`typeMismatch`です。値なしは`undefined`と`null`で、`''`はテキスト以外では値なしではなく、受け付けない値です。配列の中の`null`は、その添え字の`typeMismatch`です。

文字列から読む`readText`を足しました。これまでの`read`の文字列の扱い（HTMLの浮動小数点の書き方で数を読む、`'true'`と`'false'`を真偽値にする、テキスト以外の`''`と空の`File`を値なしにする、繰り返しのパラメータの1つ目を読む）は、こちらに移りました。文字列を種類に読んだあとの検査とエラーの理由の名前は、`read`と同じです。URL、フォーム、環境変数、ルートのパラメータは`readText`で読みます。

`@k8ordo/state`の履歴エントリ、`localStorage`、`sessionStorage`、Cookieの値は、JSONとして型どおりに読むようになりました。数のフィールドに文字列の`"2"`が保存されていると、そのフィールドはデフォルト値に戻ります。URLとフラグメントの読み方は変わりません。
