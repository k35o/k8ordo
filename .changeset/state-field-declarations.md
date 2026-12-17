---
'@k8ordo/state': major
---

値の宣言を、zodのスキーマから`@k8ordo/field`の`field`に替えました。zodはpeerから外れ、代わりに`@k8ordo/field`が必須のpeerになります。`@k8ordo/state`は`field`も`@k8ordo/field`の型もexportしません。

```ts
import { field } from '@k8ordo/field';
import { definePageState, defineLocalState } from '@k8ordo/state';

export const listState = definePageState('product-list', {
  url: {
    q: field.string(),
    page: field.integer({ min: 1, default: 1 }),
    tags: field.list(field.enum(['sale', 'new'])),
  },
  entry: { expanded: field.list(field.string()) },
});

export const prefsState = defineLocalState('prefs', {
  fields: { view: field.enum(['grid', 'table'], { default: 'grid' }) },
  version: 2,
  migrate: (old) => ({ view: old.layout }),
});
```

宣言から値の型を作り、URLやストレージから読むときの検証と、URLへの書き戻しはstateの中で行います。ブラウザに届く量は、`zod/mini`で書いた4項目のURLの定義で、gzipの10,636バイトから5,616バイトになりました（reactを除く）。

- 値の種類は`string`、`email`、`url`、`tel`、`number`、`integer`、`boolean`、`enum`、`date`、`time`、`datetime`、`list`、`object`です。制約の名前はHTMLの属性と同じ`min`、`max`、`step`、`minLength`、`maxLength`、`pattern`です。
- `field.password()`と`field.file()`、`required`は受け付けません。`messages`は`url`だけで受け付け、urlの宣言を欄にしたGETフォームがその文言を出します。どれも、そう書いた宣言は型エラーになり、型を通らずに渡すと定義を作った時点で置き場所と欄の名前を挙げて投げます。
- 値が無いときは`default`を、無ければ種類の空の値を読みます。文字は`''`、真偽は`false`、listは`[]`、それ以外は`undefined`です。`.default()`や`.optional()`を付け忘れて定義がエラーになることはなくなりました。
- 真偽はURLに`true`と`false`だけで書きます。`z.stringbool({ truthy: ['yes'] })`のような独自の綴りはありません。
- 日付は`Date`ではなく`'YYYY-MM-DD'`の文字です。`time`は`HH:MM`、`datetime`は`YYYY-MM-DDTHH:MM`です。
- 数は、HTMLの数の入力欄が送る綴りだけを読みます。`0x10`や` 2`、`Infinity`は既定値に戻ります。
- listは、読めない要素だけを落とします。zodでは配列全体が既定値に戻っていました。
- `refine`、`transform`、union、nullableに当たるものはありません。項目をまたぐ組み合わせは、読んだあとでアプリが直してください。
- エラー文は、拒んだAPIの名前で始まります（`definePageState: url field "tags" is a list with a default — …`、`update: "list" has no field "x"`）。

移行:

- `z.object({ … })`を、置き場所のキーの下に`field`で書いた項目の並びに替えます。`url`、`entry`、`hash`はそのまま、localとsessionとCookieは`{ fields }`の中に書きます。
- `defineLocalState(key, schema, { version, migrate })`と`defineCookieState(key, schema, { version, migrate })`は、`defineLocalState(key, { fields, version, migrate })`にします。`defineSessionState(key, schema)`は`defineSessionState(key, { fields })`、`defineMemoryState(key, initial)`は`defineMemoryState(key, { initial })`です。
- 定義の`schema`は`fields`になりました。値の型は`OutputOf<typeof listState.url>`の代わりに、`@k8ordo/field`の`ValuesOf<typeof listState.url>`で書きます。型の`OutputOf`と`StateSchema`はなくなり、置き場所が受け取る宣言の型は`UrlFields`、`StoredFields`、`HashField`になりました。
- URLのlistに既定値は付けられません。空のlistと、パラメータが無いことは、同じURLだからです。
