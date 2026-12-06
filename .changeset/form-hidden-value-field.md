---
'@k8ordo/form': major
---

`HiddenValue`の名前を、`form.fields`の欄が持つ`hidden`から渡すようにしました。`FieldView`に、その欄が送信に使う名前を持つ`hidden`が増えています。

```tsx
<HiddenValue {...form.fields.body.hidden} value={body} />
```

名前を手で書くと、定義に無いパスでも型が通り、`parseForm`が読まない値を送っていました。`form.fields`の欄は定義から型が付くので、書き間違いは型エラーになります。

移行: `<HiddenValue name="body" value={body} />`を`<HiddenValue {...form.fields.body.hidden} value={body} />`にします。
