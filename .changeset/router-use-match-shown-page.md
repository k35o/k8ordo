---
'@k8ordo/router': major
'@k8ordo/framework': major
---

`useMatch`は、URLではなく、そのコンポーネントが描かれているページのpathnameで答えるようになりました。URLは次のページが画面に出る前に変わり、戻る・進むでは次のページを読み込む前に変わります。これまでは去っていくページが次のURLでもう一度描かれ、そこで`useMatch`が`null`を返していました。

- 値が変わるのは、次のページが画面に出たコミットです。URLが変わったコミットではありません。
- サーバーの描画とhydrateでは、これまでどおり描画しているpathnameを読みます。
- `usePathname`はこれまでどおりURLを読みます。移動先をすぐに示したいリンクは`usePendingPathname`を使います。

移行: 去り際の`null`を避けるために置いていた分岐は消せます。

```tsx
const match = useMatch('/:locale/posts/:id');
// 要らなくなった
if (match === null) return null;
```
