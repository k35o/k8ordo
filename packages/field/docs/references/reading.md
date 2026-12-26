# Reading

Reading a value through a declaration — as JSON holds it, from the strings a place holds, or as it was stored earlier — spelling a value back as those strings, and wording a refusal for a log.

## `read`

```ts
function read(field: FieldData, input: unknown): Reading;
```

Reads `input` as JSON holds it — a request body, a tool's input, a message — by the declaration's types.

### Parameters

| Name    | Type        | Description                                                 |
| ------- | ----------- | ----------------------------------------------------------- |
| `field` | `FieldData` | A declaration.                                              |
| `input` | `unknown`   | A value as JSON holds it, or as `structuredClone` keeps it. |

### Returns

```ts
type Reading = {
  value: unknown;
  issues: readonly Issue[];
};

type Issue = {
  path: readonly (string | number)[];
  flag: Flag;
  field: Exclude<FieldData, NullableData | OptionalData>;
};
```

A refusal of a `union`'s key carries an `enum` of the variants' names as its `field`. A value that fits none of an `either`'s declarations is refused with the `either` as its `field`, and one that breaks a constraint with the declaration it was read by.

`value` is the reading with every refused part replaced by its fallback. `issues` lists every refusal, depth first, with the path from the value read. `field` is the declaration that refused, which for a `nullable` or an `optional` is the one inside.

### Behavior

- It throws nothing for a declaration a builder made.
- Look at `issues` before taking `value`, which holds a fallback for each part refused.
- An absent value, a key that is not there or `undefined`, is `valueMissing`, unless the declaration is an [`optional`](lists-and-objects.md#fieldoptional) or has a `default`. An object, a list or a union that is absent is refused once, where it is. [Absence](declaring.md#absence) sets the readers side by side.
- `null` is `typeMismatch`, unless the declaration is a [`nullable`](lists-and-objects.md#fieldnullable) or an [`unknown`](lists-and-objects.md#fieldunknown). It is not another spelling of absence, so neither an `optional` nor a `default` takes it.
- `''`, `false`, `[]` and `{}` are values. `''` is held to the constraints of its text, and every other kind refuses it as a value of the wrong type (a date or a time as `badInput`, a string it cannot read).
- A number or an integer takes a finite `number` only, and a boolean `true` or `false` only. A string spelling one, such as `'2'` or `'true'`, is `typeMismatch`.
- An `unknown` returns the input as it is, and only `undefined` is absent to it.
- A list takes an array. A `null` item in it is `typeMismatch` at its index and is left out, unless the item is a `nullable` or an `unknown`. A scalar handed an array is `typeMismatch`.
- An object takes a plain object and reads only its declared keys. Other keys are ignored. A record takes a plain object and reads every key, leaving out a value it refuses. A union reads the variant its key names, and an either the declaration of the value's JSON type.
- `value` is typed `unknown`. Where a refused value is of no use, [`parse`](standard-schema.md#parse) returns either the value, typed from the declaration, or the refusals.

### Example

```ts
const order = field.object({ page: field.integer({ min: 1, default: 1 }) });

read(order, { page: 0 });
// { value: { page: 1 }, issues: [{ path: ['page'], flag: 'rangeUnderflow', field: … }] }
read(order, { page: '2' });
// { value: { page: 1 }, issues: [{ path: ['page'], flag: 'typeMismatch', field: … }] }
read(order, {});
// { value: { page: 1 }, issues: [] }
read(field.object({ id: field.integer() }), {});
// { value: { id: undefined }, issues: [{ path: ['id'], flag: 'valueMissing', field: … }] }
```

## `readText`

```ts
function readText(field: FieldData, input: unknown): Reading;
```

Reads the strings a place holds — a URL's query, a form's entries, an environment variable, a route param — as the declaration's kinds, then checks them as `read` does.

### Parameters

| Name    | Type        | Description                                                                                                                                                   |
| ------- | ----------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `field` | `FieldData` | A declaration.                                                                                                                                                |
| `input` | `unknown`   | A string, the strings of a repeated param, a form's `File`, or a record or an array of these for an object or a list, as `FormData` and a query lay them out. |

### Returns

A `Reading`, as `read` returns.

### Behavior

- A number or an integer is read as a number input submits it, HTML's floating-point spelling: `'2e1'` is `20`, and `'0x10'`, `' 2'` and `'Infinity'` are `badInput`.
- A boolean is `'true'` or `'false'`. Any other string is `typeMismatch`.
- `undefined` is absent, and so are `''` for every kind but text and an empty `File`, which is what an empty control submits.
- A scalar handed an array reads its first string, as a repeated query param would.
- A list skips its absent items, so the empty controls of a list are not read as items.
- An absent value reads as the `default`, else as the kind's empty value, and is `valueMissing` where the declaration is `required`, a `nullable`, a `union` or an `either`.
- After a string is read as its kind, the checks are `read`'s: the same range, length, pattern, step and count, refused under the same flags. Text that is `''` is held to none of them, since that is what an empty control submits, unless a `nullable` or an `optional` wraps it.

### Example

```ts
readText(field.object({ page: field.integer({ min: 1, default: 1 }) }), {
  page: '0',
});
// { value: { page: 1 }, issues: [{ path: ['page'], flag: 'rangeUnderflow', field: … }] }
```

## `salvage`

```ts
function salvage(field: FieldData, input: unknown): unknown;
```

Reads a value the application stored earlier — a row of storage, a history entry — perhaps by an older version of the declaration, as the best value the declaration can make of it.

### Returns

The value. What was refused is not reported: whoever wrote the row is not there to correct it.

### Behavior

- An absent value and `null` read as the `default`, else as the kind's empty value, `required` or not. So a field added since the row was written reads as its default.
- A value of the wrong type, or one the constraints refuse, reads as if it were absent. A string spelling a number is one of the wrong type, as it is to `read`.
- A list or a record keeps the items it accepts, and an object is read field by field, so one stale part leaves the rest as it was.
- `''` is a value of text, whatever its constraints.
- `null` is a value to a `nullable` and an `unknown`.

### Example

```ts
const prefs = field.object({
  view: field.enum(['grid', 'table'], { default: 'grid' }),
  tags: field.list(field.string()),
});

salvage(prefs, { view: 'cards' }); // { view: 'grid', tags: [] }
```

## `write`

```ts
function write(field: FieldData, value: unknown): readonly string[] | null;
```

Spells a value as the strings a place that holds strings keeps, such as a URL's query or a form's echo, for `readText` to read back.

### Returns

The strings, or `null` when the kind or the value cannot be written as strings.

### Behavior

- `undefined` and the kind's empty value — `''` for text, `false` for a boolean, `[]` for a list, `{}` for a record — give `[]`, since an absent value reads as them when the declaration has no default.
- A value equal to the default is written like any other. A place that reads an absent value as the default leaves it out itself, as `@k8ordo/state` does in a URL.
- A number gives `String(value)`, a boolean `'true'` or `'false'`, and text, an enum, a date or a time the string itself.
- A list gives one string per item, an empty item included. A list of lists or objects gives `null`.
- A file, an object, a record, a union, an either, an unknown, a nullable, an optional, and a value of the wrong JavaScript type give `null`. The caller throws under its own name.
- It does not check constraints: `write(field.integer({ min: 1 }), 0)` gives `['0']`. Read a value before writing it.

### Example

```ts
const page = field.integer({ min: 1, default: 1 });

write(page, 1); // ['1']
write(field.string({ default: 'all' }), ''); // []
write(field.list(field.string()), ['a', '']); // ['a', '']
```

## `explain`

```ts
function explain(issue: Issue): string;
```

Words an issue in English for a developer's log, such as `is below 1` or `is missing`.

### Behavior

- It never includes the refused value, since the input may be a secret such as an environment variable.
- It may include the declaration's own bounds and pattern.
- A visitor sees `@k8ordo/form`'s words, not these.

## Flags

The flags are the names of HTML's `ValidityState`, plus two for the counts of a list or a record.

| Flag              | Set when                                                                                                                                                                |
| ----------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `valueMissing`    | A value that has to be there is absent, or a required text is `''` or a required boolean `false`.                                                                       |
| `typeMismatch`    | The input is not the kind's type, not an enum's value, not the name of a union's variant, or fits none of an either's declarations. So is `null` that nothing declares. |
| `badInput`        | A number or a date that cannot be read from its string.                                                                                                                 |
| `patternMismatch` | Text that does not match `pattern`.                                                                                                                                     |
| `tooShort`        | Text shorter than `minLength`.                                                                                                                                          |
| `tooLong`         | Text longer than `maxLength`.                                                                                                                                           |
| `rangeUnderflow`  | A number or a date below `min`, or an integer below the safe ones.                                                                                                      |
| `rangeOverflow`   | A number or a date above `max`, or an integer above the safe ones.                                                                                                      |
| `stepMismatch`    | A number off its `step`, or an integer with a fraction.                                                                                                                 |
| `tooFew`          | A list or a record with fewer items than `min`.                                                                                                                         |
| `tooMany`         | A list or a record with more items than `max`.                                                                                                                          |
