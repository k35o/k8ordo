---
'@k8ordo/state': minor
---

`UpdateFn`と`StateOf`の型をexportしました。`useAppState`が返す`update`や値を受け取る関数を、自分で型を組み立てずに書けます。`StateOf`は定義が持つ値の型で、`parseCookies`が返す値もこの型です。

```ts
import type { StateOf, UpdateFn } from '@k8ordo/state';

type Props = {
  update: UpdateFn<typeof listState>;
  prefs: StateOf<typeof prefsState>;
};
```
