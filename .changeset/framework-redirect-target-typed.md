---
"@k8ordo/framework": major
---

`redirect.ts`の行き先を、登録したルート表で型検査するようにしました。これまでの`RedirectTarget`はただの文字列で、表に無いパスへ送る`redirect.ts`も型検査を通っていました。

```ts
// src/routes/[locale]/legacy/redirect.ts
import type { RedirectTarget } from '@k8ordo/framework';

export default { to: '/:locale/new', permanent: true } satisfies RedirectTarget;
```

- `RedirectTarget`は、ルート表のパスか、別のoriginのURL（`https://…`、`http://…`）だけを受け取ります。表のパスでは、paramに値を書くか（`/posts/1`）、答えるパターンと同じ名前で書きます（`/:locale/posts/1`）。表に無いパスは、`satisfies RedirectTarget`を書いたところで型エラーになります。
- 生成するルート表は、行き先の`:name`が、その`redirect.ts`が答えるパターンのparamかを確かめます。`old/redirect.ts`から`/:locale/new`へ送ると、`redirect.ts: :locale has no value under /old`の型エラーになります。restパラメータは`:path+`と綴ります。
- ルート表を登録していないときの`RedirectTarget`は、理由を書いた文字列の型です。

移行: `redirect.ts`のdefault exportに`satisfies RedirectTarget`を付けます。`{ to, permanent }`の形では、付けないと`to`が`string`に広がり、生成したルート表の型検査が通りません。
