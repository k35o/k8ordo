# @k8ordo/lint

## 7.0.0

## 6.2.2

## 6.2.1

## 6.2.0

## 6.1.0

## 6.0.0

## 5.4.0

## 5.3.0

## 5.2.0

## 5.1.0

### Minor Changes

- `baseline`プリセットと、`k8ordo/no-limited-availability`ルールを足しました。JavaScriptのグローバルとそのメンバー、JSXで書いたHTMLとSVGの要素と属性、`using`のうち、`web-features`がBaselineのnewly availableと数えていないものを報告します。Baselineの判定は`web-features`（3.50.0以上）のデータから読むので、`baseline`プリセットを使うアプリは`web-features`を入れます。ほかのプリセットだけを使うアプリには要りません。

## 5.0.0

### Minor Changes

- `@k8ordo/lint`を追加しました。k8ordoのパッケージを使うアプリで、型では止められない書き方をoxlintのルールで止めます。

  ```ts
  // vite.config.ts
  import { i18n, router } from '@k8ordo/lint';
  import { defineConfig } from 'vite-plus';

  export default defineConfig({
    lint: {
      extends: [router, i18n],
    },
  });
  ```

  - `k8ordo/no-literal-path`は、同じオリジンのパスを文字列で書いた所を止めます。見るのは`href`、`action`、`formAction`の属性（`<a>`に限らず、`Anchor`のような部品も）と、`navigation.navigate()`と、`@k8ordo/framework/server`の`redirect()`です。Reactは`href`を`string`と型付けするので、文字列のパスはURLとページの対応表と照合されません。表のURLは`href()`で作り、表の外のパスは`withBase()`で包みます。相対パスも止め、`https:`などのスキームの付いたURL、`//`で始まるURL、`#`と`?`で始まる参照は通します。
  - `k8ordo/no-module-level-text`は、`@k8ordo/i18n`の`text()`をモジュールの最上位で呼んだ所を止めます。そこで呼ぶと、モジュールを読み込んだ時点のロケールの文言のままになります。
  - プリセットはパッケージごとに分けています。`router`は`@k8ordo/router`のルール、`i18n`は`@k8ordo/i18n`のルールです。Next.jsのアプリのように`@k8ordo/i18n`だけを使うアプリは、`i18n`だけを並べます。
