---
'@k8ordo/ui': patch
---

`Dialog`、`Drawer`、`CommandPalette`は、背景で押して背景で離したときだけ閉じるようにしました。これまでは中の文字を選んで背景で離したときや、背景で押して中で離したときにも閉じていました。`role="alertdialog"`の`Dialog`は、背景を押しても閉じません。選ぶまで待つ問いだからです。Escapeではこれまでどおり閉じます。
