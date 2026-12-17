---
'@k8ordo/router': major
---

ページを切り替えるpushとreplaceは、次のページを読み終えてからURLを確定させるようにしました。読み込みのあいだ、アドレスバー・`location`・`navigation.currentEntry`は画面のページのままで、`committed`も解けません。読み込みが失敗したり追い越されたりしたときは、URLも履歴も元のままです。戻る・進むと、同じページの読み直しは、これまでどおり先にURLを確定させます。

- `@k8ordo/router/host`に`redirectTo(url)`と`loadDocument()`を足しました。`useInterceptedNavigation`の`load`は、ページの値の代わりにこれらを返せます。
- `redirectTo(url)`を返すと、URLを確定させる前に同じ履歴の項目のままリダイレクトを追います。続けて追うのは20回までで、それを超えたときや別のoriginのときは、ブラウザに文書として読み込ませます。
- `loadDocument()`を返すと、画面のページのURLから同じpushかreplaceで、ブラウザに文書として読み込ませます。URLは新しい文書が届いたときに変わります。
- `usePendingPathname`は、URLがまだ画面のページを指しているあいだの行き先を返し、追ったリダイレクトの行き先に動きます。
- 読み込み中に戻ると、画面のページを離れて1つ前の項目へ移り、読み込んでいた切り替えは確定しません。

`load`が投げたときに文書を読み直していたホストは、`loadDocument()`を返してください。
