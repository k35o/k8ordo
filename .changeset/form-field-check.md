---
'@k8ordo/form': major
---

`useAsyncCheck`をなくし、サーバーへの問い合わせを`useForm`の`checks`で、欄ごとに付けるようにしました。結果を表示するために`revalidate`を渡す必要はありません。問い合わせ中かどうかは、その欄の`isChecking`で読みます。

```tsx
const form = useForm(prepared, { checks: { slug: checkSlugAvailable } });
const { slug } = form.fields;

<input {...slug.props} />
<button disabled={slug.isChecking} type="submit">保存</button>
```

`checks`は定義と同じ形で渡します（`checks: { slug: checkSlug }`、入れ子の欄なら`{ address: { zip: checkZip } }`）。繰り返す行の中の欄には付けられません。

問い合わせはフォームの`onBlur`で走るので、欄の`props`に足すものはありません。入力欄から離れたときに問い合わせ、後から届いた古い値の結果は使わず、空にして離れると前の結果を消すのは、これまでと同じです。

`check`が失敗したときは、投げられたものを`reportError`で報告します。Safariでも`window`の`error`イベントの`error`に投げられたものがそのまま入り、`Script error.`という中身の無い報告にはなりません。

移行: `const taken = useAsyncCheck(check, form.revalidate)`と`{...taken.props}`を消し、`useForm(prepared, { checks: { slug: check } })`にします。`taken.isChecking`は`form.fields.slug.isChecking`です。型の`AsyncCheck`は無くなり、関数の型は`FieldCheck`です。
