# Choices and dates

The kinds that pick from fixed values, and the dates and times kept as strings.

## `field.boolean`

```ts
function boolean(options?: {
  default?: boolean;
  required?: boolean;
  messages?: FieldMessages;
  description?: string;
}): Field<boolean>;
```

### Returns

A `Field<boolean>`. Without a default, an absent value reads as `false`, and `read` refuses it.

### Behavior

- `read` takes `true` and `false`, and `readText` the strings `'true'` and `'false'`. Anything else, `'on'` included, is `typeMismatch`.
- With `required`, `false` is `valueMissing`, as on a required checkbox.
- `default: true` stays in the declaration's type, because a form submits an unchecked box as nothing, which would read as `true`. `@k8ordo/form` refuses it.

## `field.enum`

```ts
function enum<
  Values extends
    | readonly [string, ...string[]]
    | readonly [number, ...number[]],
>(
  values: Values,
  options?: {
    default?: Values[number];
    required?: boolean;
    messages?: FieldMessages;
    description?: string;
  },
): Field<Values[number] | undefined>;
```

### Parameters

| Name          | Type               | Description                                                                     |
| ------------- | ------------------ | ------------------------------------------------------------------------------- |
| `values`      | strings or numbers | The values it accepts. At least one, none repeated, all strings or all numbers. |
| `default`     | one of `values`    | What an absent value reads as.                                                  |
| `required`    | `boolean`          | Refuses an absent value.                                                        |
| `messages`    | `FieldMessages`    | The words for each flag.                                                        |
| `description` | `string`           | What the value is, for a [JSON Schema](standard-schema.md).                     |

### Returns

A `Field` whose value is the union of `values`, plus `undefined` unless there is a `default` or `required: true`. The values are literals without `as const`.

### Behavior

- A value in `values` passes. Anything else is `typeMismatch`: to `read`, `'1'` is not the number `1`.
- To `readText`, a number is read from the string `String` writes it as: `field.enum([10, 20])` takes `'10'`, not `'10.0'` or `'1e1'`. `write` gives that string back, so a URL or a select can hold one.
- To `readText`, `''` is absence for an enum, so it reads as the default or `undefined`; to `read`, it is a value like any other. Do not list `''` as a value of an enum a form or a URL reads.

### Example

```ts
const sort = field.enum(['new', 'old'], { default: 'new' });
const perPage = field.enum([10, 20, 50], { default: 20 }); // 10 | 20 | 50
```

## `field.date`, `field.time`, `field.datetime`

```ts
function date(options?: {
  default?: string;
  min?: string;
  max?: string;
  required?: boolean;
  messages?: FieldMessages;
  description?: string;
}): Field<string | undefined>;
```

`time` and `datetime` have the same signature.

### Returns

A `Field<string | undefined>`, or `Field<string>` with a `default` or `required: true`. The value is the string itself, never a `Date`.

### Behavior

- The formats are those of the HTML input types:
  - `date`: `YYYY-MM-DD`, a day that exists. `2026-02-30` is `badInput`, `2024-02-29` is read.
  - `time`: `HH:MM`, with optional seconds and fraction. `9:00` is `badInput`.
  - `datetime`: a date and a time joined by one `T`. A space or a `Z` is `badInput`.
- `min` and `max` are compared as strings, with the seconds filled in. With `max: '09:00'`, `'09:00:00'` passes and `'09:00:01'` is `rangeOverflow`.
- A value that is not a string is `typeMismatch`.
- The checks run in this order: format (`badInput`), `min` (`rangeUnderflow`), `max` (`rangeOverflow`).

### Example

```ts
const from = field.date({ min: '2026-01-01' });
const opensAt = field.time({ default: '09:00' });
```
