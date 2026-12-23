# Lists, objects and files

The kinds that hold other declarations, and the file a form submits.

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
