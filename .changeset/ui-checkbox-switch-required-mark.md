---
'@k8ordo/ui': minor
---

`Checkbox`と`Switch`が、`required`のときにラベルの後ろへ必須の印を描くようになりました。これまでは入力に`required`属性を付けるだけで、画面には何も出ませんでした。`FormControl`で包む入力欄には印が出るので、同じフォームに並べると、この2つだけ必須かどうかを見分けられませんでした。

```tsx
<Checkbox label="規約に同意する" required />
<Switch label="2要素認証" required />
```

印は`FormControl`が描くものと同じ文言と色です。文言は組み込みの`required`で、日本語では「必須」です。入力の`required`属性が必須を読み上げるので、印は`aria-hidden`にしていて、アクセシブルな名前はラベルだけのままです。ラベルを描かない`Checkbox`（`labelHidden`）と、`label`が空の`Switch`には印を描きません。

`@k8ordo/form`の`prepareForm`は、チェックしないと通らない宣言（`field.boolean({ required: true })`）の欄に`required`を出します。その`props`を展開している`Checkbox`には、印が出るようになります。

生成UIのカタログの`Checkbox`と`Switch`も、`required: true`で印を描きます。

あわせて、必須の印が途中で折り返さないようにしました。`FormControl`のラベルが長くて折り返すと、「必須」が1文字ずつに分かれていました。
