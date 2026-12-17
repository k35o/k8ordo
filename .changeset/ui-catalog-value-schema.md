---
'@k8ordo/ui': major
---

生成UIのカタログの入力欄に、状態が持てる値のスキーマ`value.schema`を足しました。あわせて、値を確かめる`catalogValueIssues(type, value)`を`@k8ordo/ui/catalog`から出しました。

入力欄の値を形式の状態に結び付けると、最初の値はモデルが書きます。json-renderではspecの`state`、A2UIではデータモデルです。結び付けた値は`catalogPropIssues`の`unresolved`に入れて検査から外すので、型の違う値がそのまま描画に渡っていました。`NumberField`の状態に文字列の`"2"`が入っていると、描画は`value.toFixed is not a function`のエラーになります。値を持つ項目のうち、型の違う値でエラーになるのは次の7つです。

- `NumberField`、`RangeSlider`、`ColorPicker`、`Combobox`
- `CheckboxCard`、`CheckboxGroup`、`MultiCombobox`

`value.schema`は、入力欄の描画が`value`として受け取る型のzodのスキーマです。`TextField`は文字列、`NumberField`は数値か`null`、`CheckboxGroup`は文字列の配列です。確かめるのは値の型だけです。日付の書式や選択肢の値は、`props`のスキーマがモデルの書く値に求めるもので、利用者が入力している途中の値には求めません。

```ts
import { catalog, catalogValueIssues } from '@k8ordo/ui/catalog';

catalog.NumberField.value.schema.safeParse('2').success; // false
catalogValueIssues('NumberField', '2');
// ['NumberField.defaultValue: Invalid input: expected number, received string']
```

`catalogValueIssues`は誤りを英語の文で返します。誤りの位置は値を持つpropで、モデルが値を結び付けた場所です。モデルが書いた状態を検証するときと、入力欄を描く前の両方で呼びます。形式とのつなぎでの使い方は、同梱の`docs/references/generative-ui.md`の「Drawing」と「Checking what a model wrote」に書きました。

`CatalogValue`と`AnyCatalogEntry`の`value`の型にも`schema`が加わります。`schema`は省略できないプロパティです。カタログの項目を読むだけのコードは変わりません。

移行: `CatalogValue`の値や`AnyCatalogEntry`の`value`を自分で作っているところは、`schema`を足してください。足さないと型検査を通りません。
