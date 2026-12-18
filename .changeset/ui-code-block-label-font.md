---
'@k8ordo/ui': patch
---

`CodeBlock`の上に出す言語名とタイトルの字体を、ほかの等幅の文字と同じ`--font-family-mono`にしました。macOSとWindowsでは見た目が変わらず、Linuxでは`ui-monospace`の代わりに使う字体がほかの部品とそろいます。
