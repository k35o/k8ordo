---
'@k8ordo/field': major
---

JSONの値の読み取りで、値の欠けと`null`を標準で断るようにしました。`read`と`toStandardSchema`の`validate`、JSON Schema、型がすべて変わります。フォーム、URL、環境変数、パスのパラメータの読み方は変わりません。

キーを省けるのは`field.optional`で包んだ値と`default`のある値だけ、`null`を渡せるのは`field.nullable`で包んだ値と`field.unknown`だけです。`''`、`false`、`[]`、`{}`は値なので通ります。

```ts
const report = field.object({ title: field.string(), tags: field.list(field.string()) });

read(report, { title: '', tags: [] }).issues; // []
read(report, {}).issues; // titleとtagsがvalueMissing（前は[]）
```

書き換えるところは次のとおりです。

**`field.present`を消しました。** 包みを外します。

```diff
 field.object({
-  after: field.present(field.string()),
-  tags: field.present(field.list(field.string())),
+  after: field.string(),
+  tags: field.list(field.string()),
 });
```

**省いてよいキーは`field.optional`で包みます。** 読んだ値は、空の値ではなく`undefined`になります。空の値で続けたいテキスト、真偽値、リストには`default`を付けます。すべてのキーを省けるオブジェクトも、それ自体が欠けていれば断るので、省かせるなら`field.optional`で包みます。

```diff
 field.object({
-  note: field.string(),
-  tags: field.list(field.string()),
+  note: field.optional(field.string()),
+  tags: field.list(field.string(), { default: [] }),
 });
```

**`null`を受け取るなら`field.nullable`で包みます。** `null`は値の欠けの別の書き方ではなくなり、`typeMismatch`で断ります。キーも省けるなら`field.optional(field.nullable(…))`です。

**`field.unknown`の`required`を消しました。** 欠けは標準で断ります。省けるなら`field.optional`で包みます。

```diff
-id: field.unknown({ required: true }),
-body: field.unknown(),
+id: field.unknown(),
+body: field.optional(field.unknown()),
```

**`required: true`は、JSONでは`''`と`false`も断るという意味だけになりました。** 数、日付、`enum`では、フォームと共用しない宣言から外せます。

**`''`も制約で確かめます。** `field.string({ minLength: 3 })`は、`''`を`tooShort`で断ります。`field.optional`で包んでも同じで、送る値が無いならキーを省きます。

**前に保存した値は、新しい`salvage`で読みます。** `read`の今までの寛容な読み方で、値だけを返します。欠けと`null`と読めない値は、`default`か空の値になります。

```diff
-const prefs = read(declaration, stored).value;
+const prefs = salvage(declaration, stored);
```

`toStandardSchema`が返すスキーマの出力の型は、新しい`OutputOf`になりました。`undefined`が付くのは`field.optional`で包んだ値だけです。`field.string({ default: '', minLength: 3 })`のように、JSONの値としては制約に合わない`default`がある宣言を渡すと、`TypeError`で断ります。
