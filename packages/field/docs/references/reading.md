# Reading

Reading what a place holds through a declaration, spelling a value back as URL strings, and wording a refusal for a log.

## `read`

```ts
function read(field: FieldData, input: unknown): Reading;
```

Reads `input` through `field`.

### Parameters

| Name    | Type        | Description                                                                                                     |
| ------- | ----------- | --------------------------------------------------------------------------------------------------------------- |
| `field` | `FieldData` | A declaration.                                                                                                  |
| `input` | `unknown`   | What a place holds: a string, the strings of a repeated param, or a value from JSON, a history entry or a form. |

### Returns

```ts
type Reading = {
  value: unknown;
  issues: readonly Issue[];
};

type Issue = {
  path: readonly (string | number)[];
  flag: Flag;
  field: FieldData;
};
```

`value` is the reading with every refused part replaced by its fallback. `issues` lists every refusal, depth first, with the path from the value read.

### Behavior

- It throws nothing for a declaration a builder made.
- A place that salvages, such as a page state, takes `value`. A place that refuses, such as a form or a route param, looks at `issues` first.
- A scalar kind handed an array reads its first string, as a repeated query param would.
- `value` is typed `unknown`. A package that reads a declaration types it with `ValueOf`.

### Example

```ts
read(field.object({ page: field.integer({ min: 1, default: 1 }) }), {
  page: '0',
});
// { value: { page: 1 }, issues: [{ path: ['page'], flag: 'rangeUnderflow', field: … }] }
```

## `write`

```ts
function write(field: FieldData, value: unknown): readonly string[] | null;
```

Spells a value as the strings a place that holds strings keeps, such as a URL's query or a form's echo.

### Returns

The strings, or `null` when the kind or the value cannot be written as strings.

### Behavior

- `undefined` and the kind's empty value — `''` for text, `false` for a boolean, `[]` for a list — give `[]`, since an absent value reads as them when the declaration has no default.
- A value equal to the default is written like any other. A place that reads an absent value as the default leaves it out itself, as `@k8ordo/state` does in a URL.
- A number gives `String(value)`, a boolean `'true'` or `'false'`, and text, an enum, a date or a time the string itself.
- A list gives one string per item, an empty item included. A list of lists or objects gives `null`.
- A file, an object, and a value of the wrong JavaScript type give `null`. The caller throws under its own name.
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

The flags are the names of HTML's `ValidityState`, plus two for list counts.

| Flag              | Set when                                                      |
| ----------------- | ------------------------------------------------------------- |
| `valueMissing`    | A required value is absent, or a required boolean is `false`. |
| `typeMismatch`    | The input is not the kind's type, or not an enum's value.     |
| `badInput`        | A number or a date that cannot be read.                       |
| `patternMismatch` | Text that does not match `pattern`.                           |
| `tooShort`        | Text shorter than `minLength`.                                |
| `tooLong`         | Text longer than `maxLength`.                                 |
| `rangeUnderflow`  | A number or a date below `min`.                               |
| `rangeOverflow`   | A number or a date above `max`.                               |
| `stepMismatch`    | A number off its `step`, or an integer with a fraction.       |
| `tooFew`          | A list with fewer items than `min`.                           |
| `tooMany`         | A list with more items than `max`.                            |
