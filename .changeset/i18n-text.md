---
"@k8ordo/i18n": major
---

`message()`と`Message`型、`Variants`型を消し、文言を`text()`で書くようにしました。文言を使う部品の中で、文言1つにつき1回`text({ ja, en })`を呼びます。`text()`は、呼んだ時点のロケールの文をその場で返します。文言を置くモジュールや、文言の名前は要りません。

```tsx
export function CartNotice({ name }: { name: string }) {
  return (
    <p>
      {text({
        ja: `${name}をカートに入れました`,
        en: `Added ${name} to your cart`,
      })}
    </p>
  );
}
```

- 訳には、文字列かReactの要素1つを書きます。リンクを含む文言は、どのロケールも要素で書きます。部品の文言をまとめたオブジェクトや関数は、型エラーになります。
- 登録したロケールの欠けと、登録に無いロケールは、これまでどおり型エラーになります。
- 値は、部品の変数をテンプレートリテラルに書き込みます。日付や数値、複数形は、これまでどおり`locales.dateTimeFormat()`などで書きます。
- `text()`が返すのは文字列か要素なので、Server ComponentからClient Componentへpropsとしてそのまま渡せます。
- `text()`は関数の中で呼びます。モジュールの先頭で呼ぶと、読み込んだ時点のロケールの文で固まります。実行時にはエラーになりません。`@k8ordo/lint`の`i18n`プリセットにある`k8ordo/no-module-level-text`が、そう書いた所を止めます。
- 集合を定義していないところで呼ぶと、ブラウザでは`text: no locale set is defined in this browser — …`、サーバーでは`text: no locale set is defined on this server — …`のエラーになります。ブラウザの文は、集合を定義するモジュールをimportする場所として、最上位のレイアウトが描くClient Component（Next.jsではクライアントのProvider）、テストの`setupFiles`、`.storybook/preview.tsx`を挙げます。サーバーの文は、最上位のレイアウトとテストの`setupFiles`を挙げます。今のロケールの訳が無いときは`text: no text for "fr" in ["ja","en"]`のエラーになります。

移行:

- `message({ ja, en })`で宣言していた文言は、それを使う部品の中の`text({ ja, en })`に移します。2つ以上の部品で使う文言だけを、`text()`を呼ぶ関数にして共有します。
- 値を受け取る文言（`ja: (name) => …`）は、部品の変数を書き込んだテンプレートリテラルにします。
- `Message`型のpropsは`string`型にします。リンクを含む文言も受け取るなら`ReactNode`型です。`label()`のような呼び出しは外します。
- モジュールの先頭に置くデータや、`@k8ordo/form`の規則に渡していた文言は、`() => text({ … })`にします。`@k8ordo/field`の宣言の`messages`にも、同じ形で書きます。
