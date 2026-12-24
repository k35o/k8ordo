# Fields

A state's fields are `@k8ordo/field` declarations. Each place accepts the kinds it can hold and refuses the rest when the definition is created.

## What each place accepts

| Place                           | Accepted                                                             | Refused                                                       |
| ------------------------------- | -------------------------------------------------------------------- | ------------------------------------------------------------- |
| `url`                           | the scalar kinds, and a `list` of a scalar kind without a `default`  | `object`, a list of lists or objects, a list with a `default` |
| `hash`                          | one scalar kind                                                      | `list`, `object`                                              |
| `entry`, local, session, cookie | the scalar kinds, and lists and objects of them, nested to any depth | —                                                             |

The scalar kinds are `string`, `email`, `url`, `tel`, `number`, `integer`, `boolean`, `enum`, `date`, `time` and `datetime`. No place accepts `password`, `file`, `record`, `union`, `either`, `unknown`, `nullable`, `optional`, `present` or `required: true`: a state reads an absent value as its default. Only `url` accepts `messages`, which a GET form over the url declaration shows.

## Values

Each field's value has the type `@k8ordo/field` gives it:

- text kinds are `string`, `''` when absent;
- `boolean` is `boolean`, `false` when absent;
- `list` is an array, `[]` when absent;
- `number`, `integer`, `enum`, `date`, `time` and `datetime` are `undefined` when absent, unless the field has a `default`;
- `object` is an object of its fields' values.

`url` and `hash` hold strings, read as a form's controls are (`@k8ordo/field`'s `readText`): `?page=2` is the number `2`, `?on=true` is `true`, and an empty param is absent. `entry`, local, session and cookie hold JSON, read by type (`@k8ordo/field`'s `read`): a number field takes a JSON number, a boolean `true` or `false`, and `null` is absent; a stored `"2"` for a number field is refused.

A value the field refuses, such as one outside `min` and `max`, a string that does not match `pattern`, or a value not in the enum, reads as the field's default, or its empty value without one. A list drops the items it refuses and keeps the rest.

## Errors

A field a place cannot hold throws a `TypeError` when the definition is created, in this form:

```text
<api>: <place> field "<name>" <problem>
```

`<api>` is the definer, such as `definePageState`, and `<place>` is `url`, `hash`, `entry`, `local`, `session` or `cookie`. A nested field is named `tags[]` for a list's items and `draft.title` for an object's field.

| `<problem>`                                                                                                  | Cause                                                                                             |
| ------------------------------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------- |
| `is a <kind>, which a state never holds`                                                                     | a `password`, `file`, `record`, `union`, `either`, `unknown`, `nullable`, `optional` or `present` |
| `is required — a state reads an absent value as its default`                                                 | `required: true`                                                                                  |
| `has messages — a state shows a visitor no refusal; only a GET form whose fields are a url declaration does` | `messages` outside `url`                                                                          |
| `is a list of <kind>, which a URL cannot spell`                                                              | a url list of lists or objects                                                                    |
| `is a list with a default — an absent param and an empty list are the same URL, so its default is always []` | a url list with a `default`                                                                       |
| `is an object, which a URL param cannot spell`                                                               | an object in `url`                                                                                |
| `is a <kind>, which a fragment cannot spell`                                                                 | a list or an object in `hash`                                                                     |

TypeScript refuses the same declarations, except a url list with a `default`.

## Types

| Type                          | What it is                                                                       |
| ----------------------------- | -------------------------------------------------------------------------------- |
| `UrlField`, `UrlFields`       | A field, and a record of fields, that `url` accepts.                             |
| `HashField`                   | The field `hash` accepts.                                                        |
| `StoredField`, `StoredFields` | A field, and a record of fields, that `entry`, local, session and cookie accept. |
