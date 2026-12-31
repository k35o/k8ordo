# @k8ordo/field

## 7.0.0

## 6.2.2

## 6.2.1

## 6.2.0

### Minor Changes

- JSONの値を宣言で検証する`parse`を、`@k8ordo/field/standard`に足しました。`success`で合否を見て、宣言から型の付いた`value`か、断った理由の`issues`を受け取ります。値を断るときもエラーは投げず、Promiseも返しません。

  ```ts
  import { field } from '@k8ordo/field';
  import { parse } from '@k8ordo/field/standard';

  const order = field.object({ id: field.integer({ min: 1 }) });

  const parsed = parse(order, await request.json());
  if (!parsed.success) return Response.json(parsed.issues, { status: 400 });
  await ship(parsed.value); // { id: number }
  ```

  合否、値、`issues`の中身は、`toStandardSchema`の`validate`と同じです。`toStandardSchema`は、HonoやMCPのSDKのようにStandard Schemaを受け取るライブラリに宣言を渡すときに使います。

### Patch Changes

- npmの説明文と同梱のドキュメントの冒頭に、JSONの検証（Standard Schema）と`@k8ordo/ui/catalog`でも使うことを書きました。

## 6.1.0

## 6.0.0

### Major Changes

- JSONの値の読み取りで、値の欠けと`null`を標準で断るようにしました。`read`と`toStandardSchema`の`validate`、JSON Schema、型がすべて変わります。フォーム、URL、環境変数、パスのパラメータの読み方は変わりません。

  キーを省けるのは`field.optional`で包んだ値と`default`のある値だけ、`null`を渡せるのは`field.nullable`で包んだ値と`field.unknown`だけです。`''`、`false`、`[]`、`{}`は値なので通ります。

  ```ts
  const report = field.object({ title: field.string(), tags: field.list(field.string()) });

  read(report, { title: '', tags: [] }).issues; // []
  read(report, {}).issues; // titleとtagsがvalueMissing（前は[]）
  ```

  書き換えるところは次のとおりです。

  **`field.present`を消しました。** 包みを外します。

  ```diff
   field.object({
  -  after: field.present(field.string()),
  -  tags: field.present(field.list(field.string())),
  +  after: field.string(),
  +  tags: field.list(field.string()),
   });
  ```

  **省いてよいキーは`field.optional`で包みます。** 読んだ値は、空の値ではなく`undefined`になります。空の値で続けたいテキスト、真偽値、リストには`default`を付けます。すべてのキーを省けるオブジェクトも、それ自体が欠けていれば断るので、省かせるなら`field.optional`で包みます。

  ```diff
   field.object({
  -  note: field.string(),
  -  tags: field.list(field.string()),
  +  note: field.optional(field.string()),
  +  tags: field.list(field.string(), { default: [] }),
   });
  ```

  **`null`を受け取るなら`field.nullable`で包みます。** `null`は値の欠けの別の書き方ではなくなり、`typeMismatch`で断ります。キーも省けるなら`field.optional(field.nullable(…))`です。

  **`field.unknown`の`required`を消しました。** 欠けは標準で断ります。省けるなら`field.optional`で包みます。

  ```diff
  -id: field.unknown({ required: true }),
  -body: field.unknown(),
  +id: field.unknown(),
  +body: field.optional(field.unknown()),
  ```

  **`required: true`は、JSONでは`''`と`false`も断るという意味だけになりました。** 数、日付、`enum`では、フォームと共用しない宣言から外せます。

  **`''`も制約で確かめます。** `field.string({ minLength: 3 })`は、`''`を`tooShort`で断ります。`field.optional`で包んでも同じで、送る値が無いならキーを省きます。

  **前に保存した値は、新しい`salvage`で読みます。** `read`の今までの寛容な読み方で、値だけを返します。欠けと`null`と読めない値は、`default`か空の値になります。

  ```diff
  -const prefs = read(declaration, stored).value;
  +const prefs = salvage(declaration, stored);
  ```

  `toStandardSchema`が返すスキーマの出力の型は、新しい`OutputOf`になりました。`undefined`が付くのは`field.optional`で包んだ値だけです。`field.string({ default: '', minLength: 3 })`のように、JSONの値としては制約に合わない`default`がある宣言を渡すと、`TypeError`で断ります。

### Minor Changes

- JSONの型で分かれる値の宣言`field.either`を足しました。数か文字列のID、1行か行の並びの文章、数か`'auto'`のような値を宣言できます。

  ```ts
  const grid = field.object({
    cols: field.either([field.enum([1, 2, 3]), field.enum(['auto'])]),
    message: field.either([field.string(), field.list(field.string())]),
  });
  // { cols: 1 | 2 | 3 | 'auto'; message: string | string[] }
  ```

  値のJSONの型（文字列、数、真偽値、配列、オブジェクト）がどの宣言で読むかを決めます。どれにも合わない値は、許す値を全部挙げて`typeMismatch`で断ります。`toStandardSchema`のJSON Schemaは`anyOf`です。

  `integer`と`number`、`string`と`date`のようにJSONの型が同じ宣言を並べると、型と`TypeError`で断ります。値の欠けと`null`は断るので、許すときは`field.optional`か`field.nullable`で包みます。`@k8ordo/form`、`@k8ordo/framework`の`params`と`src/env.ts`、`@k8ordo/state`は、`either`の宣言を断ります。

### Patch Changes

- `exactOptionalPropertyTypes`を有効にしたアプリで、ほかのパッケージが公開した宣言の値の型が`never`や`undefined`になる問題を直しました。

## 5.4.0

### Minor Changes

- キーは必須で、中身は空でもよい値の宣言`field.present`を足しました。`''`、`false`、`[]`、`{}`は値として通し、キーの欠けと`null`は`valueMissing`で断ります。

  ```ts
  const change = field.object({
    before: field.string({ required: true }),
    // 空文字列は削除を表す。キーが無い修正は断る
    after: field.present(field.string()),
  });
  ```

  包めるのは、無いときに空の値と読む種類（`string`などのテキスト、`boolean`、`list`、`record`、`object`）です。`minLength`や`pattern`は`''`にもかけます。`toStandardSchema`のJSON Schemaは中の宣言と同じで、キーは入力でも出力でも`required`に入ります。

  数や日付などの`required: true`で同じ意味になる種類、`default`か`required`を書いた宣言、`nullable`や`optional`との入れ子は、型と`TypeError`で断ります。`@k8ordo/form`、`@k8ordo/framework`の`params`と`src/env.ts`、`@k8ordo/state`は、`present`の宣言を断ります。

## 5.3.0

### Minor Changes

- `field.enum`に、数の選択肢も渡せるようにしました。`field.enum([1, 2])`の値の型は`1 | 2 | undefined`です。

  ```ts
  const feedback = field.object({
    rating: field.nullable(field.enum([1, 2])), // 1 | 2 | null
  });
  ```

  `read`は数だけを受け付け、`'1'`は断ります。`readText`は`'1'`から`1`を読むので、フォームの選択肢、URL、ルートの`params`、環境変数でもそのまま使えます。文字列と数は混ぜられません。

  `EnumData`の`values`の型は`readonly string[] | readonly number[]`に、`default`の型は`string | number`になりました。

- `null`を値として受け付ける宣言`field.nullable`を足しました。`field.nullable(field.string())`の値の型は`string | null`です。オブジェクトもリストも包めます。

  ```ts
  const push = field.object({
    lastSend: field.nullable(field.object({ sentAt: field.string() })),
  });
  ```

  キーが無いときは`null`で補わず、`valueMissing`になります。`null`以外は中の宣言で読みます。中のテキストでは`''`も値なしにせず、`minLength`などの検査にかけます。`toStandardSchema`のJSON Schemaは`{ anyOf: [中の宣言, { type: 'null' }] }`で、キーは入力でも出力でも必須です。

  `default`か`required`を書いた宣言と、`nullable`どうしの入れ子は、型と`TypeError`で断ります。文字列では`null`を書けないので、`@k8ordo/form`、`@k8ordo/framework`の`params`と`src/env.ts`、`@k8ordo/state`は、`nullable`の宣言を断ります。

- 省略できる値の宣言`field.optional`を足しました。キーが無いときは`undefined`と読み、値があるときは中の宣言で読みます。省略と空文字列を分けたいときに使います。

  ```ts
  const search = field.object({
    // 省略すると絞り込まない。空文字列は断る
    type: field.optional(field.string({ minLength: 1 })),
  });
  ```

  `null`は省略として扱わず、`typeMismatch`です。`null`も値として受け付けるときは`field.optional(field.nullable(…))`と書きます。`toStandardSchema`のJSON Schemaは中の宣言と同じで、キーは入力でも出力でも`required`に入りません。

  `default`か`required`を書いた宣言、`optional`どうしの入れ子、`nullable`の中の`optional`、`list`の項目の`optional`は、型と`TypeError`で断ります。`@k8ordo/form`、`@k8ordo/framework`の`params`と`src/env.ts`、`@k8ordo/state`は、`optional`の宣言を断ります。

- キーが決まっていないオブジェクトの宣言`field.record`を足しました。`field.record(field.string())`の値の型は`Record<string, string>`です。

  ```ts
  const packument = field.object({
    // 版ごとの公開の時刻
    time: field.record(field.string(), { min: 1 }),
  });
  ```

  値はどのキーも1つの宣言で読み、断った値は`['time', '1.0.0']`のようにキーの入ったパスで知らせます。無いときは`{}`と読むので、無いことを断るには`min: 1`を書くか、`field.nullable`で包みます。`min`と`max`はキーの数です。`__proto__`というキーも、ほかのキーと同じく値になります。

  `toStandardSchema`のJSON Schemaは`additionalProperties`に値の宣言を書きます。文字列では書けないので、`@k8ordo/form`、`@k8ordo/framework`の`params`と`src/env.ts`、`@k8ordo/state`は、`record`の宣言を型と`TypeError`で断ります。

- `field.integer`が、JavaScriptの数で正確に表せる整数（`Number.MIN_SAFE_INTEGER`から`Number.MAX_SAFE_INTEGER`まで）だけを受け付けるようにしました。これまで通っていた`2 ** 53`や`1e300`は、`min`と`max`を書いていなくても`rangeOverflow`（負の側は`rangeUnderflow`）です。`read`と`readText`の両方に効くので、次の場所の動きも変わります。

  - `@k8ordo/form`：送信された値を範囲外として断り、上限か下限の数を入れた文言を出します。
  - `@k8ordo/state`：URLや保存先の値がデフォルト値に戻ります。
  - `@k8ordo/framework`：ルートの`params`では404に、`src/env.ts`ではエラーになります。

  `min`、`max`、`step`、`default`に範囲の外の整数を書いた宣言は、作るときに`TypeError`を投げます。`toStandardSchema`のJSON Schemaでは、`integer`にいつも`minimum`と`maximum`が付きます。それより桁の多いIDは`field.string`で、大きな数は`field.number`で宣言してください。

- 判別キーで形が変わるオブジェクトの宣言`field.union`を足しました。値の型は、判別キーで絞り込めるunionです。

  ```ts
  const target = field.union('kind', {
    text: field.object({ quote: field.string({ required: true }) }),
    block: field.object({ label: field.string({ required: true }) }),
  });
  // { kind: 'text'; quote: string } | { kind: 'block'; label: string }
  ```

  判別キーの値は、変種の名前から決まります。変種の中には書きません。判別キーが無いときは`valueMissing`、知らない値のときは`typeMismatch`を、`['target', 'kind']`のように判別キーのパスで知らせます。`field.object`の外の宣言と、判別キーを自分で宣言した変種は、型と`TypeError`で断ります。

  `toStandardSchema`のJSON Schemaは、変種ごとのオブジェクトの`anyOf`です。`@k8ordo/form`、`@k8ordo/framework`の`params`と`src/env.ts`、`@k8ordo/state`は、`union`の宣言を型と`TypeError`で断ります。

- 中身を問わない値の宣言`field.unknown`を足しました。値の型は`unknown`で、渡された値をそのまま返します。

  ```ts
  const report = field.object({
    type: field.string({ required: true }),
    body: field.record(field.unknown()), // Record<string, unknown>
  });
  ```

  `null`も値として通します。キーが無いときは`undefined`と読み、`required: true`を書くと`valueMissing`で断ります。`null`と省略をすでに受け付けるので、`field.nullable`と`field.optional`では包めません。

  `toStandardSchema`のJSON Schemaは`{}`です。`@k8ordo/form`、`@k8ordo/framework`の`params`と`src/env.ts`、`@k8ordo/state`は、`unknown`の宣言を型と`TypeError`で断ります。

## 5.2.0

### Minor Changes

- すべての種類の宣言に、値の説明を書く`description`を足しました。`toStandardSchema`がinputとoutputの両方のJSON Schemaに書くので、AIに渡すツールの引数を説明できます。

  `field.list`では`options`に、`field.object`では新しい第2引数に書きます。`description`に書かれる制約（`An absolute URL.`など）がある種類では、宣言の説明が先、制約の文が後になります。値の読み取りやフォームの表示は変わりません。

- `@k8ordo/field`の`read`を、JSONの値を型どおりに読むものに変えました。数と整数は`number`だけ、真偽値は`true`と`false`だけを受け付け、`'2'`や`'true'`は`typeMismatch`です。値なしは`undefined`と`null`で、`''`はテキスト以外では値なしではなく、受け付けない値です。配列の中の`null`は、その添え字の`typeMismatch`です。

  文字列から読む`readText`を足しました。これまでの`read`の文字列の扱い（HTMLの浮動小数点の書き方で数を読む、`'true'`と`'false'`を真偽値にする、テキスト以外の`''`と空の`File`を値なしにする、繰り返しのパラメータの1つ目を読む）は、こちらに移りました。文字列を種類に読んだあとの検査とエラーの理由の名前は、`read`と同じです。URL、フォーム、環境変数、ルートのパラメータは`readText`で読みます。

  `@k8ordo/state`の履歴エントリ、`localStorage`、`sessionStorage`、Cookieの値は、JSONとして型どおりに読むようになりました。数のフィールドに文字列の`"2"`が保存されていると、そのフィールドはデフォルト値に戻ります。URLとフラグメントの読み方は変わりません。

- 宣言を[Standard Schema](https://standardschema.dev)として渡すための入口`@k8ordo/field/standard`と、その関数`toStandardSchema`を足しました。MCPのTypeScript SDKやAI SDKのツールの入力、Honoのvalidatorのように、Standard Schemaを受け取るライブラリに`field`の宣言を渡せます。

  `validate`は`read`と同じ読み方をし、拒んだ値があれば`explain`の文とパスを返します。JSON Schemaは`draft-2020-12`と`draft-07`で出せます。JSON Schemaに対応するキーワードが無い制約（日付の`min`と`max`など）は`description`に書きます。`file`はJSON Schemaにできないので、求められたときに`TypeError`を投げます。

### Patch Changes

- `explain`が、`field.list`に配列でない値を渡したときの`typeMismatch`を`is not text`と書いていたのを直しました。今は`is not a list`と書きます。

- `field.number`と`field.integer`の`step`の判定を、数の大きさに合わせた誤差で行うように直しました。これまでは誤差が固定だったため、`step: 0.1`が正しい倍数の`1000000.2`を拒み、`step: 1e10`が倍数でない`1`を受け付けていました。

  許す誤差は、浮動小数点の丸めで生じる分だけです。整数どうしの判定では誤差を許しません。`step`に比べて大きすぎて、倍数かどうかを数から判別できない値は受け付けます。`toStandardSchema`が`multipleOf`を書くかどうかの判定も同じものになりました。

## 5.1.0

## 5.0.0

### Minor Changes

- `@k8ordo/field`を追加しました。`@k8ordo/*`が値を宣言する語彙で、値の種類、制約、既定値、フォームが出す文言を書きます。`field`で1回書いた宣言を、受け取るどのパッケージも同じ規則で読むので、URLとフォームとルートのparamで`?page=abc`の読み方が食い違いません。`field`のimport元は、どのファイルでも`@k8ordo/field`の1つです。

  ```ts
  import { field } from '@k8ordo/field';
  import type { ValuesOf } from '@k8ordo/field';
  import { defineForm } from '@k8ordo/form';
  import { definePageState } from '@k8ordo/state';

  export const listState = definePageState('list', {
    url: {
      q: field.string({ maxLength: 100 }),
      page: field.integer({ min: 1, default: 1, messages: { rangeUnderflow: '1以上' } }),
    },
  });
  export const listForm = defineForm({ fields: listState.url });
  export type List = ValuesOf<typeof listState.url>;
  ```

  - `field`は、すべての種類とオプションを持つ1つのビルダーです。型は`Builders`です。置き場所に置けない宣言は、受け取るパッケージが名前を挙げて拒みます。
  - 宣言を自分で読む`read`、URLに書く文字列を作る`write`、拒んだ理由を値を書かずに英語で説明する`explain`も、`@k8ordo/field`から出します。欄ごとの文言の型は`FieldMessages`です。
