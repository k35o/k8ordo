---
'@k8ordo/framework': patch
---

`src/i18n.ts`が`locales`を名前でexportしていないときの警告の文を、`… so @k8ordo/i18n's Register is not generated and no text() call compiles — …`にしました。`@k8ordo/i18n`が、`Register`の無いときにすべての`text()`を型エラーにするようになったためです。これまでの文は「ロケールが欠けた文言も通る」と言っていました。

ガイドにも、`.k8ordo/`を生成していないときや、tsconfigの`include`から漏れているときに出る型エラーを書きました。パターンは`no route table is registered`、文言は`no locale set is registered`、`env`から読む名前は`no server declaration is registered`の型エラーになります。
