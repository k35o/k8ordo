---
'@k8ordo/framework': major
---

ページは`search`に、`url`の宣言ではなく`@k8ordo/state`のページstateの定義そのものをexportします。frameworkはその`parseUrl`でクエリを読みます。生成するルート表は`@k8ordo/state`から何もimportしなくなり、`@k8ordo/state`を依存に持たないアプリで`search`を拒むこともなくなりました。宣言だけを渡すと、生成した表の型エラーになり、`vite dev`でも`search: a page exports an object as search, …`で止まります。

移行: `export const search = listState.url`は、定義そのものを出す`export { listState as search } from '../../state'`にします。
