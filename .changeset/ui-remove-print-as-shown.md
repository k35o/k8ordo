---
"@k8ordo/ui": major
---

`print-as-shown`クラスを外しました。印刷では、ダークに固定した要素もいつもライトの配色に戻ります。色のトークンは`light-dark()`なので、アプリのCSSで`color-scheme`を書き換えれば同じことができます。やり方を1つにするため、クラスは消しました。

移行: `print-as-shown`を付けていた要素からクラスを外します。画面の配色のまま刷るには、レイヤーの外のCSSで、印刷のときの`color-scheme`の規則を画面と同じに書き直します。

```css
@media print {
  :root {
    color-scheme: light dark;
    print-color-adjust: exact;
  }

  [data-color-scheme='light'] {
    color-scheme: light;
  }

  [data-color-scheme='dark'] {
    color-scheme: dark;
  }
}
```

`tailwind.css`の`dark:`と`light:`は、印刷ではいつもライトの側になり、この上書きには追従しません。
