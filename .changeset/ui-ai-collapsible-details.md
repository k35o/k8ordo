---
'@k8ordo/ui': major
---

`Reasoning`と`ToolInvocation`の折りたたみを`<details>`と`<summary>`で描くようにしました。サーバーで描いたページは、JavaScriptが動く前にも見出しを押すと開きます。`ToolInvocation`の承認の問いは、これまでどおり折りたたみの外にあり、閉じたままでも見えます。

開いているかは`<details>`の`open`属性が表し、見出しの`aria-expanded`と`aria-controls`は書かなくなりました。`isOpen`、`defaultOpen`、`onChange`はこれまでどおり使えます。

移行: テストで`getByRole('button', { name })`で見出しを探していたときは、名前の文字（`getByText`）を押してください。開いているかは`<details>`の`open`属性で確かめます。
