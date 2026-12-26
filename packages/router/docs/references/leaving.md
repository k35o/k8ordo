# Leaving a page

Asking the visitor before they leave a page with something on it that would be lost, such as a form they have not saved.

## `useConfirmLeave`

```ts
function useConfirmLeave(message: string | null): void;
```

Asks before the visitor leaves, for as long as `message` is not `null`.

### Parameters

| Name      | Type             | Description                                                                 |
| --------- | ---------------- | --------------------------------------------------------------------------- |
| `message` | `string \| null` | The question a page change asks with. `null` when there is nothing to lose. |

### What asks

| The visitor                                                                      | Is asked                              |
| -------------------------------------------------------------------------------- | ------------------------------------- |
| follows a link to another page                                                   | with `message`, in `window.confirm()` |
| goes back or forward to another page                                             | with `message`, in `window.confirm()` |
| closes the tab, reloads, types a URL, or follows a link the table does not match | by the browser, in words of its own   |

### What does not ask

- A move the code makes: `navigation.navigate()`, `location.assign()`, and a `redirect()` after a Server Action. Save, then navigate, needs no care about whether the form still counts as edited.
- A submitted form.
- A navigation that keeps the pathname, such as a search written by `@k8ordo/state`, or one to a fragment.

### Behavior

- Staying cancels the navigation: the URL and the page stay as they were.
- With several on one page, the visitor is asked once, with every distinct message on a line of its own.
- Call it in the page whose content would be lost. In a layout it asks at every page change below it, though the layout stays on screen.
- `navigation.back()` from code asks too, since not every browser tells it from the visitor's back button.
- Safari on iOS has no `beforeunload`, so it closes, reloads and moves to another site without asking. A page change still asks there. Keep what must not be lost in a `defineLocalState` of `@k8ordo/state`.
- The browser asks in its own words only once the visitor has interacted with the page.
- Going back cannot always be stopped. The browser lets the visitor go when they press back again without touching the page in between, and inside an iframe it never asks.

### Errors

- `useConfirmLeave: the message is empty. Pass the question to ask, or null when there is nothing to lose` (`TypeError`)

### Example

```tsx
function EditProfile({ prepared }: EditProfileProps) {
  const [state, action] = useActionState(save, {});
  const form = useForm(prepared, { state });
  useConfirmLeave(form.isDirty ? 'Leave without saving your changes?' : null);
  return (
    <form {...form.props} action={action}>
      …
    </form>
  );
}
```
