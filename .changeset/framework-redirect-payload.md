---
'@k8ordo/framework': major
---

ページを切り替えるpushとreplaceが`redirect.ts`やガードの`redirect()`に当たったとき、文書を読み込まずに、URLを確定させる前にリダイレクトを追うようにしました。戻る・進むでは、これまでどおり文書を読み込みます。

- server modeでは、ペイロードの要求への`redirect.ts`とガードの`redirect()`の答えを、`200`と行き先を名指すペイロードにしました。`location`ヘッダーは付けず、ガードが書いたcookieとヘッダーはそのまま送ります。
- static modeのビルドは、`redirect.ts`のページの横に、行き先を名指す`index.rsc`も書きます。`_redirects`とVercelの出力は、そのペイロードをシェルに回しません。`redirect.ts`のペイロードの位置に`route.ts`を置くと、ビルドが拒みます。

ペイロードの要求に`303`や`307`が返ることを確かめていたテストは、新しい答えに合わせてください。
