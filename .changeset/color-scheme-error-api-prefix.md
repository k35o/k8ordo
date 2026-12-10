---
'@k8ordo/color-scheme': major
---

`ColorSchemeProvider`の外で`useColorScheme`を呼んだときのエラー文を、`useColorScheme: no <ColorSchemeProvider> above it — put one in the root layout, inside <body>`にしました。開発者に向けたエラー文を、拒んだAPIの名前で始める形にそろえています。エラー文を文字列で照らし合わせているテストは、新しい文に合わせてください。
