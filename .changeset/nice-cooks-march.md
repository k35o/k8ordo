---
"@k8ordo/ui": patch
---

`Calendar`の日付の計算を`Temporal.PlainDate`に置き換えました。表示と操作は変わりません。

今日の日付は`Temporal.Now`から読むようになりました。テストで今日を固定するときは、`Date`だけでなく`Temporal.Now`も固定してください。Vitestの`vi.useFakeTimers()`とPlaywrightの`page.clock`は、既定で両方を固定します。
