# @k8ordo/css-modules

## 7.0.0

### Minor Changes

- `@k8ordo/css-modules`を追加しました。CSS Modulesのクラス名に型を付け、`css-modules check`でスタイルシートを検査します。設定ファイルはありません。

  ```json
  // tsconfig.json
  {
    "include": ["src"],
    "contentMappers": [{ "package": "@k8ordo/css-modules" }]
  }
  ```

  ```text
  src/card.module.css:2:10 error tokens/unknown: --color-fg-bsae is not defined in the global CSS; did you mean --color-fg-base?
  src/card.module.css:3:12 error tokens/spacing: 13px is a raw value for spacing; use a --spacing-* token, or var(--spacing), alone or multiplied in calc()
  src/card.module.css:6:1 error usage/unused-class: .title is never used
  ```

  - 型はTypeScriptのcontent mapperで付きます。`tsc`には`--runExternalCode`が要ります。
  - `tokens/*`は、デザイントークンを使っていない値と、無いトークンを見つけます。トークンは、ソースがimportしているスタイルシートから読みます。1つもimportしていないアプリでは、`@k8ordo/ui`のトークンを使います。
  - `usage/*`は、どのソースからも使われていないクラスとファイルを見つけます。
  - `pure/*`は、`:global`や`!important`のように、コンポーネントの外に影響するスタイルを見つけます。
  - `baseline`は、主要なブラウザのどれかがまだ出していないCSSを見つけます。
  - ルールはすべて有効です。理由のある行は`/* css-modules-disable-next-line <ルール> -- <理由> */`で無効にします。
