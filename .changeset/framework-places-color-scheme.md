---
'@k8ordo/framework': major
---

`@k8ordo/color-scheme`を使うアプリでは、フレームワークが`src/color-scheme.ts`を見つけて、配色のスクリプトとプロバイダを置くようになりました。`src/i18n.ts`と同じ見つけ方です。ルートレイアウトには`ColorSchemeScript`も`ColorSchemeProvider`も書きません。

```ts
// src/color-scheme.ts
import { defineColorScheme } from '@k8ordo/color-scheme';

export const colorScheme = defineColorScheme();
```

- `ColorSchemeScript`は`<head>`の先頭に入ります。`<meta charSet>`とstaticモードのポリシーの`<meta>`の後ろで、スタイルシートとレイアウト自身のインラインスクリプトより前です。serverモードでは応答のnonceを付け、staticモードではハッシュをポリシーに足します。アプリが`nonce()`や`colorSchemeScriptHash()`を書く必要はありません。ルートレイアウトが`<head>`を書かないときは、フレームワークが`<html>`の直後に開きます。
- `ColorSchemeProvider`はページ全体を包むので、どのページでも`useColorScheme()`が使えます。
- スクリプトは配色を固定したときに`<html>`の`data-color-scheme`を書くので、ルートレイアウトが返す`<html>`は`suppressHydrationWarning`付きでハイドレーションされます。ルートレイアウトがClient Componentのときだけ、自分で付けます。
- `@k8ordo/color-scheme`を任意のpeerとして宣言しました。依存していないアプリには何も置きません。
- `src/color-scheme.ts`が`colorScheme`を名前でexportしていないと何も置かず、ビルドと`vite dev`が警告します。

移行: 配色の定義を`src/color-scheme.ts`に置き、`colorScheme`としてexportします。ルートレイアウトから`ColorSchemeScript`と`ColorSchemeProvider`、`<html>`の`suppressHydrationWarning`を消します。staticモードの`csp`に足していた`colorSchemeScriptHash(colorScheme)`も消します。
