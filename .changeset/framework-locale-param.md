---
'@k8ordo/framework': major
'@k8ordo/router': minor
---

`src/i18n.ts`が`locales`をexportするアプリでは、フレームワークが`[locale]`のディレクトリを`locales.params`で読むようになりました。`[locale]`のレイアウトで`locales`の宣言をexportする必要はありません。`/fr/…`のような集合に無いロケールは、これまでどおり404になります。

`@k8ordo/framework`の`href`は、`[locale]`に今のロケールを補うようになりました。ブラウザではURLが名指すロケール、サーバーではリクエストの宣言が受け付けたロケールです。同じロケールへのリンクには`locale`を渡さず、別のロケールへのリンクだけが渡します。

```tsx
import { href } from '@k8ordo/framework';

href('/:locale/posts/:id', { id: 1 }); // 今のロケール
href('/:locale', { locale: 'en' }); // 別のロケール
```

- `PageProps`の`params.locale`は、これまでどおり集合のロケールの型です。
- `[locale]`の下の`paths.ts`と`fallback.tsx`の殻も、受け付けたロケールで動きます。`[locale]/paths.ts`は、これまでどおり`locales.all`を返します。
- `@k8ordo/router`に、`bindParams`が返す`href`の型`BoundHref`を足しました。`@k8ordo/framework`からも出しています。

移行: `[locale]`のレイアウトの`export const { paramsSchema } = locales;`を消します。レイアウトがほかに何もしていなければ、ファイルごと消せます。`bindParams(() => ({ locale: locales.getLocale() }))`で作っていた`href`は消し、`@k8ordo/framework`の`href`を使います。
