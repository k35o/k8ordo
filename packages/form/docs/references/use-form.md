# useForm

The browser side of a form: every control shaped as the definition, messages in the declaration's words, a stopped submit, focus on the first failure, repeated rows and asynchronous checks.

## `useForm`

```ts
function useForm<Definition extends FormDefinition>(
  prepared: PreparedForm<Definition>,
  options?: UseFormOptions<Definition>,
): UseFormReturn<Definition>;

type UseFormOptions<Definition extends FormDefinition> = {
  readonly state?: FormState;
  readonly checks?: ChecksOf<Definition['fields']>;
};
```

### Parameters

| Name             | Type           | Description                                                             |
| ---------------- | -------------- | ----------------------------------------------------------------------- |
| `prepared`       | `PreparedForm` | What `prepareForm` returned, as it is.                                  |
| `options.state`  | `FormState`    | What the Server Action returned. Omit it for a GET form.                |
| `options.checks` | `ChecksOf`     | Asynchronous checks, shaped as the definition. See [`checks`](#checks). |

### Returns

| Name         | Description                                                                              |
| ------------ | ---------------------------------------------------------------------------------------- |
| `props`      | Spread onto `<form>`, then add `action={action}` or `method="get"`.                      |
| `fields`     | Every control, shaped as the definition. See [`fields`](#fields).                        |
| `formError`  | `{ message, props }` for a message about the whole form, which the action sets.          |
| `isDirty`    | Whether any field differs from the value it was rendered with.                           |
| `revalidate` | Re-reads a control's validity and shows it, after you call `setCustomValidity` yourself. |

### Behavior

- **Without JavaScript**, the browser's own checks run. `noValidate` is set from JavaScript and never rendered, so the page is never left with neither check.
- **On submit**, the hook runs the rules, then finds the first failing control in document order. If there is one, it stops the submit, shows every field's message, and focuses the first failure. A control the declaration has no words for gets the browser's own bubble. A submit button with `formNoValidate` goes through unchecked.
- **On leaving a field**, its check is asked first, when `checks` has one, then its message is shown or cleared. **While typing**, only a message already shown is refreshed, so no error appears mid-word, and a server error for that field is hidden until the next result.
- **When a result arrives**, its errors replace the client's, and focus moves to the first failure in document order: a field, the form message or a list's message.
- **On reset**, including React's reset after every action, client messages and row changes are forgotten. What the action echoed back fills the controls again, selects included.
- `useForm(prepared, { state: {} })` with a new object each render is safe: a result is identified by its content and its `token`.
- Field values never enter React state.

### Example

```tsx
const form = useForm(prepared, { state });
const { title } = form.fields;

return (
  <form {...form.props} action={action}>
    {form.formError.message && (
      <p {...form.formError.props}>{form.formError.message}</p>
    )}
    <input {...title.props} />
    {title.error && <p>{title.error}</p>}
    <button type="submit">Send</button>
  </form>
);
```

## `fields`

`form.fields` holds every control under the names the definition gives it:

| Declared as                    | In `form.fields`                                   |
| ------------------------------ | -------------------------------------------------- |
| `object`                       | its own fields, nested: `form.fields.address.city` |
| `list(enum)`, a checkbox group | one `FieldView`                                    |
| any other `list`               | an `ArrayView` of repeated rows                    |
| any other kind                 | a `FieldView`                                      |

### `FieldView`

| Name         | Description                                                                                                         |
| ------------ | ------------------------------------------------------------------------------------------------------------------- |
| `props`      | Spread onto the control: its name, its constraint attributes and the value it starts from. See [Fields](fields.md). |
| `hidden`     | `{ name }`, to spread onto `HiddenValue`.                                                                           |
| `error`      | The message to show, or `undefined`.                                                                                |
| `invalid`    | Whether there is an `error`.                                                                                        |
| `required`   | Whether the field is required; for a checkbox group, whether its list's `min` is 1 or more.                         |
| `isChecking` | Whether the field's check is waiting for its answer.                                                                |

### `ArrayView`

| Name         | Description                                                                                                 |
| ------------ | ----------------------------------------------------------------------------------------------------------- |
| `rows`       | Each row: `key`, `index`, `remove()`, and `fields` for a list of objects or `field` for a list of one kind. |
| `add()`      | Adds a row at the end.                                                                                      |
| `canAdd`     | Whether the list has fewer rows than its `max`, or has no `max`.                                            |
| `canRemove`  | Whether the list has more rows than its `min`, 0 when it has none.                                          |
| `error`      | The server's message about the list itself, such as too few rows.                                           |
| `errorProps` | `{ id, tabIndex: -1 }`, to spread onto the element that shows `error`, so focus can land on it.             |

A row's controls are named by its index: `row.fields.name.props.name` is `items[0].name`, and a list of one kind's `row.field.props.name` is `links[0]`. A list starts with as many rows as the result reports, else as `prepareForm`'s `values` hold, else as its `min`.

### Behavior

- A name the definition lacks is a type error, in `form.fields` and in `row.fields`.
- Each `props` is typed by the control its kind derives, so a child component that draws one field takes its `FieldView` (`FieldView<NumberInput>` for a number). One that draws a whole row takes `RowView<typeof orderForm, 'items'>`.
- A name read past the types, such as on a declaration whose names the type does not know, throws instead of giving back `undefined`.

### Errors

All are `Error`s, thrown when the name is read:

- `useForm: the form has no field 'titel'`, for a name `form.fields` lacks. A nested one is named by its path: `'address.ctiy'`.
- `useForm: the rows of 'items' have no field 'nme'`, for a name a row's `fields` lacks.

### Example

```tsx
const { items } = form.fields;

return (
  <form {...form.props} action={action}>
    {items.error && <p {...items.errorProps}>{items.error}</p>}
    {items.rows.map((row) => (
      <div key={row.key}>
        <input {...row.fields.name.props} />
        {items.canRemove && (
          <button onClick={row.remove} type="button">
            Remove
          </button>
        )}
      </div>
    ))}
    {items.canAdd && (
      <button onClick={items.add} type="button">
        Add
      </button>
    )}
  </form>
);
```

## `checks`

```ts
type FieldCheck = (value: string) => Promise<string | undefined>;
```

Asks an asynchronous check when the visitor leaves a field, such as whether a handle is taken. `checks` is shaped as the definition: `{ handle: checkHandle }`, or `{ address: { zip: checkZip } }` for a nested field.

### Behavior

- The form's `onBlur` asks the check of the `<input>` or `<textarea>` being left. A field's `props` carry nothing for it.
- The answer is a message, or `undefined` when the value is accepted. It is applied with `setCustomValidity`, only while it is the latest answer and the field still holds the value asked about.
- Leaving a field that still holds the value the last answer was about does not ask again.
- `isChecking` is `true` while the answer is out.
- An emptied field drops the answer without asking.
- A rejected check applies no verdict and is reported with `reportError`.
- A list of rows and a checkbox group take no check; naming one is a type error.
- The action should check again: the browser's answer saves a round trip, the server decides.

### Example

```tsx
const form = useForm(prepared, {
  state,
  checks: { handle: checkHandle },
});
const { handle } = form.fields;

return (
  <form {...form.props} action={action}>
    <input {...handle.props} />
    {handle.error && <p>{handle.error}</p>}
    <button disabled={handle.isChecking} type="submit">
      Save
    </button>
  </form>
);
```

## `HiddenValue`

```tsx
const HiddenValue: FC<FieldView['hidden'] & { value: string }>;
```

Submits a value held in your own state, such as an editor with no `<input>`, under a field's name. `FieldView['hidden']` is `{ name: string }`.

### Example

```tsx
<HiddenValue {...form.fields.body.hidden} value={body} />
```

### Behavior

- When `value` changes it dispatches an `input` event, so the rules and `isDirty` hear it.
- After a reset the form stays dirty while your state still holds the edited value.

## Types

| Type                | What it is                                                     |
| ------------------- | -------------------------------------------------------------- |
| `UseFormReturn<D>`  | What `useForm` returns, named by the definition.               |
| `UseFormOptions<D>` | `useForm`'s second argument.                                   |
| `FieldsOf<F>`       | The shape of `form.fields`, from a definition's `fields`.      |
| `FieldView<P>`      | One field. `P` is its `props` type, `FieldInput` when omitted. |
| `ArrayView<D, P>`   | One list of rows, named by the definition and the list's path. |
| `RowView<D, P>`     | One row of that list.                                          |
| `FormErrorView`     | `formError`.                                                   |
| `ChecksOf<F>`       | The shape of `checks`, from a definition's `fields`.           |
| `FieldCheck`        | One check.                                                     |
