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

## `UnionOf`

```ts
type UnionOf<Key extends string, Variants> = /* each variant's value, with Key as its name */;
```

The value a [`field.union`](lists-and-objects.md#fieldunion) reads as. `ValueOf` gives it from the declaration; it is exported for the types a declaration is emitted with.

## `Field`

```ts
type Field<Value = unknown, Data extends FieldData = FieldData> = Data & {
  readonly '~types'?: { readonly value: Value } | undefined;
};
```

What a builder returns. `~types` carries the value type and is never set at run time. A package accepts a declaration by asking for a `Field` whose data fits its place.

## Data types

| Type           | What it is                                                                                                                                                                                                 |
| -------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `FieldData`    | Any declaration's data: the union of the kinds below.                                                                                                                                                      |
| `TextData`     | `string`, `email`, `url`, `tel`, `password`.                                                                                                                                                               |
| `NumberData`   | `number`, `integer`.                                                                                                                                                                                       |
| `BooleanData`  | `boolean`.                                                                                                                                                                                                 |
| `EnumData`     | `enum`, with its `values`: all strings or all numbers.                                                                                                                                                     |
| `TimeData`     | `date`, `time`, `datetime`.                                                                                                                                                                                |
| `FileData`     | `file`.                                                                                                                                                                                                    |
| `ListData`     | `list`, with its `item`.                                                                                                                                                                                   |
| `ObjectData`   | `object`, with its `fields`.                                                                                                                                                                               |
| `RecordData`   | `record`, with its `item`.                                                                                                                                                                                 |
| `UnionData`    | `union`, with its `key` and `variants`.                                                                                                                                                                    |
| `EitherData`   | `either`, with its `branches`.                                                                                                                                                                             |
| `UnknownData`  | `unknown`.                                                                                                                                                                                                 |
| `NullableData` | `nullable`, with its `inner`.                                                                                                                                                                              |
| `OptionalData` | `optional`, with its `inner`.                                                                                                                                                                              |
| `PresentData`  | `present`, with its `inner`.                                                                                                                                                                               |
| `ScalarData`   | A declaration a URL or an environment variable can spell as one string: every kind but `password`, `file`, `list`, `object`, `record`, `union`, `either`, `unknown`, `nullable`, `optional` and `present`. |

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
