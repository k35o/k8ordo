---
'@k8ordo/field': minor
'@k8ordo/form': minor
---

`field.integer`が、JavaScriptの数で正確に表せる整数（`Number.MIN_SAFE_INTEGER`から`Number.MAX_SAFE_INTEGER`まで）だけを受け付けるようにしました。これまで通っていた`2 ** 53`や`1e300`は、`min`と`max`を書いていなくても`rangeOverflow`（負の側は`rangeUnderflow`）です。`read`と`readText`の両方に効くので、次の場所の動きも変わります。

- `@k8ordo/form`：送信された値を範囲外として断り、上限か下限の数を入れた文言を出します。
- `@k8ordo/state`：URLや保存先の値がデフォルト値に戻ります。
- `@k8ordo/framework`：ルートの`params`では404に、`src/env.ts`ではエラーになります。

`min`、`max`、`step`、`default`に範囲の外の整数を書いた宣言は、作るときに`TypeError`を投げます。`toStandardSchema`のJSON Schemaでは、`integer`にいつも`minimum`と`maximum`が付きます。それより桁の多いIDは`field.string`で、大きな数は`field.number`で宣言してください。
