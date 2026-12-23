# Types

The types a declaration carries, and the ones a package uses to accept or refuse it.

## `ValueOf` and `ValuesOf`

```ts
type ValueOf<F> = /* the value F reads as */;
type ValuesOf<Fields> = { -readonly [Key in keyof Fields]: ValueOf<Fields[Key]> };
```

`ValueOf<typeof page>` is the value one declaration reads as, and `ValuesOf<typeof filter>` the values of a record of declarations.

### Example

```ts
const filter = {
  q: field.string(),
  page: field.integer({ min: 1, default: 1 }),
  sort: field.enum(['new', 'old'], { default: 'new' }),
};

type Filter = ValuesOf<typeof filter>;
// { q: string; page: number; sort: 'new' | 'old' }
```

## `Field`

```ts
type Field<Value = unknown, Data extends FieldData = FieldData> = Data & {
  readonly '~types'?: { readonly value: Value };
};
```

What a builder returns. `~types` carries the value type and is never set at run time. A package accepts a declaration by asking for a `Field` whose data fits its place.

## Data types

| Type           | What it is                                                                                                                                                                   |
| -------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `FieldData`    | Any declaration's data: the union of the kinds below.                                                                                                                        |
| `TextData`     | `string`, `email`, `url`, `tel`, `password`.                                                                                                                                 |
| `NumberData`   | `number`, `integer`.                                                                                                                                                         |
| `BooleanData`  | `boolean`.                                                                                                                                                                   |
| `EnumData`     | `enum`, with its `values`: all strings or all numbers.                                                                                                                       |
| `TimeData`     | `date`, `time`, `datetime`.                                                                                                                                                  |
| `FileData`     | `file`.                                                                                                                                                                      |
| `ListData`     | `list`, with its `item`.                                                                                                                                                     |
| `ObjectData`   | `object`, with its `fields`.                                                                                                                                                 |
| `RecordData`   | `record`, with its `item`.                                                                                                                                                   |
| `UnknownData`  | `unknown`.                                                                                                                                                                   |
| `NullableData` | `nullable`, with its `inner`.                                                                                                                                                |
| `OptionalData` | `optional`, with its `inner`.                                                                                                                                                |
| `ScalarData`   | A declaration a URL or an environment variable can spell as one string: every kind but `password`, `file`, `list`, `object`, `record`, `unknown`, `nullable` and `optional`. |

## Other types

| Type            | What it is                                                         |
| --------------- | ------------------------------------------------------------------ |
| `TextKind`      | `'string' \| 'email' \| 'url' \| 'tel' \| 'password'`.             |
| `TimeKind`      | `'date' \| 'time' \| 'datetime'`.                                  |
| `Flag`          | The name of a refusal. See [Reading](reading.md#flags).            |
| `FieldMessages` | The words for each flag: a string, or a function that returns one. |
| `Issue`         | One refusal `read` or `readText` reports.                          |
| `Reading`       | What `read` and `readText` return.                                 |
| `Builders`      | The type of `field`.                                               |
