---
'@k8ordo/ui': major
---

生成UIのカタログ（`@k8ordo/ui/catalog`）のpropsを、zodのスキーマから`@k8ordo/field`の宣言に替えました。`@k8ordo/ui`はzodを使わなくなり、peerからも外しました。代わりに`@k8ordo/field`が必須のpeerになります。

```bash
pnpm add @k8ordo/field
```

`catalogPropIssues`を消し、`parseCatalogProps`にまとめました。宣言に合うか、知らないpropが無いか、propどうしが食い違っていないかを全部確かめて、レンダーに渡す`props`か、誤りの一覧`issues`のどちらかを返します。

```diff
-const issues = catalogPropIssues(name, props);
-if (issues.length > 0) return sendBack(issues);
-const drawn = catalog[name].props.parse(props);
+const parsed = parseCatalogProps(name, props);
+if (!parsed.success) return sendBack(parsed.issues);
+const drawn = parsed.props;
```

- `catalog[name].props`は`field.object`の宣言です。`props.shape`は`props.fields`に、`props.safeParse`は`parseCatalogProps`に替えます。`safeParse`は最上位の知らないpropを取り除いていましたが、`parseCatalogProps`は誤りとして返します。取り除いてレンダーするなら、先に`props.fields`にあるキーだけを残します。
- `catalog[name].value.schema`も宣言です。`safeParse`は`catalogValueIssues`に替えます。
- zodのスキーマを受け取る形式（json-render、OpenUI）には、宣言をzodに変えて渡します。`examples/ui-integrations`の`src/to-zod.ts`がその実装です。JSON Schemaを受け取る形式（A2UI）には、`@k8ordo/field/standard`の`toStandardSchema`で渡せます。
- 誤りの文が変わりました。`Invalid input: expected string, received number`は`is not text`になります。誤りの場所と、許すキー、許す値は今までどおり入ります。
- 日付と時刻のpropは、西暦0000年と、秒の小数の4桁以上を断るようになりました。どちらもブラウザの入力欄が受け取らない値です。`props`そのものに空の配列を渡したときも断ります。
- `RangeSlider`の`defaultValue`の型が`[number, number]`から`number[]`になりました。2つでない値は今までどおり断ります。
