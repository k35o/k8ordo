# Declaring values

`field` holds one builder per kind of value, and `nullable` and `optional`, which wrap one. Each returns a declaration: frozen plain data that a package reads.

## `field`

```ts
const field: {
  string; email; url; tel; password;
  number; integer;
  boolean; enum;
  date; time; datetime;
  file; list; object; record; union; either; unknown;
  nullable; optional;
};
```

Each builder takes the kind's options and returns a `Field` whose value type follows from them. The kinds are described in [Text and numbers](text-and-numbers.md), [Choices and dates](choices-and-dates.md) and [Lists, objects and files](lists-and-objects.md).

### Shared options

| Name          | Type             | Description                                                                                                                                                                                                                                   |
| ------------- | ---------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `default`     | the kind's value | What an absent value reads as. Not taken by `file`, `object`, `record`, `union`, `either` or `unknown`.                                                                                                                                       |
| `required`    | `boolean`        | Asks for a value that is filled in: refuses `''` and `false` as `valueMissing`, and an absent value wherever it is read. Not taken by `list`, `object`, `record`, `union`, `either` or `unknown`.                                             |
| `messages`    | `FieldMessages`  | The words a form shows, by flag: `{ rangeUnderflow: 'Pick 1 or more' }`. A value may be a function, such as `() => text({ … })` of `@k8ordo/i18n`, called where it is shown. Not taken by `object`, `record`, `union`, `either` or `unknown`. |
| `description` | `string`         | What the value is, for whoever fills it in from a JSON Schema: `toStandardSchema` writes it there. Taken by every kind.                                                                                                                       |

### Returns

A frozen object holding the options and `'~kind'`. `field.integer({ min: 1, default: 1 })` is structurally `{ min: 1, default: 1, '~kind': 'integer' }`. It is plain data, so a declaration made for a state can be read by a form.

### Behavior

- What an absent value reads as depends on where it comes from: see [Absence](#absence).
- `''` is a value for text, not absence. It reads as `''` even when there is a default.
- `ValueOf`, the value type a form, a state and a route param give, has no `undefined` when the kind has an empty value (text, boolean, list, object, record), or when there is a `default` or `required: true`. Read as JSON, an absent value is refused, so [`OutputOf`](standard-schema.md#types) has one for an `optional` alone.
- Enum values and defaults are typed as literals without `as const`.
- The type of the declaration keeps `required: true`, `messages`, and a boolean's `default: true` only when they are written as literals. A package that refuses one of them does it by type, and by name at run time for a non-literal.
- `description` changes nothing about reading, and no package shows it to a visitor. It is text alone, in one language: a declaration of a tool's argument is read by a model, not by the person using the page.
- The default is read through the declaration itself, so a default the constraints refuse throws where the builder is called. `''` passes there, since a form and a URL hold it whatever the constraints; [`toStandardSchema`](standard-schema.md#errors) refuses such a default, since JSON holds `''` to them.
- A bound, step or length the browser would ignore as an attribute throws where the builder is called, since `read` would still apply it and the two sides would disagree.

### Errors

Every builder throws a `TypeError` that starts with `field.<kind>:`, for the first problem it finds:

| Message                                                                       | When                                                                                         |
| ----------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------- |
| `field.string: takes no "min"`                                                | An option the kind does not take. All of them are listed.                                    |
| `field.date: min "tomorrow" is not a date the input submits`                  | A date, time or datetime bound the input could not submit.                                   |
| `field.number: step NaN is not a finite number`                               | A number's `min`, `max` or `step` that is not finite.                                        |
| `field.integer: min 1.5 is not an integer`                                    | An integer's `min`, `max` or `step` that is not whole.                                       |
| `field.integer: max 9007199254740992 is not a safe integer`                   | An integer's `min`, `max` or `step` beyond `Number.MAX_SAFE_INTEGER`.                        |
| `field.number: step 0 is not above 0`                                         | A `step` of 0 or below.                                                                      |
| `field.string: minLength -1 is not a non-negative integer`                    | A length, or a `min` or `max` of a list or a record, below 0 or not whole.                   |
| `field.integer: min 2 is above max 1`                                         | `min` is above `max`.                                                                        |
| `field.string: minLength 5 is above maxLength 3`                              | `minLength` is above `maxLength`.                                                            |
| `field.enum: needs at least one value`                                        | An enum with no values.                                                                      |
| `field.enum: lists a value twice: ["a","b","a"]`                              | An enum with a repeated value.                                                               |
| `field.enum: mixes strings and numbers: [1,"1"]`                              | An enum with values of both types. A type error too.                                         |
| `field.enum: value 9007199254740992 is not a safe integer`                    | A number of an enum that is beyond the safe integers. One that is not finite is refused too. |
| `field.string: pattern "(" is not a regular expression the v flag accepts`    | A `pattern` the `v` flag refuses.                                                            |
| `field.integer: default 0 is refused by its own constraints (rangeUnderflow)` | A default the declaration's own constraints refuse, with the flag.                           |

An unknown option in an object literal, an enum default outside its values, `required` on a list and `default` on a file are type errors as well.

### Example

```ts
import { field } from '@k8ordo/field';

export const page = field.integer({
  min: 1,
  default: 1,
  messages: { rangeUnderflow: 'Pick page 1 or later' },
});
```

## Absence

A form leaves a control empty, a URL leaves a param out, a stored row was written before the field existed, and a caller of an API forgets a key. The declaration is the same, and the reader decides what each means:

| A declaration without `optional`, `nullable` or `default` | [`read`](reading.md#read), `toStandardSchema` | [`readText`](reading.md#readtext)                         | [`salvage`](reading.md#salvage)   |
| --------------------------------------------------------- | --------------------------------------------- | --------------------------------------------------------- | --------------------------------- |
| No value                                                  | `valueMissing`                                | the kind's empty value, or `valueMissing` when `required` | the kind's empty value            |
| `null`                                                    | `typeMismatch`                                | no string is `null`                                       | the kind's empty value            |
| `''` for text                                             | a value, held to the constraints              | a value, whatever the constraints                         | a value, whatever the constraints |
| `''` for another kind                                     | a value of the wrong type                     | no value                                                  | a value of the wrong type         |
| `false`, `[]`, `{}`                                       | a value                                       | a value                                                   | a value                           |

- The kind's empty value is `''` for text, `false` for a boolean, `[]` for a list, `{}` for a record, each field's own for an object, and `undefined` for the rest. A [`union`](lists-and-objects.md#fieldunion) and an [`either`](lists-and-objects.md#fieldeither) have none, and `readText` refuses an absent one.
- A `default` is what every reader gives for no value, unless `required` stands beside it. It does not stand for `null` in `read`.
- An [`optional`](lists-and-objects.md#fieldoptional) reads no value as `undefined`, and a [`nullable`](lists-and-objects.md#fieldnullable) reads `null` as `null`.
- `required: true` refuses `''` and `false` too, in `read` and `readText`. For a kind that has no empty value, such as a number or a date, `read` refuses the same with it or without it: write it only where a form reads the declaration too.
- The optional text of a form is often left empty, so `field.string({ minLength: 3 })` takes `''` there. In JSON a caller that has nothing to say leaves the key out, so `field.optional(field.string({ minLength: 3 }))` takes no key and refuses `''` as `tooShort`. A tool's caller that may send `''` as well needs a declaration that says so, such as a `pattern` that matches it.

```ts
const change = field.object({
  before: field.string({ required: true }), // sent, and not ''
  after: field.string(), // sent, and may be ''
  note: field.optional(field.string()), // may be left out
});

read(change, { before: 'a', after: '' }).issues; // []
read(change, { before: 'a' }).issues; // [{ path: ['after'], flag: 'valueMissing', … }]
```
