# @k8ordo/ui Design Guide

How to build UI with the `@k8ordo/ui` design system.

Like every k8ordo package it assumes React 19 and Server Components, uses only
what has reached Baseline newly available, and ships no polyfills or legacy
fallbacks.

## Setup

```bash
npm install @k8ordo/ui
```

```tsx
// 1. Load the stylesheet (once, at your entry point)
import '@k8ordo/ui/styles.css';
// 2. Wrap the app in ToastProvider if it opens toasts with useToast
//    (under @k8ordo/framework, the framework places it: skip this step)
import { ToastProvider } from '@k8ordo/ui';

function App() {
  return (
    <ToastProvider>
      <YourApp />
    </ToastProvider>
  );
}

// 3. Use components
import { Button, Card } from '@k8ordo/ui';
```

### How the styles arrive

`@k8ordo/ui` is written in CSS Modules, and its styles come in two parts:

- **`styles.css`** — import it once. It declares the cascade layers, the design
  tokens (custom properties on `:root` and their modes), a reset (the same
  rules as Tailwind CSS 4's preflight), and the page-wide defaults.
- **Each component's own CSS** — imported by the component's JavaScript, so a
  page loads the CSS of the components it uses and nothing else. Any bundler
  that handles a CSS import from a package does this for you (Vite, Next.js,
  webpack, Rspack, …).

Every rule of the library sits in a cascade layer. `styles.css` declares the
order first:

```css
@layer properties, theme, base, components, utilities;
```

The reset and the defaults are in `base` and the components in `components`.
These are Tailwind CSS 4's layers in Tailwind's order, so in a Tailwind project
your utilities win over the components; without Tailwind, any CSS of yours that
is not in a layer wins, and so does a layer you declare after `components`. The
one rule that does not yield is the reset's
`[hidden] { display: none !important }`.

The CSS is written for what browsers ship today: `@scope`, container style
queries, `light-dark()`, `:dir()`, nesting. Lightning CSS, which transforms
and minifies CSS in Vite and in Next.js, rewrites them for an older target,
and the rewrites change what they do:

- `light-dark()` becomes variables resolved where each token is declared,
  so a `.dark` below `<html>` no longer darkens what it holds.
- `:dir(rtl)` becomes `:lang()` selectors, which do not follow `dir`.
- A `&` inside `@scope` becomes `:scope`, which adds a class's specificity,
  so the rule beats classes it was written to lose to.

Both tools target older browsers by default, so aim the CSS at the browsers
this library is written for: the ones that ship every feature Baseline has
newly available, as browserslist's `baseline newly available` query names
them. `@k8ordo/ui/css-target` gives them in the two forms Vite takes, worked
out from `baseline-browser-mapping` when the config loads. Set
`build.cssTarget` to `cssTarget`, and `css.lightningcss.targets` to
`lightningcssTargets` too when `css.transformer` is `'lightningcss'`: the
transform reads that one, and only the minifier reads `build.cssTarget`.

```ts
// vite.config.ts
import { cssTarget, lightningcssTargets } from '@k8ordo/ui/css-target';

export default defineConfig({
  build: { cssTarget },
  css: {
    transformer: 'lightningcss',
    lightningcss: { targets: lightningcssTargets },
  },
});
```

In Next.js, set `browserslist` in `package.json` to the query itself:

```json
{
  "browserslist": ["baseline newly available"]
}
```

A k8ordo application sets neither: `@k8ordo/framework` aims its build at the
same browsers unless the config sets its own targets.

Components take no `className`. To change how one looks, change the tokens. A
link component of your own (a framework's `<Link>`) goes in through
`renderAnchor`, which hands you the component's `className` to keep.

### Tokens

The tokens are custom properties declared at `:root`, named by category:
`--color-*`, `--spacing` (and `--spacing-em`), `--radius-*`, `--shadow-*`,
`--font-family-*`, `--font-size-*`, `--font-weight-*`, `--line-height-*`,
`--letter-spacing-*`, `--z-index-*`, `--duration-*`, `--easing-*` and
`--breakpoint-*`. Read them in your own CSS (`color: var(--color-fg-mute)`,
`padding: calc(var(--spacing) * 6)`). The palette they are built from
(`--gray-500`, …) is not part of the API.

They are declared outside any layer, so to override one, declare it after
`styles.css` is loaded: between unlayered rules of equal specificity, source
order decides. `@k8ordo/ui/tokens` exports the same tokens as data, a DTCG
resolver document (Resolver Module 2025.10), with each mode as a modifier: the
dark values of the colors (`:root color-scheme: dark`), the
`prefers-contrast: more` overrides (`@media (prefers-contrast: more) :root`),
and their dark values
(`@media (prefers-contrast: more) :root color-scheme: dark`).

`@k8ordo/ui/tokens.css` is the tokens as a stylesheet of their own: the
declarations at `:root`, the `prefers-contrast: more` overrides, and the base
layer's `color-scheme` rules (`light` on `:root`, `dark` under `.dark`, `light`
again in print), with no reset and no page-wide defaults. A page that loads
only this file reads the tokens and darkens them with the `dark` class; to
follow the OS setting instead, it sets `color-scheme: light dark` on `:root`
outside any layer.

[better-css-modules](https://github.com/k35o/better-css-modules) holds CSS
Modules to these tokens: list `@k8ordo/ui/styles.css` in its `globalCss`, and
its `check` reports a raw value, a misspelt token, or a palette color in your
own modules.

### Tailwind CSS 4

In a Tailwind CSS 4 project, import `tailwind.css` after Tailwind, instead of
`styles.css`. It brings in `styles.css` and a theme whose utilities read the
tokens: `bg-bg-base` is `var(--color-bg-base)`, `text-md` is
`var(--font-size-md)` with its line height, `p-6` is `calc(var(--spacing) * 6)`.
It does not import Tailwind itself, so `@k8ordo/ui` does not depend on
`tailwindcss`; your project's own Tailwind comes first:

```css
@import 'tailwindcss';
@import '@k8ordo/ui/tailwind.css';
```

It also defines the `dark:`, `light:` and `vertical:` variants and the
`grid-cols-auto-fill-*`, `writing-*` and `z-overlay` / `z-modal` / `z-toast`
utilities. The components do not need Tailwind; it is only for your own markup.

### Page-wide styles

Note that `styles.css` applies base styles document-wide. On top of the reset
(headings, lists, and margins), it unsets bold on `b` / `strong` and italics on
`i` / `em`, and sets `body` typography defaults (`font-size`,
`overflow-wrap: anywhere`, `scrollbar-gutter: stable`, …). Adding it to an
existing app restyles more than the library's own components. Wrap rendered
Markdown or MDX in `Prose` to get the typesetting of body text back inside it —
see [Typography](references/typography.md#long-form-text-prose).

### Dark mode

The tokens switch on a `dark` class, so everything under an element with the
class is dark. The library never adds the class itself. In a k8ordo application
`@k8ordo/color-scheme` does, resolving the visitor's choice and the system
preference into `dark` on `<html>` before the first paint; anything else that
toggles the class works the same.

The class works through the CSS `color-scheme` property. The base layer sets
it to `light` on `:root` and `dark` under `.dark`, and each color token holds
both of its values as `light-dark(<light>, <dark>)` at `:root`. The tokens and
the browser's own rendering (scrollbars, form controls, a `<dialog>`'s default
colors) therefore follow the class rather than the OS, and your own CSS follows
the same way when it reads the tokens. A page that should follow the OS setting
instead sets `color-scheme: light dark` on `:root` in its own CSS. With
`tailwind.css`, the `dark:` variant applies under `.dark` and `light:`
everywhere else.

### Printing

Printing puts the light values back. Browsers leave a page's backgrounds out
of a printout by default, so the dark values would print light text on white
paper. Under `@media print`, a `.dark` element takes `color-scheme: light`, so
the color tokens give their light values (the light high-contrast ones under
`prefers-contrast: more`). With `tailwind.css`, `light:` applies everywhere in
print and `dark:` nowhere.

To print in the scheme on screen, such as a slide deck printed with its
backgrounds, set `color-scheme` back in your own CSS, outside any layer — the
same override a page that follows the OS setting makes on `:root`:

```css
@media print {
  .dark {
    color-scheme: dark;
    print-color-adjust: exact;
  }
}
```

`print-color-adjust: exact` asks the browser to print the backgrounds. The
`dark:` and `light:` variants of `tailwind.css` do not follow this override:
in print they stay on the light side.

### Wording language (i18n)

The wording components own internally ("close", "required", "loading", …) is
**Japanese** until the application adds `@k8ordo/i18n`, an optional peer.
There is no provider to configure and nothing to pass, with it or without it.

- **Without `@k8ordo/i18n`, or without a locale set.** The components speak
  Japanese, whatever the URL starts with — so the server's HTML and the
  browser agree. This is a Next.js or plain Vite app that has no locales of
  its own.
- **With a locale set.** Once the application defines its set with
  `@k8ordo/i18n`'s `defineLocales`, the components speak the locale its
  messages do — the one the URL names, or the set's default. This package
  never imports `@k8ordo/i18n`: it reads the locale the set resolves, so
  adding the package is all it takes.

To speak anything but Japanese, install `@k8ordo/i18n` and define a set. An
English-only app defines a set of one:

```ts
// src/i18n.ts
import { defineLocales } from '@k8ordo/i18n';

export const locales = defineLocales({
  locales: { en: { timeZone: 'UTC', dir: 'ltr' } },
});
```

The module that defines the set has to be loaded in the browser too, not
only by the server render: where no set is defined the components speak
Japanese, and would disagree with the HTML. `@k8ordo/framework` loads
`src/i18n.ts` in the browser before anything renders; elsewhere, import it
from a client module the root renders (under Next.js, the client providers
beside `@k8ordo/i18n/next`'s `LocaleProvider`).

`ja` and `en` ship with the library. Any other locale is registered next to
the set, and a regional tag without a dictionary of its own (`en-US`) reads
its language's (`en`); a locale nothing has text for throws, naming how to
register it. Without a set the components read `ja`, so registering `ja` is
how such an app replaces a word. `registerMessages` takes the tag as the set
spells it: its type is `@k8ordo/i18n`'s `RegisteredLocale`, so a locale the
application does not serve is a type error (without `@k8ordo/i18n`, any tag
type-checks). A tag that is not BCP 47 is refused:

```ts
import { ja, registerMessages } from '@k8ordo/ui/i18n';
import type { Messages } from '@k8ordo/ui/i18n';

const fr: Messages = { close: 'Fermer' /* …every key */ };
registerMessages('fr', fr);

// A registered dictionary wins over a built-in one
registerMessages('ja', { ...ja, close: '閉じる（Esc）' });
```

Resolution order is **component prop > registered dictionary > built-in
dictionary**. For a component with a wording prop of its own, such as
`Spinner`'s `label`, that prop wins.

`getMessages()` from `@k8ordo/ui/i18n` returns the wording in effect for your
own elements (a `renderItem`, a component beside the library). It is not a
hook, so it works in a Server Component — which is also why `Spinner`,
`Anchor`, `Card`, `Breadcrumb`, `Code`, `Alert`, `Callout`, `Reasoning`, and
`ToolInvocation` are Server Components.

> [Full key list and details](references/components.md) (the "i18n (message dictionary)" section)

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

> [Typography details](references/typography.md)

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

> [Color details](references/color.md)

### Spacing

**DO:**

- Treat 6 steps of `--spacing` (`calc(var(--spacing) * 6)`) as the standard padding (inside forms and cards), 4 when compact and 8 when generous
- Express relatedness through the size of the gap (2 steps close, 4 standard, 8 between sections)
- Separate sections with Separator

**DON'T:**

- Put everything in a Card
- Nest cards (Card in Card)
- Use extremely tight spacing such as one step

> [Spacing details](references/spatial-design.md)

### Interaction

**DO:**

- Start from a color transition over `--duration-fast` with `--easing-out`
- Express focus with `box-shadow: var(--shadow-ring-info)` on `:focus-visible`
- Keep hover gentle with `--color-bg-mute`

**DON'T:**

- Use bounce or spring easing
- Animate for longer than 300ms
- Use a strong primary color on hover

> [Interaction details](references/interaction-design.md)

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
component makes in code. The pairing per component is in `@k8ordo/form`'s
guide (`node_modules/@k8ordo/form/docs/GUIDE.md`, "Working with @k8ordo/ui").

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
- **High contrast is handled too**: the tokens follow `prefers-contrast: more` and the components stay legible under `forced-colors: active`; for your own UI, see [High contrast and forced colors](references/color.md#high-contrast-and-forced-colors)
- **Accessibility**: `aria-label`, keyboard navigation, and state that does not rely on color alone

## Testing

Run component tests in a real browser — Vitest browser mode or Playwright —
the way this library tests itself. Every interactive component is built
directly on APIs a browser has and jsdom does not: `ResizeObserver`,
`IntersectionObserver`, `matchMedia`, `HTMLDialogElement`'s `showModal` /
`close`, and the Popover API. None of them is called through a support check,
so under jsdom `Tooltip`, `IconButton` (unless `tooltipDisabled`), `Tabs`,
`Autocomplete`, `Combobox`, `Toolbar`, `ResizablePanels`, and `Conversation`
throw as soon as they mount; `Dialog`, `CommandPalette`,
`Drawer`, `Popover`, `DropdownMenu`, `ContextMenu`, `ListBox`, and `DatePicker`
throw the moment they open (a `DropdownMenu` holding a `SubMenu` already at
mount); and a `clearable` `FileField.ItemList` throws once it lists a file.

This is not a gap to be stubbed around. A synthetic DOM (jsdom, happy-dom) has
no layout engine, so even with stubs in place a passing assertion about focus,
placement, or visibility there means very little — the thing you wanted to
check is the thing it cannot model.

A dictionary `registerMessages` registered lives on `globalThis` and outlasts
a test. `resetMessages()` from `@k8ordo/ui/testing`, an entry of its
own, forgets every one, so the components speak the built-in `ja` and `en`
again. The locale they speak is `@k8ordo/i18n`'s, reset with its own
`resetLocales()`.

```ts
import { resetLocales } from '@k8ordo/i18n/testing';
import { resetMessages } from '@k8ordo/ui/testing';

afterEach(() => {
  resetMessages();
  resetLocales();
});
```

## Detailed reference

- Typography: [references/typography.md](references/typography.md)
- Color system: [references/color.md](references/color.md)
- Spacing and layout: [references/spatial-design.md](references/spatial-design.md)
- Interaction: [references/interaction-design.md](references/interaction-design.md)
- Component catalog: [references/components.md](references/components.md)
- Types: [references/types.md](references/types.md)
- AI chat (Conversation / Message / PromptInput, …): [references/ai-chat.md](references/ai-chat.md)
- Generative UI (the catalog an LLM composes UIs from, for json-render, OpenUI, A2UI, or any format): [references/generative-ui.md](references/generative-ui.md)
