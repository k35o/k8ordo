---
"@k8ordo/ui": patch
---

`Carousel`の送りボタン、`Pagination`の最初と最後のページの送りボタン、`PromptInput.Submit`の空のときの送信、`Calendar`の`min`・`max`の外へ出る月送りを、ネイティブの`disabled`ではなく`aria-disabled`で無効にしました。押せないボタンもタブ順に残り、押されても何もしません。

Firefoxは再読み込みのとき、読み込み後に有効になったボタンを、hydrateの前に有効へ戻します。サーバーで描く`Carousel`、`Pagination`、`PromptInput`では、サーバーが`disabled`で送ったボタンがそこでサーバーのHTMLと食い違い、Reactは属性の食い違いを直さないので、無効のはずのボタンがネイティブのdisabledを失ったまま残ることがありました。押しても何も起きませんが、タブで止まり、`PromptInput.Submit`は押せる見た目になりました。開発中は「A tree hydrated but some attributes of the server rendered HTML didn't match」と警告が出ていました。

最後まで送るなどしてボタンが押せなくなると、押したボタンからフォーカスが外れていました。今はボタンにフォーカスが残ります。

移行: テストで`toBeDisabled()`を使ってこれらのボタンを確かめていた場合は、`toHaveAttribute('aria-disabled', 'true')`で確かめてください。
