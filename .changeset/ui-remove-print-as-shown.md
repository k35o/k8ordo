---
"@k8ordo/ui": major
---

`print-as-shown`クラスを外しました。印刷では、`.dark`の要素はいつもライトの配色に戻ります。色のトークンが`light-dark()`になり、アプリのCSSで`color-scheme`を書き換えれば同じことができるので、やり方を1つにしました。

移行: `print-as-shown`を付けていた要素からクラスを外します。画面の配色のまま刷るには、レイヤーの外のCSSで、印刷のときの`.dark`の`color-scheme`を`dark`に戻します。OSの設定に合わせるときに`:root`の`color-scheme`を上書きするのと同じ書き方です。

```css
@media print {
  .dark {
    color-scheme: dark;
    print-color-adjust: exact;
  }
}
```

`tailwind.css`の`dark:`と`light:`は、印刷ではいつもライトの側になり、この上書きには追従しません。
