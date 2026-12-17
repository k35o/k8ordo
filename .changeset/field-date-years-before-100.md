---
'@k8ordo/field': patch
---

`field.date()`と`field.datetime()`は、0050年のような1〜99年の日付を受け付けます。これまでは実在する日付でも`badInput`にしていて、`<input type="date">`が送れる値をフォームが拒んでいました。`min`と`max`にも書けます。
