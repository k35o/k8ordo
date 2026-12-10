# Fields

The control each `@k8ordo/field` kind becomes, the attributes it carries, and how `parseForm` reads it when it is left empty.

| Kind                              | `props`                                                                       | Left empty, reads as        |
| --------------------------------- | ----------------------------------------------------------------------------- | --------------------------- |
| `string`                          | `{ name, required?, minLength?, maxLength?, pattern? }`, no `type`            | `''`                        |
| `email`, `url`, `tel`, `password` | the same, with `type`                                                         | `''`                        |
| `number`                          | `{ name, type: 'number', required?, min?, max?, step: step ?? 'any' }`        | `undefined`, or the default |
| `integer`                         | the same, with `step: step ?? 1`                                              | `undefined`, or the default |
| `boolean`                         | `{ name, type: 'checkbox', value: 'true', required? }`                        | `false`                     |
| `enum`                            | `{ name, required? }`, for a select or radios                                 | `undefined`, or the default |
| `date`, `time`, `datetime`        | `{ name, type: 'date' \| 'time' \| 'datetime-local', required?, min?, max? }` | `undefined`, or the default |
| `file`                            | `{ name, type: 'file', required?, accept? }`                                  | `undefined`                 |
| `list(enum)`                      | a checkbox group: `{ name }` and its counts as rules                          | `[]`                        |
| `list(object)` or `list(scalar)`  | repeated rows: an `ArrayView` in `form.fields`                                | `[]`                        |
| `object`                          | its fields, nested in `form.fields` and named with dots (`address.city`)      | each field as above         |

`props` also carries the value a control starts from, from the action's echo or `prepareForm`'s `values`: `defaultValue`, an array for a checkbox group, or `defaultChecked` for a checkbox. A file has none.

`form.fields` types each `props` by kind: `NumberInput` for `number` and `integer`, `CheckboxInput` for `boolean`, `FileInput` for `file`, `CheckboxGroupInput` for a checkbox group, and `FieldInput` for the rest.

## Notes

- Empty text reads as `''`, not the field's default.
- A required checkbox refuses `false` with "Check this box.".
- A checkbox group's `required` mark comes from its list's `min`; no single box is required.
- For radios written by hand, take `name` and `required` from `props`, and set `defaultChecked` on each option yourself.
- A file input takes one file. Neither its type nor its size is checked when reading.
- A field's words come from its own `messages` first, then from the built-in words. See [Messages](messages.md).
