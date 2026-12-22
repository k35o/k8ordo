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
