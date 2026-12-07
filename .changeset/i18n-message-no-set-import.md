---
"@k8ordo/i18n": major
---

集合を定義していないところで文言を呼んだときのエラー文が、集合を定義するモジュールをどこでimportするかを案内するようにしました。これまでは`message: no locale set is defined here`で、どこに書けばよいかが分かりませんでした。

- ブラウザでは`text: no locale set is defined in this browser — …`です。最上位のレイアウトが描くClient Component（Next.jsではクライアントのProvider）、テストの`setupFiles`、`.storybook/preview.tsx`を挙げます。
- サーバーでは`text: no locale set is defined on this server — …`です。最上位のレイアウトと、テストの`setupFiles`を挙げます。
