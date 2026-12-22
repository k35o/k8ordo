---
'@k8ordo/field': minor
---

宣言を[Standard Schema](https://standardschema.dev)として渡すための入口`@k8ordo/field/standard`と、その関数`toStandardSchema`を足しました。MCPのTypeScript SDKやAI SDKのツールの入力、Honoのvalidatorのように、Standard Schemaを受け取るライブラリに`field`の宣言を渡せます。

`validate`は`read`と同じ読み方をし、拒んだ値があれば`explain`の文とパスを返します。JSON Schemaは`draft-2020-12`と`draft-07`で出せます。JSON Schemaに対応するキーワードが無い制約（日付の`min`と`max`など）は`description`に書きます。`file`はJSON Schemaにできないので、求められたときに`TypeError`を投げます。
