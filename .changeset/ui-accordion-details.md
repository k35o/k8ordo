---
'@k8ordo/ui': major
---

`Accordion`を`<details>`と`<summary>`で描くようにしました。項目の開け閉めをブラウザ自身が行うので、サーバーで描いたページは、JavaScriptが読み込まれる前にも、JavaScriptが動かない環境でも開きます。ページ内検索で見つかった語が閉じた項目の中にあれば、ブラウザがその項目を開きます。

`Accordion.Item`が`<details>`、`Accordion.Button`が`<summary>`になり、`level`の見出しは`<summary>`の中に描きます。これまでは見出しの中に`<button>`を描いていました。開いているかは`<details>`の`open`属性が表し、`<summary>`の`aria-expanded`と`aria-controls`は書かなくなりました。

`isOpen`、`defaultOpen`、`onChange`はこれまでどおり使えます。`isOpen`で制御した項目は、押しても親が`isOpen`を変えるまで開け閉めしません。

移行: テストで`getByRole('button', { name })`で`Accordion.Button`を探していたときは、見出し（`getByRole('heading', { name })`）を押してください。開いているかは`aria-expanded`ではなく、`<details>`の`open`属性で確かめます。
