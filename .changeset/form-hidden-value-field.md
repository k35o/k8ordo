---
'@k8ordo/form': minor
---

`form.fields`の欄（`FieldView`）に、その欄が送信に使う名前を持つ`hidden`を足しました。`HiddenValue`には、名前を手で書かずにこれを展開します。

```tsx
<HiddenValue {...form.fields.body.hidden} value={body} />
```

名前を手で書くと、定義に無いパスでも型が通り、`parseForm`が読まない値を送ります。`form.fields`の欄は定義から型が付くので、書き間違いは型エラーになります。
