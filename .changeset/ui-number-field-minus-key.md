---
'@k8ordo/ui': patch
---

`NumberField`が負の値を受けるとき、負号のキーがある画面のキーボードを出すようにしました。これまでは`min`によらず`inputmode="decimal"`で、iOSのキーパッドには負号のキーが無いので、負の値を打てませんでした。`min`が0以上なら、これまでどおり数字のキーパッド（`decimal`）を出します。負の値を受けるとき（`min`を渡さないか、`min`が負のとき）は`inputmode="text"`です。`inputMode`を渡せば、ほかのものを選べます。
