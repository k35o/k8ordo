---
'@k8ordo/ui': major
---

`Pagination`を、ほかの部品と同じく`value`と`defaultValue`で使う形にしました。`currentPage`は`value`になり、ページを変える処理（この版で`onChange`から`changeAction`になりました）は省けるようになりました。`value`を渡さないときは、部品が自分でページを持ちます。ページは1から数えます。

生成UIのカタログの`Pagination`も、値を持つpropを`defaultPage`から`defaultValue`にしました。

移行: `currentPage={page}`は`value={page}`に書き換えます。カタログのspecは、`defaultPage`を`defaultValue`に書き換えます。
