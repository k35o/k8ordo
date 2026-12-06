---
'@k8ordo/form': major
---

欄を`form.fields`から、定義と同じ形で取り出すようにしました。`form.field(path)`と`form.array(path)`はなくなり、欄の名前を文字列で書き直すこともなくなります。

```tsx
const form = useForm(prepared, { state });
const { title, email } = form.fields;

<input {...title.props} />
{title.error && <p>{title.error}</p>}
```

- オブジェクトの欄は、中の欄を持つ入れ子になります（`form.fields.address.city`）。
- 繰り返す行も`form.fields`に入り、`form.fields.items`がそのまま行の一覧（`rows`、`add()`、`canAdd`、`canRemove`、`error`、`errorProps`）です。オブジェクトの行は`row.fields.name`、値1つの行は`row.field`です。
- 定義に無い名前は型のエラーになり、実行時にも`useForm: the form has no field 'titel'`と名前を挙げて投げます。
- 要素に展開するものの名前を`input`から`props`にしました。`<textarea>`や`<select>`にも展開するもので、`form.props`と同じく「要素に展開するもの」です。`parseForm`が欄の描き忘れを知らせるエラーの文も、`with the name from its props`に変わりました。
- サーバーで作る関数を`formFields`から`prepareForm`に、型を`FormFields`から`PreparedForm`にしました。返すものには欄の属性のほかに、ルールと最初の値も入ります。
- `useForm`の引数を`useForm(prepared, { state, checks })`にしました。Server Actionの結果は`state`に、サーバーへの問い合わせは`checks`に、定義と同じ形で渡します（`checks: { slug: checkSlug }`、入れ子の欄なら`{ address: { zip: checkZip } }`）。繰り返す行の中の欄には付けられません。問い合わせはフォームの`onBlur`で走るので、欄の`props`に`onBlur`は入りません。

移行:

- `formFields(definition)`を`prepareForm(definition)`に、`FormFields<typeof form>`を`PreparedForm<typeof form>`にします。Client Componentのpropは`prepared`のように、`form.fields`とぶつからない名前で受け取ります。
- `useForm(fields, state)`を`useForm(prepared, { state })`にします。
- `form.field('title')`を`form.fields.title`に、`form.field('user.email')`を`form.fields.user.email`に、`form.array('items')`を`form.fields.items`に、`row.field('name')`を`row.fields.name`に、`row.field()`を`row.field`にします。
- `{...title.input}`を`{...title.props}`にします。
- `form.field('slug', { check })`を、`useForm(prepared, { checks: { slug: check } })`と`form.fields.slug`にします。型の`CheckedInput`はなくなりました。
