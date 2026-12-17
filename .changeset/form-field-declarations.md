---
'@k8ordo/form': major
---

フォームの宣言を、zodのスキーマから`@k8ordo/field`の`field`と`@k8ordo/form`の`defineForm`に替えました。zodはpeerから外れ、代わりに`@k8ordo/field`が必須のpeerになります。`@k8ordo/form`は`field`も`@k8ordo/field`の型もexportしません。フォームが受け取る宣言の型は`FormFieldsDeclaration`です。

```ts
import { field } from '@k8ordo/field';
import { defineForm, sameAs } from '@k8ordo/form';
import { prepareForm, parseForm } from '@k8ordo/form/server';

export const talkForm = defineForm({
  fields: {
    title: field.string({ required: true, maxLength: 80 }),
    email: field.email({ required: true }),
    password: field.password({ required: true, minLength: 8 }),
    confirm: field.password({ required: true }),
    speakers: field.list(
      field.object({ name: field.string({ required: true }) }),
      { min: 1, max: 3 },
    ),
    message: field.string({
      maxLength: 255,
      messages: { tooLong: '255文字を超えています' },
    }),
  },
  rules: [sameAs('confirm', 'password', 'パスワードが一致しません')],
});

prepareForm(talkForm);
parseForm(talkForm, formData);
```

欄の属性、ブラウザが拒むときの文言、サーバーでの読み取りは、この定義1つから作ります。サーバーの読み取りは、ブラウザの制約の検証と同じ判定をします。

- `defineForm`、`sameAs`、`requiredWhen`は、`@k8ordo/form/server`から`@k8ordo/form`に移りました。`@k8ordo/form/server`に残るのは`prepareForm`と`parseForm`、型の`ParseResult`だけで、`FormDefinition`、`Rule`、`DerivedRule`などの型は`@k8ordo/form`からimportします。
- `prepareForm`と`parseForm`は、`defineForm`の定義だけを受けます。スキーマを直接渡す書き方はなくなりました。
- GETのフォームは、page stateのurlの宣言をそのまま欄にします（`defineForm({ fields: listState.url })`）。stateと同じ宣言を読むので、フォームが送る値とstateが読む値がずれません。urlの宣言に書いた`messages`は、フォームが出します。
- 既定値が`true`の`boolean`は受け付けません。チェックの外れた箱は何も送らず既定値に読まれるので、`false`を送れないからです。そう書いた宣言は型エラーになり、`defineForm`も欄の名前を挙げて投げます。行の中の`list`、`list`の`list`、`.`や`[`、`]`を含むキーも、送れない形として`defineForm`が名前を挙げて拒みます。
- 種類は`string`、`email`、`url`、`tel`、`password`、`number`、`integer`、`boolean`、`enum`、`date`、`time`、`datetime`、`file`、`list`、`object`です。enumのlistはチェックボックスの組、それ以外のlistは繰り返しの行になります。
- 文言は、拒む理由ごとに日本語と英語を組み込みで持ち、zodの文言は使いません。`@k8ordo/i18n`があれば今のロケールで、無ければ日本語で出します。欄ごとに`messages`で差し替え、ほかの言語は新しい入口`@k8ordo/form/i18n`の`registerMessages(locale, messages)`で足します。`locale`の型は`@k8ordo/i18n`の`RegisteredLocale`で、BCP 47のタグでない値は`registerMessages: "en_US" is not a BCP 47 language tag`のエラーになります。`@k8ordo/i18n`は任意のpeerで、formは型だけを読みます。
- 真偽の欄は、チェックすると`true`を送るチェックボックスです。独自の綴り（`z.stringbool({ truthy: ['yes'] })`）はありません。
- `FormFields`の`dropped`と型の`DroppedCheck`、`StringCheckboxInput`、`ObjectSchema`はなくなりました。`parseForm`が`formError`を返すこともなくなりました（項目をまたぐ`refine`が無いため）。

移行:

- スキーマを`defineForm({ fields: { … } })`に替え、`prepareForm`と`parseForm`にはその定義を渡します。4.0.0の`defineForm(schema, rules)`は`defineForm({ fields, rules })`です。
- `defineForm`、`sameAs`、`requiredWhen`と型のimportを、`@k8ordo/form/server`から`@k8ordo/form`に替えます。
- `z.string().min(1)`は`field.string({ required: true })`、`z.coerce.number().int()`は`field.integer({ required: true })`、`z.array(z.object({ … }))`は`field.list(field.object({ … }))`です。`.optional()`の付いた数や選択肢は、`required`を外します。
- zodの`{ error: … }`で書いていた文言は、その欄の`messages`に、拒む理由（`valueMissing`、`tooLong`など）ごとに書きます。
- 項目をまたぐ`refine`は、`sameAs`か`requiredWhen`で書けるものはルールに、書けないものはServer Actionの中で確かめてください。
- 英語で表示するアプリは、`@k8ordo/i18n`を入れて`en`だけの集合を定義します（`defineLocales({ locales: { en: { timeZone: 'UTC' } } })`）。
