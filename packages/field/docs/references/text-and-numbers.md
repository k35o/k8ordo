# Text and numbers

The kinds whose value is a string or a number, and how each is checked.

## `field.string`, `field.email`, `field.url`, `field.tel`, `field.password`

```ts
function string(options?: {
  default?: string;
  minLength?: number;
  maxLength?: number;
  pattern?: string;
  required?: boolean;
  messages?: FieldMessages;
  description?: string;
}): Field<string>;
```

The five text kinds take the same options. `email`, `url`, `tel` and `password` have the same signature.

### Parameters

| Name          | Type            | Description                                                                                                              |
| ------------- | --------------- | ------------------------------------------------------------------------------------------------------------------------ |
| `default`     | `string`        | What an absent value reads as.                                                                                           |
| `minLength`   | `number`        | The shortest length, in UTF-16 code units.                                                                               |
| `maxLength`   | `number`        | The longest length, in UTF-16 code units. `'😀'` is 2.                                                                   |
| `pattern`     | `string`        | A regular expression the whole value must match, applied as `^(?:pattern)$` with the `v` flag, as the HTML attribute is. |
| `required`    | `boolean`       | Refuses `''` and an absent value.                                                                                        |
| `messages`    | `FieldMessages` | The words for each flag.                                                                                                 |
| `description` | `string`        | What the value is, for a [JSON Schema](standard-schema.md).                                                              |

### Returns

A `Field<string>`. The value is never `undefined`.

### Behavior

- A value that is not a string is `typeMismatch`.
- `''` is a value. `read` holds it to the constraints like any other text. From a form, a URL or a stored row it is never `tooShort` or `patternMismatch`, since that is how an empty control spells "nothing entered". With `required` it is `valueMissing`. See [Absence](declaring.md#absence).
- The checks run in this order: `email` must be a valid e-mail address by HTML's definition, `url` must pass `URL.canParse` (a relative URL is refused), then `minLength` (`tooShort`), `maxLength` (`tooLong`) and `pattern` (`patternMismatch`).
- `tel` and `password` read as `string` does. They exist so that `@k8ordo/form` renders `type="tel"` and `type="password"`.

### Example

```ts
const handle = field.string({
  minLength: 3,
  maxLength: 20,
  pattern: '[a-z0-9_]+',
});
const contact = field.email({ required: true });
```

## `field.number`, `field.integer`

```ts
function number(options?: {
  default?: number;
  min?: number;
  max?: number;
  step?: number;
  required?: boolean;
  messages?: FieldMessages;
  description?: string;
}): Field<number | undefined>;
```

`integer` has the same signature. It refuses a fraction, and an integer a JavaScript number cannot tell from its neighbours.

### Parameters

| Name          | Type            | Description                                                        |
| ------------- | --------------- | ------------------------------------------------------------------ |
| `default`     | `number`        | What an absent value reads as.                                     |
| `min`         | `number`        | The smallest value. For `integer`, `-9007199254740991` without it. |
| `max`         | `number`        | The largest value. For `integer`, `9007199254740991` without it.   |
| `step`        | `number`        | The step, counted from `min` (else from 0).                        |
| `required`    | `boolean`       | Refuses an absent value.                                           |
| `messages`    | `FieldMessages` | The words for each flag.                                           |
| `description` | `string`        | What the value is, for a [JSON Schema](standard-schema.md).        |

### Returns

A `Field<number | undefined>`, or `Field<number>` with a `default` or `required: true`.

### Behavior

- `read` takes a finite JavaScript number. A string, `NaN`, `Infinity` and any other value are `typeMismatch`.
- `readText` takes a string in HTML's floating-point spelling: `'2e1'`, `'-0.5'` and `'.5'` are read, while `'0x10'`, `' 2'`, `'+1'`, `'1.'`, `'Infinity'` and `'1e999'` are `badInput`.
- An `integer` stops at the safe integers, `Number.MIN_SAFE_INTEGER` and `Number.MAX_SAFE_INTEGER`, where it declares no nearer bound: `2 ** 53` and `1e300` are `rangeOverflow`, by `read` and by `readText`. An id with more digits is a string. `number` has no such end.
- The checks run in this order: `min` (`rangeUnderflow`), `max` (`rangeOverflow`), a fraction for `integer` (`stepMismatch`), then `step` (`stepMismatch`). With `min: 1, step: 2`, 5 passes and 4 fails.

### Example

```ts
const page = field.integer({ min: 1, default: 1 });
const price = field.number({ min: 0, step: 0.01 });
```
