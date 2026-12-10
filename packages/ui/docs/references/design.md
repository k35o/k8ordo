# Design

The design direction, the aesthetic rules and how to use the components, for building UI that looks like this library.

## Design direction

### Core concept

**"Soft where you touch, precise where you read."**
(触れるものは柔らかく、読むものは端正に)

- **Space and shape lead**: the character of this design comes from generous spacing and soft shapes, not from color
- **Vary by the element's role**: things you touch (forms, buttons) are soft; things that inform (Alert, Badge) are precise
- **Let the spacing speak**: do not pack things in; leave room
- **Quiet motion**: restrained animation, subtle feedback
- **Calm color**: an OKLCH-based palette kept low-key through semantic tokens

Do not give everything the same tone. Soften in proportion to the element's role.

| Element                             | Direction                                            |
| ----------------------------------- | ---------------------------------------------------- |
| Forms (TextField, Textarea, Button) | Soft (large radii, pill buttons, generous padding)   |
| Cards and containers                | Soft (`--radius-xl`–`--radius-2xl`, gentle shadow)   |
| Alert, Badge                        | Precise (clarity of information comes first)         |
| Tabs, Breadcrumb                    | Sharp (elements that express structure stay precise) |

### Tone

Soft spacing and quiet refinement. The appeal is in space and shape.

## Aesthetic guidelines

### Page structure

**DO:**

- Use `--color-bg-subtle` (a light grey) for the page background
- Float content on white cards
- Leave enough room between cards (6–10 steps of `--spacing`)

**DON'T:**

- Lay flat cards on a pure white background
- Put everything in a Card
- Nest cards (Card in Card)

### Typography

**DO:**

- Use the Japanese fonts (Noto Sans JP, M PLUS 2), which your app loads and sets — the library sets no font of its own, so text stays on the reset's system stack until your app sets one
- Keep to three weights: 400 (the inherited default), `--font-weight-medium`, `--font-weight-bold`
- Lean on `--font-weight-medium` being 450 — lighter than the usual 500 — for delicate emphasis

**DON'T:**

- Use Inter / Roboto / Open Sans
- Use four or more font sizes on one screen
- Apply gradients to text

> [Typography details](typography.md)

### Color

**DO:**

- Follow the 60-30-10 rule (60% neutral, 30% supporting, 10% accent)
- Use semantic color tokens (`--color-bg-subtle`, `--color-fg-mute`, …)
- Design dark mode as its own tone, not a derivative
- Keep color calm; let space and shape carry the design

**DON'T:**

- Use gradient backgrounds
- Use `--color-primary-bg` on hover — use `--color-bg-mute`
- Express state with opacity — use the dedicated token
- Spread vivid color over large areas
- Use raw palette colors (`--teal-500`) — use semantic tokens (`--color-primary-bg`)

> [Color details](color.md)

### Spacing

**DO:**

- Treat 6 steps of `--spacing` (`calc(var(--spacing) * 6)`) as the standard padding (inside forms and cards), 4 when compact and 8 when generous
- Express relatedness through the size of the gap (2 steps close, 4 standard, 8 between sections)
- Separate sections with Separator

**DON'T:**

- Put everything in a Card
- Nest cards (Card in Card)
- Use extremely tight spacing such as one step

> [Spacing details](spatial-design.md)

### Interaction

**DO:**

- Start from a color transition over `--duration-fast` with `--easing-out`
- Express focus with `box-shadow: var(--shadow-ring-info)` on `:focus-visible`
- Keep hover gentle with `--color-bg-mute`

**DON'T:**

- Use bounce or spring easing
- Animate for longer than 300ms
- Use a strong primary color on hover

> [Interaction details](interaction-design.md)

## Component usage principles

### Button

Styling is unified through `color` and `variant`. Pill-shaped (`--radius-full`).

```tsx
import { Button } from '@k8ordo/ui';

// Primary action
<Button color="primary" variant="solid">Save</Button>

// Secondary action
<Button color="base" variant="outline">Cancel</Button>

// Text only
<Button variant="skeleton">View details</Button>

// Work that runs on a press: a transition, with a spinner until it settles
<Button action={save}>Save</Button>

// A link with the same look: href renders an <a>
<Button color="base" href="/settings" variant="outline">Settings</Button>

// A framework's link component, through renderAnchor
<Button href="/settings" renderAnchor={(props) => <Link {...props} />}>
  Settings
</Button>

// Reset the form it belongs to
<Button color="base" type="reset" variant="outline">Reset</Button>
```

Put a synchronous update a user may press again at once (a counter, a slide
change) in `onClick`: `action` ignores presses while its transition is pending.
A skeleton toggle passes `aria-pressed`, and a skeleton link to the current
page `aria-current`; the text then takes the info color. A solid or outline
toggle switches its `variant` or `color` with the state instead. Inside a
`Toolbar`, the toolbar shows a pressed item by its ground, with `fg-base` text.

### IconButton

`variant` picks the ground: `skeleton` (the default) has none, and `solid`
fills it with the `color` family, as `Button` does. `label` is required; it is
the accessible name and the tooltip, and the tooltip is not read again as a
description.

```tsx
import { IconButton } from '@k8ordo/ui';
import { CopyIcon, HomeIcon, SendIcon } from '@k8ordo/ui/icons';

<IconButton label="Copy"><CopyIcon /></IconButton>
<IconButton color="primary" label="Send" variant="solid"><SendIcon /></IconButton>

// A link: href renders an <a>, named by label and with the same tooltip
<IconButton href="/home" label="Home">
  <HomeIcon />
</IconButton>
```

### CopyButton

For copying text, reach for `CopyButton` rather than an `IconButton` and your own
clipboard code: it writes to the clipboard, shows a check, and announces the
result to screen readers.

```tsx
import { CopyButton } from '@k8ordo/ui';

<CopyButton value={code} label="Copy code" iconOnly size="sm" />
<CopyButton value={() => window.location.href} label="Copy link" />
```

### Card

Floating on a shadow is the default: a white card over a `--color-bg-subtle`
page. The card has no padding of its own.

```css
/* card.module.css */
.body {
  padding: calc(var(--spacing) * 6);
}
```

```tsx
import { Card } from '@k8ordo/ui';

// Static card (floated with a shadow)
<Card variant="shadow">
  <div className={styles.body}>Card content</div>
</Card>

// The whole card is a link (href) or a button (action); links and
// buttons inside it stay pressable on their own
<Card href="/articles/1">
  <div className={styles.body}>Content</div>
</Card>
```

### Forms

`FormControl` plus each form component's `renderInput` pattern.

```tsx
import {
  Button,
  FileField,
  FormControl,
  RadioCard,
  Select,
  TextField,
} from '@k8ordo/ui';

<FormControl label="Email" required renderInput={(props) => (
  <TextField {...props} placeholder="example@mail.com" />
)} />

<FormControl label="Category" renderInput={(props) => (
  <Select
    {...props}
    options={[{ value: '1', label: 'Option 1' }]}
    value={category}
    changeAction={setCategory}
  />
)} />

// A field that is a group itself (Radio, RadioCard, CheckboxGroup,
// CheckboxCard, RangeSlider) takes its name from a heading, not a <label>
<FormControl label="Plan" labelAs="group" renderInput={(props) => (
  <RadioCard {...props} options={plans} />
)} />

// So does FileField: its trigger is a button, which cannot be required, so
// FileField.Root adds the required wording to the name the trigger reads
<FormControl label="Photos" labelAs="group" required renderInput={(props) => (
  <FileField.Root {...props} accept="image/*" multiple>
    <FileField.Trigger
      renderItem={(wiring) => (
        <Button {...wiring}>Choose files</Button>
      )}
    />
    <FileField.ItemList />
  </FileField.Root>
)} />
```

With `@k8ordo/form`, spread a field's `props` from `form.fields` onto the
field after `FormControl`'s props — `type`, `required`, the length and range
bounds, and the echoed `defaultValue` all go in as they are, whichever field
renders them. Uncontrolled fields keep their value in the DOM, so the form's
reset, `isDirty`, and error clearing hear every change, including ones a
component makes in code.

```tsx
const { title } = form.fields;

<FormControl
  errorText={title.error}
  label="Title"
  required={title.required}
  renderInput={(props) => <TextField {...props} {...title.props} />}
/>;
```

### Changing a value: `changeAction`

A component whose value one action of the user settles — a switch flipped, an
option picked, a tab, a page, a day, a step, a rating — takes `changeAction`
instead of `onChange`: `Switch`, `Checkbox`, `CheckboxGroup`, `CheckboxCard`,
`Radio`, `RadioCard`, `Select`, `Combobox`, `Autocomplete`, `DatePicker`,
`Calendar`, `Tabs.Root`, `Pagination`, `Stepper`, `Tree`'s selection,
`DataTable`'s sorting and selection (`sortChangeAction`,
`selectedIdsChangeAction`), and `Message.Feedback`. The name follows React's
convention for a prop called in a transition, beside `Button`'s `action`.

- It is called with the new value only, never an event, inside a transition,
  and the component waits on the promise it returns.
- The component shows the new value at once (`useOptimistic`), so a
  controlled one does not snap back while you save: a native input in a
  transition is put back to its old value until the transition commits.
- While the promise is pending it sets `aria-busy` (and `aria-disabled` on
  what would change the value) and ignores the user's next change, as
  `Button`'s `action` does. A function that returns nothing waits on
  nothing, so a plain `setState` shows no pending state.
- If it throws, the value goes back and the error reaches the nearest Error
  Boundary, React's default. To report a failure in place instead, control the
  value and update your state only when the save succeeds; the component goes
  back to your value when the transition ends.
- A Server Action is a fine `changeAction`, so a Server Component can render
  a field that saves as it changes.

```tsx
const [notify, setNotify] = useState(initial);

<Switch
  checked={notify}
  label="Email me"
  changeAction={async (next) => {
    const result = await saveNotify(next);
    if (result.ok) setNotify(next);
  }}
/>;
```

A value that streams while the user types or drags — `TextField`,
`Textarea`, `NumberField`, `PasswordInput`, `Slider`, `RangeSlider`,
`ColorPicker`, `ResizablePanels`, `PromptInput` — keeps a plain `onChange`,
and so does the news that the browser opened or closed something
(`onChange(isOpen)` on `Dialog`, `Drawer`, `Popover`, `Accordion.Item`, …).

Three things follow from running in a transition:

- **A pending `changeAction` holds every transition in the app.** React keeps
  all transitions waiting until an async action ends, another component's
  `changeAction` and a router that changes pages in a transition (Next.js's
  App Router) included, so they start only once the save settles.
  `@k8ordo/router` renders a page change outside any transition and does not
  wait. Keep what `changeAction` awaits short.
- **Saving as it switches needs JavaScript.** Before the page has hydrated, a
  switch or a tab changes nothing on the server. A form with a submit button is
  the way to save without JavaScript.
- **A field inside a form does not take `changeAction`.** The submission
  carries its value: leave the field uncontrolled with its `name` and let the
  form's action read it.

`Tabs.Root` tags the transition of a tab the user selects with
`addTransitionType`: `tabs`, and `tabs-forward` or `tabs-backward` by where
the new tab sits against the old one in document order. Its panels move only
in such a transition, sliding a little from the side the new tab lies on, and
never in a page change (`navigation-*`) or any transition of your own; under
`prefers-reduced-motion` they do not move at all. A `<ViewTransition>` of
yours can key on the same names.

## Anti-patterns: avoiding "AI slop"

Avoid the traits that make a UI recognizably AI-generated at a glance.

| Anti-pattern               | The @k8ordo/ui alternative                                |
| -------------------------- | --------------------------------------------------------- |
| Purple gradients           | Flat teal/cyan color                                      |
| Card in Card               | A Separator and spacing instead                           |
| Grey text on a grey ground | Hold contrast with `--color-fg-base` / `--color-fg-mute`  |
| Bounce / spring animation  | A color transition over `--duration-fast`, `--easing-out` |
| The Inter typeface         | Noto Sans JP / M PLUS 2                                   |
| Heavy glassmorphism        | A border plus a subtle background color                   |
| Cramming information in    | Sparse placement that lets the space breathe              |

### The AI slop test

> Show this UI to someone and tell them an AI made it. Would they believe it
> immediately? If yes, that is the problem.

## Implementation principles

- **Use the existing components**: look for a @k8ordo/ui component before building custom UI
- **Render from Server Components**: every component, compound ones included (`Tabs.Root`, `Accordion.Item`, …), can be placed in a Server Component; only the interactive parts are client modules. A Server Component cannot pass a client module a function other than a Server Action, so a part given one is rendered from a Client Component: `Popover.Trigger`, `Tooltip.Trigger`, `ContextMenu.Trigger`, `Toolbar.Item`, and `FileField.Trigger` (a required `renderItem`), `Dialog` and `Drawer` given `renderTrigger`, `DataTable` (`getRowId`, a column's `cell`), and any part given `onChange` or another handler; a `changeAction` that is a Server Action is passed straight from the Server Component. `FormControl` and `Form` are not client modules, so `renderInput` runs where `FormControl` renders: a form of uncontrolled fields that submits to a Server Action is written in a Server Component (`useForm` needs a Client Component)
- **Keep placed state in `@k8ordo/state`**: state that lives in the URL, a history entry, localStorage, or memory is `defineLocalState` and friends, not a hook from this package
- **Browser-only rendering is React's**: a component that can only render in a browser calls `use(browser())` (`browser` from `react-dom`) under a `<Suspense>`; there is no `useClient` here and no "mounted" flag
- **Use semantic tokens**: tokens (`--color-primary-bg`), never raw color values or the palette (`--teal-500`)
- **Let space and shape carry it**: character comes from spacing and soft radii, not from vivid color
- **Do not forget dark mode**: semantic tokens handle it for you
- **High contrast is handled too**: the tokens follow `prefers-contrast: more` and the components stay legible under `forced-colors: active`; for your own UI, see [High contrast and forced colors](color.md#high-contrast-and-forced-colors)
- **Accessibility**: `aria-label`, keyboard navigation, and state that does not rely on color alone
