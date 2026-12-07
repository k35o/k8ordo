---
'@k8ordo/framework': none
---

開発に使うvite-plusを1.9.0に上げました。1.8.0が固定していた`tsrs@7.1.0-beta.tsrs4`はpnpmの`trustPolicy: no-downgrade`で格下げと判定されるため`trustPolicyExclude`で外していましたが、1.9.0が固定する`tsrs@7.1.0-beta.tsrs7`は承認つきの公開に戻ったので、その除外を消しています。公開するパッケージの依存は変えていません。
