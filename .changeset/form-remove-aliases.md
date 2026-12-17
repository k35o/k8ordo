---
'@k8ordo/form': major
---

型の`ValidityFlag`と`RuleMessage`をexportから外しました。拒む理由の名前は、宣言と同じ`@k8ordo/field`の`Flag`で表します。`Flag`には、listの項目の数を拒む`tooFew`と`tooMany`が加わっています。`RuleMessage`は、規則の文言として文字か文字を返す関数を受け取る、というだけの型です。

移行: `ValidityFlag`は`import type { Flag } from '@k8ordo/field'`の`Flag`に替えます。理由ごとの文言をすべて並べた型を書いていたところは、`tooFew`と`tooMany`も足します。`RuleMessage`は`string | (() => string)`と書きます。
