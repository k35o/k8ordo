# defineForm

The one definition of a form: its fields, declared with `@k8ordo/field`, and the rules across them.

## `defineForm`

```ts
function defineForm<const Fields extends FormFieldsDeclaration>(definition: {
  readonly fields: Fields;
  readonly rules?: ReadonlyArray<Rule<FieldPathsOf<Fields>>>;
}): FormDefinition<Fields>;
```

### Parameters

| Name                | Type                         | Description                                                                                       |
| ------------------- | ---------------------------- | ------------------------------------------------------------------------------------------------- |
| `definition.fields` | `@k8ordo/field` declarations | The form's fields. A page state's `url` declaration is accepted as it is.                         |
| `definition.rules`  | `Rule[]`                     | Checks across fields. See [Rules](rules.md). Their paths are typed, so a typo is a compile error. |

### Returns

`{ fields, rules }`, with `rules` defaulting to `[]`.

### Behavior

- It takes no id: a form has no store and no key.
- Put it in a module without a directive, which the server imports and the client imports as a type only.
- Nested objects become dotted names (`address.city`) and nest in `form.fields`, a list of objects becomes repeated rows, and a list of an enum becomes a checkbox group. See [Fields](fields.md).

### Errors

A shape no form can submit throws a `TypeError` naming the field:

| Message                                                                                                                                                     | When                                                    |
| ----------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------- |
| `defineForm: field "a.b" has a name with . [ or ], which a control name cannot carry`                                                                       | A key holds `.`, `[` or `]`.                            |
| `defineForm: field "agree" is a boolean that defaults to true — an unchecked box submits nothing, which reads as the default, so false could never be sent` | A boolean with `default: true`. It is a type error too. |
| `defineForm: field "tags" is a list inside a repeated row, which no form can submit`                                                                        | A list inside a row (a checkbox group is allowed).      |
| `defineForm: field "grid" is a list of lists, which no form can submit`                                                                                     | A list of lists.                                        |
| `defineForm: field "note" is nullable, and no form can submit null`                                                                                         | A `nullable`. It is a type error too.                   |
| `defineForm: field "note" is optional, and a form submits an empty control as an empty value`                                                               | An `optional`. It is a type error too.                  |
| `defineForm: field "note" is present, and a form cannot tell an absent value from an empty one`                                                             | A `present`. It is a type error too.                    |
| `defineForm: field "labels" is a record, and a form has no control for its keys`                                                                            | A `record`. It is a type error too.                     |
| `defineForm: field "rows" is a list of records, which no form can submit`                                                                                   | A list of a `record`. It is a type error too.           |
| `defineForm: field "body" is unknown, and a control submits a value of some kind`                                                                           | An `unknown`. It is a type error too.                   |
| `defineForm: field "rows" is a list of unknown items, which no form can submit`                                                                             | A list of an `unknown`. It is a type error too.         |
| `defineForm: field "target" is a union, and a form has one set of controls`                                                                                 | A `union`. It is a type error too.                      |
| `defineForm: field "id" is an either, and a field of a form is one kind`                                                                                    | An `either`. It is a type error too.                    |
| `defineForm: field "ids" is a list of eithers, which no form can submit`                                                                                    | A list of an `either`. It is a type error too.          |
| `defineForm: field "rows" is a list of unions, which no form can submit`                                                                                    | A list of a `union`. It is a type error too.            |
| `defineForm: field "tags" is a list of nullable items, which no form can submit`                                                                            | A list of a `nullable`. It is a type error too.         |
| `defineForm: field "tags" is a list of present items, which no form can submit`                                                                             | A list of a `present`. It is a type error too.          |

### Example

```ts
import { field } from '@k8ordo/field';
import { defineForm, sameAs } from '@k8ordo/form';

export const signupForm = defineForm({
  fields: {
    email: field.email({ required: true }),
    password: field.password({ required: true, minLength: 12 }),
    confirm: field.password({ required: true }),
  },
  rules: [sameAs('confirm', 'password', 'Enter the same password')],
});
```

## Types

| Type                    | What it is                       |
| ----------------------- | -------------------------------- |
| `FormDefinition`        | What `defineForm` returns.       |
| `FormFieldsDeclaration` | The declarations a form accepts. |
