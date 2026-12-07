# Kinds

Every builder of `field`, the options it takes, and the value it reads as.
Every kind but `list` and `object` also takes `required` and `messages`
(below); `list` takes `messages`.

| Builder               | Options                                        | Value                                             |
| --------------------- | ---------------------------------------------- | ------------------------------------------------- |
| `field.string()`      | `default`, `minLength`, `maxLength`, `pattern` | `string`                                          |
| `field.email()`       | same as `string`                               | `string`                                          |
| `field.url()`         | same as `string`                               | `string`                                          |
| `field.tel()`         | same as `string`                               | `string`                                          |
| `field.password()`    | same as `string`                               | `string`                                          |
| `field.number()`      | `default`, `min`, `max`, `step`                | `number \| undefined`                             |
| `field.integer()`     | `default`, `min`, `max`, `step`                | `number \| undefined`                             |
| `field.boolean()`     | `default`                                      | `boolean`                                         |
| `field.enum(values)`  | `default` (one of `values`)                    | `values[number] \| undefined`                     |
| `field.date()`        | `default`, `min`, `max`                        | `string \| undefined` (`YYYY-MM-DD`)              |
| `field.time()`        | `default`, `min`, `max`                        | `string \| undefined` (`HH:MM`, seconds optional) |
| `field.datetime()`    | `default`, `min`, `max`                        | `string \| undefined` (`YYYY-MM-DDTHH:MM`)        |
| `field.file()`        | `accept`                                       | `File \| undefined`                               |
| `field.list(item)`    | `default`, `min`, `max` (a count of items)     | the item's value, never `undefined`, as an array  |
| `field.object({ … })` | —                                              | each field's value, by key                        |

A `default`, or `required: true`, takes `undefined` out of the value:
`field.integer({ default: 1 })` and `field.integer({ required: true })` are
both `number`. Text has `''` and a boolean `false` as their empty value, so
they never read as `undefined`.

## `required`

Refuses an absent value as `valueMissing`: `undefined`, `null`, `''`, an empty
`File`, and a `boolean` that is `false` — the same as `required` on a checkbox.

## `messages`

The words for a refusal, by flag, ahead of the ones a form has built in:

```ts
field.string({
  minLength: 8,
  messages: { tooShort: 'At least 8 characters' },
});
```

A word is a string, or a function that returns one where it is shown — a
`() => text({ … })` of `@k8ordo/i18n` follows the current locale that way. The flags are
listed in [reading.md](reading.md).

## Text

`string`, `email`, `url`, `tel` and `password` read a string. `email` is
checked by HTML's own pattern for `<input type="email">`, `url` by
`URL.canParse`. `minLength` and `maxLength` count UTF-16 code units, as the
attributes do, and an empty value is never `tooShort`. `pattern` matches the
whole value with the `v` flag, as the attribute does.

`password` reads as `string` does; it exists for a form, where it derives
`<input type="password">`.

## Numbers

`number` and `integer` read a number, or a string in HTML's valid
floating-point spelling — `0x10`, `' 2'` and `Infinity` are `badInput`.
`integer` refuses a fraction as `stepMismatch`. `step` counts from `min`, or
from `0`.

## `boolean`

Reads `true` and `false`, and the strings `'true'` and `'false'`; anything
else is `typeMismatch`. A form submits a checked box as `'true'` and an
unchecked one as nothing, which reads as the default — which is why
`@k8ordo/form` refuses a boolean that defaults to `true`.

## `enum`

`field.enum(['new', 'old'], { default: 'new' })`. The values are read as
literals; a default that is not one of them is a type error. An enum needs at
least one value, and lists each once.

## Dates and times

A date and a time are their strings: `date` is `YYYY-MM-DD`, `time` is `HH:MM`
with optional seconds and fraction, `datetime` is the local
`YYYY-MM-DDTHH:MM` — what the input types submit, and what JSON keeps.
`2026-02-30` is `badInput`. `min` and `max` are compared on the string, with
seconds and fraction filled in.

## `file`

Reads a `File`; an empty one (no name, no bytes) is absent. `accept` is
handed to the form's `<input type="file">` and is not checked on reading.

## `list`

`field.list(item, { min, max })` reads an array, each item through `item`.
An absent item is skipped, and an item `item` refuses is dropped from the
value, with its issue. `min` and `max` count the items it kept (`tooFew`,
`tooMany`). An item never reads as `undefined`.

## `object`

`field.object({ q: field.string(), page: field.integer() })` reads each key
by property access, and only its declared keys. It takes no options.
