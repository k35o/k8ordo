---
'@k8ordo/lint': minor
---

`baseline`プリセットと、`k8ordo/no-limited-availability`ルールを足しました。JavaScriptのグローバルとそのメンバー、JSXで書いたHTMLとSVGの要素と属性、`using`のうち、`web-features`がBaselineのnewly availableと数えていないものを報告します。Baselineの判定は`web-features`（3.50.0以上）のデータから読むので、`baseline`プリセットを使うアプリは`web-features`を入れます。ほかのプリセットだけを使うアプリには要りません。
