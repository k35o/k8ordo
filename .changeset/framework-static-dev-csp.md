---
'@k8ordo/framework': patch
---

静的モードの`vite dev`が送るポリシーの`script-src`が、`'strict-dynamic'`ではなく、ビルドしたページと同じ`'self'`になりました。`'strict-dynamic'`があるとブラウザは`'self'`と`csp`で足したオリジンを見ないので、ビルドでは読み込めるスクリプトが開発中だけ止まり、ビルドで止まるスクリプトが開発中は動くことがありました。
