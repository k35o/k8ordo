---
'@k8ordo/color-scheme': patch
'@k8ordo/form': patch
'@k8ordo/framework': patch
'@k8ordo/i18n': patch
'@k8ordo/router': patch
'@k8ordo/state': patch
'@k8ordo/ui': patch
---

同梱のドキュメント（`node_modules/@k8ordo/<name>/docs/`）を、この版のAPIに合わせて書き直しました。どのパッケージも、`docs/GUIDE.md`から`docs/references/*.md`のリファレンスへたどれます。リファレンスはexportごとに、シグネチャ、引数、戻り値、振る舞い、投げるエラーの文、例を書きます。`docs/llms.txt`はその索引です。これまでリファレンスが無かった`@k8ordo/color-scheme`、`@k8ordo/form`、`@k8ordo/i18n`、`@k8ordo/router`、`@k8ordo/state`にも足しました。
