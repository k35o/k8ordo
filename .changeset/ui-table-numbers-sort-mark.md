---
'@k8ordo/ui': patch
---

`Table.Cell`と`Table.HeaderCell`を`align="end"`にしたセルで、数字を等幅（`font-variant-numeric: tabular-nums`）で描くようにしました。金額や件数の桁が縦にそろいます。`DataTable`の`align: 'end'`の列も同じです。

`DataTable`で並べ替えられるのにまだ並べ替えていない列に、上下の矢印を薄い色で常に出すようにしました。これまではホバーしたときだけ出ていたので、タッチやキーボードではどの列を並べ替えられるか分かりませんでした。並べ替えた列は、これまでどおり向きの矢印を見出しの色で出します。
