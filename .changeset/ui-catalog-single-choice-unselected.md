---
'@k8ordo/ui': major
---

生成UIのカタログの`Radio`と`RadioCard`は、`defaultValue`を書かなければ何も選んでいない状態から始まるようになりました。これまでは先頭の選択肢を選んだ状態で描いていました。

`defaultValue`を書いていない`Radio`と`RadioCard`は、描かれる画面と伝わる値が変わります。`value.initial(props)`は、先頭の選択肢の値ではなく空文字を返し、どの選択肢も選ばれません。

```ts
const props = {
  name: 'size',
  label: 'サイズ',
  options: [
    { value: 's', label: 'S' },
    { value: 'm', label: 'M' },
  ],
};

catalog.Radio.value.initial(props); // ''（4.0.0では's'）
catalog.Radio.value.initial({ ...props, defaultValue: 's' }); // 's'
```

コンポーネントの`Radio`と`RadioCard`は、もとから`defaultValue`が無ければ何も選びません。先頭から始めていたのはカタログだけでした。カタログでは利用者が選ぶ前から値を持っていたので、`press`を受け取ったアプリは「先頭を選んだ」と「触っていない」を見分けられませんでした。これからは、空文字が「まだ選んでいない」を表します。

`Select`は変わりません。`<select>`はいつもどれかの選択肢を見せるので、`placeholder`を書かないかぎり先頭の選択肢から始まります。

移行: 先頭を選んだ状態から始めるには、`defaultValue`に先頭の選択肢の値を書いてください。
