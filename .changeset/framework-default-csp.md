---
'@k8ordo/framework': major
---

フレームワークが、どちらのモードでもすべてのページにContent-Security-Policyを書くようになりました。許すのはフレームワーク自身が書くスクリプトだけで、アプリは`framework()`の`csp`でソースを足します。

```
# serverモード（ヘッダー）
script-src 'nonce-…' 'strict-dynamic'; object-src 'none'; base-uri 'none'

# staticモード（各ページの<meta>）
script-src 'self' 'sha256-…'; object-src 'none'; base-uri 'none'
```

- `csp`は両モードで使えます。ディレクティブごとにソースの配列を渡すと、フレームワークのポリシーにディレクティブごとに重ねます。フレームワークのソースは外せません。
- staticモードで`<head>`を書かないレイアウトのページには、フレームワークが`<html>`の直後に`<head>`を開いてポリシーを書きます。これまでは`csp`を渡すとビルドがエラーにしていました。
- スタイルは絞りません。`style`属性はそのまま効きます。`csp`で`style-src`などを足したときは、フレームワークの`<style>`をnonceかハッシュで許します。
- `vite dev`では`'unsafe-eval'`も許し、アプリがスタイルを絞っていれば`'unsafe-inline'`も足します。staticモードの`vite dev`も、ヘッダーでnonceのポリシーを送ります。
- serverモードで`responseHeaders()`に`Content-Security-Policy`を書くと、`framework({ csp })`を案内するエラーになります。
- ソースでない値やディレクティブ名でない名前は、設定を読んだ時点で`framework() cannot add the "csp" it was given to the page's Content-Security-Policy:`のエラーになります。staticモードでは、`<meta>`に書けない`frame-ancestors`などと`'strict-dynamic'`もこれまでどおり拒みます。

移行: serverモードの`guard.ts`でポリシーを書いていたら消し、`nonce()`と`'strict-dynamic'`、`object-src`、`base-uri`、開発時の`'unsafe-eval'`のほかに足していたソースを`csp`に移します。staticモードの`csp`からは、`script-src`の`'self'`と`object-src 'none'`、`base-uri 'none'`を外せます。
