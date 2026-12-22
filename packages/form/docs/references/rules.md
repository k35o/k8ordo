# Rules

Checks across fields, evaluated the same way in the browser and on the server.

## `sameAs`

```ts
function sameAs<Field extends string>(
  field: Field,
  other: Field,
  message: string | (() => string),
): Rule<Field>;
```

Refuses `field` unless its value equals `other`'s. Two empty fields pass; mark them `required` to refuse that.

## `requiredWhen`

```ts
function requiredWhen<Field extends string>(
  field: Field,
  when: Field,
  equals: string,
  message: string | (() => string),
): Rule<Field>;
```

Refuses an empty `field` while `when` holds `equals`.

## Behavior

- Rules are data, so they cross to the browser with the fields, and one evaluator decides on both sides.
- In the browser, a broken rule is shown on `field` through `setCustomValidity`. Rules run when a field is left, while typing, and on submit. Until JavaScript runs, the browser checks no rule, since HTML has no attribute for one, and only `parseForm` refuses the submission.
- The first broken rule for a field wins, and a broken rule wins over the field's own refusal.
- A function message is called where it is reported, in that request's locale: `prepareForm` calls it as it derives, and `parseForm` when the rule breaks. A message that follows the locale is `() => text({ … })` of `@k8ordo/i18n`, so the definition stays at module scope.
- A checkbox group's `min` and `max` become count rules, worded as the list's `tooFew` and `tooMany`. A group inside repeated rows is counted on the server only.
- A rule's paths are typed against the form's fields, so a typo is a compile error.

### Example

```ts
export const deliveryForm = defineForm({
  fields: {
    method: field.enum(['pickup', 'delivery'], { required: true }),
    address: field.string(),
  },
  rules: [
    requiredWhen(
      'address',
      'method',
      'delivery',
      'Enter an address for delivery',
    ),
  ],
});
```

With words that follow the locale:

```ts
import { text } from '@k8ordo/i18n';

export const signupForm = defineForm({
  fields: {
    password: field.password({ required: true, minLength: 12 }),
    confirm: field.password({ required: true }),
  },
  rules: [
    sameAs('confirm', 'password', () =>
      text({ ja: 'パスワードが一致しません', en: 'The passwords differ' }),
    ),
  ],
});
```

## Types

| Type          | What it is                                                   |
| ------------- | ------------------------------------------------------------ |
| `Rule<Field>` | A rule as written in `defineForm`.                           |
| `DerivedRule` | A rule as `prepareForm` derives it, with its words in place. |
