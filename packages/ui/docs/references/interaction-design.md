# Interaction design

Interaction in `@k8ordo/ui` follows one principle: quiet change.

## Interactive states

Design with these eight states in mind.

| State    | Style                                                     |
| -------- | --------------------------------------------------------- |
| Default  | The base style                                            |
| Hover    | `--color-bg-mute` — a gentle color shift                  |
| Focus    | `box-shadow: var(--shadow-ring-info)` on `:focus-visible` |
| Active   | `--color-bg-emphasize`                                    |
| Disabled | `opacity: 0.5; cursor: not-allowed`                       |
| Loading  | A spinner or a skeleton                                   |
| Selected | `--color-primary-bg-subtle`                               |
| Error    | `--color-border-error` + `--color-fg-error`               |

## Transitions

Restrained, natural motion.

| Purpose                        | Recommended setting                                      |
| ------------------------------ | -------------------------------------------------------- |
| Hover color change             | the colors over `--duration-fast` with `--easing-out`    |
| Opacity change                 | `opacity` over `--duration-moderate` with `--easing-out` |
| When size changes are involved | the changing properties over `--duration-fast`           |
| A page replaced                | `<ViewTransition>` — the browser's cross-fade            |
| A tab's panel replaced         | a short slide and fade, only for `tabs-*` transitions    |

`--duration-fast` is 150ms, `--duration-moderate` 200ms and `--duration-slow`
300ms. `--easing-out` and `--easing-in-out` are Tailwind's curves
(`cubic-bezier(0, 0, 0.2, 1)` and `cubic-bezier(0.4, 0, 0.2, 1)`), not the CSS
keywords of the same name. With `tailwind.css`: `transition-colors
duration-150 ease-out`.

### Timing principles

- **100ms**: immediate feedback (a button press)
- **150–200ms**: the standard transition (hover, focus)
- **300ms**: open/close animation (the limit for Accordion, Drawer)
- **Never exceed 300ms** — it starts to feel heavy

### Choosing an animation

```css
/* Good: transition only the colors that change */
.item {
  transition-property: color, background-color;
  transition-duration: var(--duration-fast);
  transition-timing-function: var(--easing-out);
}

@media (hover: hover) {
  .item:hover {
    background-color: var(--color-bg-mute);
  }
}

/* OK: list every property when several change */
.card {
  transition-property: background-color, scale;
  transition-duration: var(--duration-fast);
  transition-timing-function: var(--easing-out);
}

/* Bad: bounce or spring easing */
```

## Focus management

- Use `:focus-visible`, not `:focus` — no ring appears on a mouse click
- A date or time `<input>` is the exception and takes the ring on `:focus` as well. Its inner parts (year, month, day) hold the focus, and WebKit then matches `:focus` on the input but never `:focus-visible`. Chromium and Firefox match `:focus-visible` on such a field whenever it has focus, a mouse click included, so `:focus` adds nothing there. `TextField` does this
- Keep the focus ring consistent with `--shadow-ring-info`
- Clear the default outline before applying the ring, and give it back under forced colors, where the ring (a shadow) disappears
- Keep focus on a button that is waiting on its own action: show the wait with `aria-busy` and `aria-disabled` and ignore presses, rather than setting `disabled`. Chromium moves focus to `body` when the focused element becomes disabled, so the keyboard user who pressed it loses their place. `Button` and `IconButton` do this for `action`
- For the same reason, a button the component's own state disables — Previous on the first page, Next on the last slide, Send with an empty prompt, a month beyond `max` — takes `aria-disabled` and ignores presses, rather than `disabled`. It also keeps a reloaded page right: when the page reloads, Firefox puts a control whose `disabled` was removed after the page loaded back to enabled before hydration, and React does not correct an attribute it hydrates. `Pagination`, `Carousel`, `PromptInput.Submit`, and `Calendar` do this; give your own `Button` or `IconButton` `aria-disabled` for the same case
- For the same reason, a text field whose form's action is pending turns `readOnly`, not `disabled`, and ignores the keys that would change its value, so the user who pressed Enter in it keeps their place. `TextField`, `Textarea`, `PasswordInput`, `NumberField`, `DatePicker`, `ColorPicker`, and `Combobox` do this. `readOnly` does not apply to a checkbox, radio, range, or select, yet Enter in one still submits the form through its submit button, so `Checkbox`, `Radio`, `Switch`, `CheckboxCard`, `RadioCard`, `Slider`, `RangeSlider`, and `Select` take `aria-disabled` instead and ignore what would change their value. A checkbox or radio cancels the click in the capture phase and stops it there: cancelled any later, React's change tracking has already recorded the toggle the browser then undoes, calls the input's `onChange` for it, and misses the next real one. A range ignores the arrow, Home, End, and Page keys and the pointer; a select ignores those keys, Space, F4, typed characters, and the pointer

```css
.control:focus-visible {
  outline-style: none;
  box-shadow: var(--shadow-ring-info);

  @media (forced-colors: active) {
    outline: 2px solid transparent;
    outline-offset: 2px;
  }
}
```

## Form design

- Put the label above the input (a left-aligned label reads badly in Japanese)
- Put the error message directly under the input, in `--color-fg-error` at `--font-size-sm`
- Mark a required field after its label: `FormControl`'s `required` draws the built-in `required` wording there. The mark is hidden from screen readers, since the field says it once itself: an input, or each radio of a radio group, through its own `required`; a checkbox group, `RangeSlider`, or `FileField`'s trigger button, none of which can be required, through the same wording added to its name
- Validate on submit; keep real-time validation to a minimum
- Use the `FormControl` component so labels and errors stay consistent. `Checkbox` and `Switch` carry their own label instead, and take `errorText` / `helpText` themselves

```tsx
import { FormControl, TextField } from '@k8ordo/ui';

<FormControl
  label="Email address"
  errorText="This field is required"
  required
  renderInput={(props) => (
    <TextField {...props} placeholder="example@mail.com" />
  )}
/>;
```

## Accessibility

- Set `aria-label` / `aria-describedby` where they belong
- Guarantee keyboard navigation (Tab, Enter, Escape, arrow keys)
- Respect `prefers-reduced-motion`. Under it the stylesheet turns off the open animation of Popover and what is built on it (DropdownMenu, Tooltip), the Toast, Dialog, and Drawer animations, the Tabs indicator slide, and every view transition; `Card`'s hover scale, Skeleton's pulse, and the turn of the Accordion, `SideNav.Sub`, and Tree chevrons run only under `prefers-reduced-motion: no-preference` (a chevron still points the new way). Spinner's spin, and the Switch thumb and Progress bar transitions, keep running. Put your own motion under `@media (prefers-reduced-motion: no-preference)`
- Never signal state with color alone; pair it with an icon or text
- The components follow `prefers-contrast: more` and stay legible under `forced-colors: active` (see [High contrast and forced colors](./color.md#high-contrast-and-forced-colors)); do the same in your own UI

## What not to do

- Bounce or spring easing
- Animation longer than 300ms
- A strong primary color (`--color-primary-bg`) on hover
- `cursor: pointer` on anything that is not a button (links do not need it either)
- A submit button with no double-click guard
