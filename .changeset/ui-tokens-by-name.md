---
'@k8ordo/ui': major
---

`@k8ordo/ui/tokens`の形を、DTCGのresolver文書から、トークンの名前で引けるオブジェクトに替えました。

```diff
 import { tokens } from '@k8ordo/ui/tokens';

-const root = tokens.resolutionOrder.find((entry) => entry.name === ':root');
-root.sources[0]['color-fg-base']; // { $type: 'color', $value: '{gray-900}' }
+tokens['color-fg-base'];
+// {
+//   value: 'var(--gray-900)',
+//   dark: 'var(--gray-50)',
+//   contrastMore: 'var(--gray-950)',
+//   contrastMoreDark: 'var(--white)',
+// }
```

- 値は`tokens.css`に書いてあるCSSのままです。`{ value: 0.25, unit: 'rem' }`のような構造では入りません。
- 色は`var(--gray-900)`のようにパレットを指します。その先の値は`tokens['gray-900'].value`で引けます。
- `dark`はダークの値、`contrastMore`は`prefers-contrast: more`の値、`contrastMoreDark`は両方のときの値です。`tokens.css`にその値の宣言があるトークンにだけ入ります。
- トークンの名前は型にも入るので、無い名前は型エラーになります。
- トークンではない`--writing`は入らなくなりました。
