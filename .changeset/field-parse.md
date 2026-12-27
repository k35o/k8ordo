---
'@k8ordo/field': minor
---

JSONの値を宣言で検証する`parse`を、`@k8ordo/field/standard`に足しました。`success`で合否を見て、宣言から型の付いた`value`か、断った理由の`issues`を受け取ります。値を断るときもエラーは投げず、Promiseも返しません。

```ts
import { field } from '@k8ordo/field';
import { parse } from '@k8ordo/field/standard';

const order = field.object({ id: field.integer({ min: 1 }) });

const parsed = parse(order, await request.json());
if (!parsed.success) return Response.json(parsed.issues, { status: 400 });
await ship(parsed.value); // { id: number }
```

合否、値、`issues`の中身は、`toStandardSchema`の`validate`と同じです。`toStandardSchema`は、HonoやMCPのSDKのようにStandard Schemaを受け取るライブラリに宣言を渡すときに使います。
