# Lists, objects and files

The kinds that hold other declarations, the value nothing is known of, and the file a form submits.

## `field.list`

```ts
function list<F extends Field>(
  item: F,
  options?: {
    default?: readonly ItemOf<F>[];
    min?: number;
    max?: number;
    messages?: FieldMessages;
    description?: string;
  },
): Field<ItemOf<F>[]>;
```

### Parameters

| Name          | Type              | Description                                                 |
| ------------- | ----------------- | ----------------------------------------------------------- |
| `item`        | `Field`           | The declaration of each item.                               |
| `default`     | an array of items | What an absent list reads as.                               |
| `min`         | `number`          | The fewest items.                                           |
| `max`         | `number`          | The most items.                                             |
| `messages`    | `FieldMessages`   | The words for `tooFew` and `tooMany`.                       |
| `description` | `string`          | What the value is, for a [JSON Schema](standard-schema.md). |

### Returns

A `Field` whose value is an array of the item's value, without `undefined`. A list takes no `required`; use `min: 1`.

### Behavior

- An absent list reads as `default`, else `[]`. `[]` reads as `[]`, not the default.
- A value that is not an array is `typeMismatch` and reads as the fallback.
- Each item is read by `item`. An item with an issue is dropped, and its issues carry the item's index in `path`. To `readText`, an absent item is skipped, except for text, where `''` is a value; to `read`, a `null` item is `typeMismatch` at its index.
- After the items, `min` (`tooFew`) and `max` (`tooMany`) count the items kept. A count that fails reads as the fallback.

### Example

```ts
const tags = field.list(field.enum(['sale', 'new']), { max: 2 });
```

## `field.object`

```ts
function object<Fields extends Record<string, Field>>(
  fields: Fields,
  options?: { description?: string },
): Field<ValuesOf<Fields>>;
```

### Parameters

| Name          | Type                 | Description                                                 |
| ------------- | -------------------- | ----------------------------------------------------------- |
| `fields`      | a record of `Field`s | The declaration of each key.                                |
| `description` | `string`             | What the value is, for a [JSON Schema](standard-schema.md). |

### Returns

A `Field` whose value holds each field's value. `description` is the only option it takes.

### Behavior

- Only the declared keys are read, by property access, and other keys are dropped.
- An array or a primitive is `typeMismatch`, and every field is then read as absent. `null` and `undefined` read every field as absent without an issue of their own, so a required field inside still reports `valueMissing`.
- Each field's issues carry its key in `path`, so a nested refusal reads as `['filter', 'min']` or `['rows', 1, 'name']`.

### Example

```ts
const range = field.object({
  min: field.integer({ min: 0 }),
  max: field.integer({ min: 0 }),
});
```

## `field.record`

```ts
function record<F extends Field>(
  item: F,
  options?: { min?: number; max?: number; description?: string },
): Field<Record<string, ItemOf<F>>>;
```

An object whose keys are data: the release dates of a package by version, a message by locale. Where the keys are known, use [`field.object`](#fieldobject).

### Parameters

| Name          | Type     | Description                                                 |
| ------------- | -------- | ----------------------------------------------------------- |
| `item`        | `Field`  | The declaration of the value under each key.                |
| `min`         | `number` | The fewest keys.                                            |
| `max`         | `number` | The most keys.                                              |
| `description` | `string` | What the value is, for a [JSON Schema](standard-schema.md). |

### Returns

A `Field` whose value is an object of the item's value under any string, without `undefined`. TypeScript types a missing key as the value too, unless `noUncheckedIndexedAccess` is on.

### Behavior

It is a list with keys in place of indexes:

- An absent record reads as `{}`. To refuse one, wrap it in a [`present`](#fieldpresent), which still takes `{}`, or write `min: 1`, which refuses that too.
- An array or a primitive is `typeMismatch` and reads as `{}`.
- Each value is read by `item`. One with an issue is left out with its key, and its issues carry the key in `path`: `['releases', '19', 'status']`. A `null` is `typeMismatch`, unless `item` is a `nullable`.
- After the values, `min` (`tooFew`) and `max` (`tooMany`) count the keys kept.
- Every key is taken. `__proto__` is an own key of the value read, as `JSON.parse` makes it, and never its prototype. Assigning it to another object with `target[key] = value` would set that object's; `Object.entries`, a spread and `Object.fromEntries` are safe.
- No string spells a record: `write` gives `null`, and no state, form, route param or environment variable takes one.

### Errors

`field.record: takes no optional item — a record has no absent one`, for an `item` that is an `optional`. It is a type error as well.

### Example

```ts
const packument = field.object({
  time: field.record(field.string(), { min: 1 }),
});

read(packument, { time: { '1.0.0': '2026-01-01T00:00:00.000Z' } }).issues; // []
read(packument, {}).issues; // [{ path: ['time'], flag: 'tooFew', … }]
```

## `field.union`

```ts
function union<Key extends string, Variants extends Record<string, Field>>(
  key: Key,
  variants: Variants, // each a field.object(), without Key
  options?: { description?: string },
): Field<UnionOf<Key, Variants>>;
```

An object of one shape or another, where the string under one key says which: a comment on a passage or on a block, a message by its author.

### Parameters

| Name          | Type                          | Description                                                                                         |
| ------------- | ----------------------------- | --------------------------------------------------------------------------------------------------- |
| `key`         | `string`                      | The key that tells the variants apart.                                                              |
| `variants`    | a record of `field.object()`s | What the rest of the object is, by the string under `key`. A variant does not declare `key` itself. |
| `description` | `string`                      | What the value is, for a [JSON Schema](standard-schema.md).                                         |

### Returns

A `Field` whose value is the union of the variants, each with `key` as a literal, so TypeScript narrows on it. The value has no `undefined`: an absent one is refused.

### Behavior

- The string under `key` picks the variant, and the rest is read by it as an object is. Keys of the other variants are dropped.
- A `key` that is absent is `valueMissing`, and one that names no variant is `typeMismatch`, both at the path of the key: `['target', 'kind']`. Nothing else of the value is then read.
- An absent union, `undefined` or `null`, is an object without the key, so it is `valueMissing` there too. Wrap it in a [`nullable`](#fieldnullable) or an [`optional`](#fieldoptional) to take one.
- An array or a primitive is `typeMismatch` at the union itself.
- A union that is refused has no empty value to fall back to, and reads as `undefined`, or as what its wrapper says. A list or a record leaves it out. A refusal inside a known variant is salvaged as an object's is.
- No string spells one: `write` gives `null`, and no state, form, route param or environment variable takes a union.

A union without such a key is not offered: which shape was meant, and so what is wrong with a value that fits none, could only be guessed. Values of different JSON types need no key: see [`field.either`](#fieldeither).

### Errors

Each is a type error as well, but the first, and a `TypeError` where the builder is called:

| Message                                                                       | When                                       |
| ----------------------------------------------------------------------------- | ------------------------------------------ |
| `field.union: needs at least one variant`                                     | `variants` is empty.                       |
| `field.union: variant "a" is field.string(), and each is a field.object()`    | A variant of another kind.                 |
| `field.union: variant "a" declares "kind", whose value is the variant's name` | A variant that has `key` among its fields. |

### Example

```ts
const target = field.union('kind', {
  text: field.object({ quote: field.string({ required: true }) }),
  block: field.object({ label: field.string({ required: true }) }),
});
// { kind: 'text'; quote: string } | { kind: 'block'; label: string }

read(target, { kind: 'image' }).issues; // [{ path: ['kind'], flag: 'typeMismatch', … }]
```

Variants of one shape share the declaration:

```ts
const text = field.object({ lines: field.list(field.string()) });
const block = field.union('tag', {
  img: field.object({ alt: field.string() }),
  h1: text,
  p: text,
});
```

## `field.either`

```ts
function either<Branches extends readonly [Field, Field, ...Field[]]>(
  branches: Branches,
  options?: { description?: string },
): Field<ValueOf<Branches[number]>>;
```

A value of one JSON type or another: an id that is a number or a string, a message of one line or a list of them, a count or `'auto'`.

### Parameters

| Name          | Type      | Description                                                                               |
| ------------- | --------- | ----------------------------------------------------------------------------------------- |
| `branches`    | `Field[]` | Two declarations or more, each of a JSON type of its own.                                 |
| `description` | `string`  | What the value is, for a [JSON Schema](standard-schema.md). Each declaration has its own. |

The JSON type of each kind:

| JSON type | Kinds                                                                                         |
| --------- | --------------------------------------------------------------------------------------------- |
| string    | `string`, `email`, `url`, `tel`, `password`, `date`, `time`, `datetime`, an `enum` of strings |
| number    | `number`, `integer`, an `enum` of numbers                                                     |
| boolean   | `boolean`                                                                                     |
| array     | `list`                                                                                        |
| object    | `object`, `record`, `union`                                                                   |

### Returns

A `Field` whose value is that of any of the declarations. The value has no `undefined`: an absent one is refused.

### Behavior

- The JSON type of a value picks the declaration, and that one alone reads it. Its order among the others means nothing.
- A value none of them takes is `typeMismatch` at the either itself, with the either as the issue's `field`, so `explain` names every choice: `is not one of 1, 2 or one of "auto"`.
- A value of a type one of them takes is held to that one's constraints: `tooLong`, `rangeOverflow`, an item of its list at its index. `''` and `false` are values, and `''` is held to the constraints of its text as in a [`nullable`](#fieldnullable).
- An absent value, `undefined` or `null`, is `valueMissing`. Wrap the either in a [`nullable`](#fieldnullable) or an [`optional`](#fieldoptional) to take one.
- A refused value reads as `undefined`, or as what its wrapper says. A list or a record leaves it out. A list or an object inside is salvaged as one is anywhere.
- No string has more than one JSON type: `write` gives `null`, and no state, form, route param or environment variable takes an either.

Two shapes of an object are a [`union`](#fieldunion), and two ranges of one number are one declaration or a check of the application's own.

### Errors

Each is a type error as well, and a `TypeError` where the builder is called:

| Message                                                                                         | When                                                               |
| ----------------------------------------------------------------------------------------------- | ------------------------------------------------------------------ |
| `field.either: cannot tell field.string() from field.date(), since JSON holds each as a string` | Two declarations of one JSON type.                                 |
| `field.either: needs at least two declarations`                                                 | Fewer than two.                                                    |
| `field.either: takes no declaration with a default, which it would never read`                  | A declaration has a `default`.                                     |
| `field.either: takes no required declaration — either itself refuses an absent value`           | A declaration is `required`. For text, use `minLength: 1` instead. |
| `field.either: takes no nullable declaration — write field.nullable(field.either(…))`           | A `nullable` or an `optional` inside.                              |
| `field.either: takes no present declaration — either itself refuses an absent value`            | A `present` inside.                                                |
| `field.either: takes no either declaration — list its declarations in this one`                 | An `either` inside.                                                |
| `field.either: takes no unknown declaration, which takes a value of every type`                 | An `unknown` inside.                                               |
| `field.either: takes no file declaration, which JSON does not hold`                             | A `file` inside.                                                   |

### Example

```ts
const grid = field.object({
  cols: field.either([field.enum([1, 2, 3]), field.enum(['auto'])]),
  note: field.optional(
    field.either([field.string(), field.list(field.string())]),
  ),
});
// { cols: 1 | 2 | 3 | 'auto'; note: string | string[] | undefined }

read(grid, { cols: 'auto', note: ['a', 'b'] }).issues; // []
read(grid, { cols: 4 }).issues; // [{ path: ['cols'], flag: 'typeMismatch', … }]
```

## `field.unknown`

```ts
function unknown(options?: {
  required?: boolean;
  description?: string;
}): Field<unknown>;
```

A value whose content is not the application's to know: a report a browser wrote, a payload it only passes on.

### Returns

A `Field<unknown>`, `required` or not.

### Behavior

- Any value is read as it is, the same object and not a copy. `null` and `''` are values.
- An absent value, which is `undefined` alone, reads as `undefined`. With `required` it is `valueMissing`.
- It is never refused for its type, so nothing a visitor or another service puts in it has been checked. Narrow it before use.
- A string holds a value of some kind, so no state, form, route param or environment variable takes one, and `write` gives `null`. `readText` returns what it is handed.

### Errors

Each is a type error as well, and a `TypeError` where the builder is called:

| Message                                                                                          | When                           |
| ------------------------------------------------------------------------------------------------ | ------------------------------ |
| `field.nullable: takes no unknown declaration, which takes null already`                         | An `unknown` in a `nullable`.  |
| `field.optional: takes no unknown declaration, which reads an absent value as undefined already` | An `unknown` in an `optional`. |

### Example

```ts
const report = field.object({
  type: field.string({ required: true }),
  body: field.record(field.unknown()), // Record<string, unknown>
});
```

## `field.nullable`

```ts
function nullable<F extends Field>(inner: F): Field<ValueOf<F> | null>;
```

A value that may be `null`, such as a date nothing has set yet. The key is always there, and `null` is what it holds.

### Parameters

| Name    | Type    | Description                                |
| ------- | ------- | ------------------------------------------ |
| `inner` | `Field` | The declaration of every value but `null`. |

It takes no options. The bounds and the `description` are the inner declaration's.

### Returns

A `Field` whose value is the inner one, without `undefined`, or `null`.

### Behavior

- `null` reads as `null`. An absent value is not filled in with it: it is `valueMissing`.
- Every other value is read by `inner`, `''` included. Text alone takes `''` whatever its constraints; here `''` is `tooShort` for a `minLength`, and no e-mail or URL.
- A refused value reads as `null`, and its issues name `inner` as the `field`. An object inside is still read field by field, and a list item by item.
- In a list, `null` is then an item: `field.list(field.nullable(field.integer()))` reads `[1, null]`.
- No string spells `null`, so `readText` never reads one, `write` gives `null`, and no state, form, route param or environment variable takes a nullable.

### Errors

Each is a type error as well, and a `TypeError` where the builder is called:

| Message                                                                                   | When                                                         |
| ----------------------------------------------------------------------------------------- | ------------------------------------------------------------ |
| `field.nullable: takes no declaration with a default, which it would never read`          | `inner` has a `default`.                                     |
| `field.nullable: takes no required declaration — nullable itself refuses an absent value` | `inner` is `required`. For text, use `minLength: 1` instead. |
| `field.nullable: takes no nullable declaration`                                           | `inner` is a `nullable`.                                     |

### Example

```ts
const send = field.object({
  sentAt: field.nullable(field.string()),
  result: field.nullable(
    field.object({ succeeded: field.integer({ min: 0, required: true }) }),
  ),
});

read(send, { sentAt: null, result: { succeeded: 3 } }).issues; // []
read(send, { sentAt: null }).issues; // [{ path: ['result'], flag: 'valueMissing', … }]
```

## `field.optional`

```ts
function optional<F extends Field>(inner: F): Field<ValueOf<F> | undefined>;
```

A value that may be left out, where leaving it out is not the same as an empty one: a filter that is not applied, a key an update does not touch.

### Parameters

| Name    | Type    | Description                               |
| ------- | ------- | ----------------------------------------- |
| `inner` | `Field` | The declaration of a value that is there. |

It takes no options. The bounds and the `description` are the inner declaration's.

### Returns

A `Field` whose value is the inner one or `undefined`.

### Behavior

- An absent value reads as `undefined`. In an object the key is still there, holding `undefined`.
- `null` is `typeMismatch`, not an absence. To take it as a value, write `field.optional(field.nullable(inner))`.
- Every other value is read by `inner`, `''` included, as in a [`nullable`](#fieldnullable): `field.optional(field.string({ minLength: 1 }))` takes no key, refuses `''` as `tooShort`, and reads `'a'`.
- A refused value reads as `undefined`, or as `null` with a `nullable` inside, and its issues name the declaration inside as the `field`.
- An object or a list is left out as a whole: a `required` field inside, or a `min`, is asked for only when it is there.
- To `readText`, `''` is absent for every kind but text, as ever. `write` gives `null`. No state, form, route param or environment variable takes an optional: each has an empty value or a default for what is left out.

To refuse an absent value, and take an empty one, wrap it in a [`present`](#fieldpresent) instead.

A kind that is not wrapped can be left out too. Use `optional` where that has to be told apart: `field.string()` reads an absent value as `''`, and `field.integer()` takes `null` as one.

### Errors

Each is a type error as well, and a `TypeError` where the builder is called:

| Message                                                                                       | When                                                                                  |
| --------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------- |
| `field.optional: takes no declaration with a default, which it would never read`              | `inner` has a `default`. Leave `optional` out: a default is read for an absent value. |
| `field.optional: takes no required declaration — optional reads an absent value as undefined` | `inner` is `required`. For text, use `minLength: 1` instead.                          |
| `field.optional: takes no optional declaration`                                               | `inner` is an `optional`.                                                             |
| `field.nullable: takes no optional declaration — write field.optional(field.nullable(…))`     | The two are the other way round.                                                      |
| `field.list: takes no optional item — a list has no absent one`                               | A list's `item` is an `optional`.                                                     |

### Example

```ts
const reports = field.object({
  type: field.optional(field.string({ minLength: 1 })),
  page: field.integer({ min: 1, default: 1 }),
});

read(reports, {}).value; // { type: undefined, page: 1 }
read(reports, { type: '' }).issues; // [{ path: ['type'], flag: 'tooShort', … }]
```

## `field.present`

```ts
function present<F extends Field>(inner: F): Field<ValueOf<F>>;
```

A value that has to be there and may be empty: the text of an edit, where `''` deletes what it replaces, or a list whose `[]` says there is none. Without it, `field.string()` reads an absent value as `''`, and `required: true` refuses `''` as well.

### Parameters

| Name    | Type    | Description                                                                                                                               |
| ------- | ------- | ----------------------------------------------------------------------------------------------------------------------------------------- |
| `inner` | `Field` | The declaration of the value. A kind that has an empty value: `string` and the other text kinds, `boolean`, `list`, `record` or `object`. |

It takes no options. The bounds and the `description` are the inner declaration's.

### Returns

A `Field` whose value is the inner one.

### Behavior

- An absent value, `undefined` or `null`, is `valueMissing`. An object is refused as a whole, once, and its fields are not read.
- Every other value is read by `inner`: `''`, `false`, `[]` and `{}` are values. As in a [`nullable`](#fieldnullable), `''` is held to the constraints of its text: it is `tooShort` for a `minLength`, and no e-mail or URL.
- A refused value reads as the empty value of `inner`, as it does unwrapped, and its issues name `inner` as the `field`.
- To `readText`, `''` is there for text and absent for the other kinds, as ever. `write` gives `null`. No state, form, route param or environment variable takes a present: each already has a meaning for what is left out.

For a kind without an empty value, such as a number or a date, `required: true` says the same.

### Errors

Each is a type error as well, and a `TypeError` where the builder is called:

| Message                                                                                          | When                                                                      |
| ------------------------------------------------------------------------------------------------ | ------------------------------------------------------------------------- |
| `field.present: takes no declaration with a default, which it would never read`                  | `inner` has a `default`.                                                  |
| `field.present: takes no required declaration — present itself refuses an absent value`          | `inner` is `required`.                                                    |
| `field.present: takes no integer declaration, which refuses an absent value with required: true` | `inner` is a number, an `enum`, a date, a time, a `file` or an `unknown`. |
| `field.present: takes no union declaration, which refuses an absent value already`               | `inner` is a `union`, an `either` or a `nullable`.                        |
| `field.present: takes no optional declaration, which reads an absent value as undefined`         | `inner` is an `optional`.                                                 |
| `field.present: takes no present declaration`                                                    | `inner` is a `present`.                                                   |
| `field.nullable: takes no present declaration — nullable itself refuses an absent value`         | A `present` in a `nullable`.                                              |
| `field.optional: takes no present declaration — optional reads an absent value as undefined`     | A `present` in an `optional`.                                             |

### Example

```ts
const change = field.object({
  before: field.string({ required: true }),
  after: field.present(field.string()),
});

read(change, { before: 'a', after: '' }).issues; // []
read(change, { before: 'a' }).issues; // [{ path: ['after'], flag: 'valueMissing', … }]
```

## `field.file`

```ts
function file(options?: {
  accept?: string;
  required?: boolean;
  messages?: FieldMessages;
  description?: string;
}): Field<File | undefined>;
```

### Returns

A `Field<File | undefined>`, or `Field<File>` with `required: true`. It takes no default.

### Behavior

- To `readText`, a `File` with no name and no bytes, which an empty file input submits, is absent.
- A value that is not a `File` is `typeMismatch`.
- `accept` is not checked when reading. `@k8ordo/form` puts it on the input.
