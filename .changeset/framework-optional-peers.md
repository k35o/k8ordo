---
'@k8ordo/framework': patch
---

`@k8ordo/state`と`@k8ordo/i18n`を任意のpeerとして宣言しました。frameworkは、ページが`search`にexportした`@k8ordo/state`のページstateの`parseUrl`を呼び、`src/i18n.ts`があると`@k8ordo/i18n`の`Register`を拡張します。これまではどちらもpeerに無く、frameworkと合わない版を入れてもパッケージマネージャーが警告しませんでした。使わないアプリが入れる必要はありません。
