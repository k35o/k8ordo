---
'@k8ordo/framework': minor
---

アプリが読む環境変数を`src/env.ts`で宣言できるようにしました。`server`と`client`の2つの宣言（`@k8ordo/field`の`field.object({ … })`）をexportすると、両モードで次のように読めます。

```ts
// src/env.ts
import { field } from '@k8ordo/field';

export const server = field.object({
  DATABASE_URL: field.url({ required: true }),
  POOL_SIZE: field.integer({ min: 1, default: 10 }),
});
export const client = field.object({
  VITE_PAGE_SIZE: field.integer({ default: 20 }),
});
```

- サーバーの変数は、新しい入口`@k8ordo/framework/env`の`env`から読みます。中身は`server`の宣言が読んだ値です。ハンドラが動かすコードからだけ読め、ブラウザが読み込むモジュールからimportすると、ビルドと`vite dev`がそのモジュールを名指しして止めます。
- 公開の変数はViteの`import.meta.env`のままで、`client`の宣言が読んだ値がビルドに書き込まれます。`field.integer()`なら、ブラウザでも数値です。
- `.k8ordo/register.gen.ts`が`env`と`import.meta.env`に型を付け、宣言していない公開の変数を読むと型エラーになります。生成した型が無いとき（`server`をexportしていない、`.k8ordo/`を生成していない、tsconfigの`include`から漏れている）は、`env`から読む名前がすべて`no server declaration is registered`の型エラーになります。
- 変数が無いときは`default`を、無ければ種類の空の値（文字は`''`、真偽は`false`、ほかは`undefined`）を読みます。止めたいときは`required: true`を付けます。
- 文字の種類（`string`、`url`など）では、空の変数（`NAME=`）を空の文字として読みます。空を拒むのは`required: true`だけで、`minLength`は空の文字を拒みません（HTMLの`minlength`と同じです）。数や真偽の種類では、空の変数は無いものとして読みます。
- Viteの`envPrefix`（既定は`VITE_`）で始まる名前は`client`に、ほかは`server`に置きます。相手側の名前の宣言と、`list`や`object`、`password`、`file`、`messages`の宣言は、読む前に拒みます。生成した型でもエラーになります。

`vite dev`と静的ビルドは`.env`ファイルも読みます。serverモードのビルドは、ハンドラを読み込むときに`process.env`だけを読み、宣言に合わなければ起動しません。どのエラーにも値は出しません。宣言と環境の文は`src/env.ts: the environment does not satisfy the server declaration:`のように`src/env.ts:`で、`env`の読み方の誤りは`env: …`で、ブラウザが読み込むモジュールからの`@k8ordo/framework/env`のimportは`@k8ordo/framework/env: it holds the server's environment, …`で始まります。
