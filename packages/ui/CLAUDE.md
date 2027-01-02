# Agent guide — packages/ui

`@k8ordo/ui` — the React component library in k8ordo: the styled components, the CSS and the tokens they are drawn in, their built-in wording, the icons and the generative-UI catalog. It does not own pinning the scheme on `<html>` (`@k8ordo/color-scheme`), the locale (`@k8ordo/i18n`), where a value lives (`@k8ordo/state`), deriving a form (`@k8ordo/form`), routing, fonts, or the glue to generative-UI formats (`examples/ui-integrations`). Its API is documented in [`docs/`](docs/GUIDE.md), shipped in the package; this file covers how the package is built. The shared discipline (React 19 / RSC assumed,
Baseline newly available only, no polyfills) and how a new package joins are in the repository
root's [`CLAUDE.md`](../../CLAUDE.md).

## Package Commands

All commands run from this directory (`packages/ui`).

```bash
pnpm test                                    # Run all tests
pnpm test --project=helpers                  # Helper tests only (no browser)
pnpm test --project=hooks                    # Hook tests only (Playwright)
pnpm test --project=components               # Component tests only (Storybook + Playwright)
pnpm test --project=components-dark          # The same stories with the dark theme (Chromium only)
pnpm test --project=components-forced-colors # Stories tagged forced-colors, under forced colors
pnpm test --project=components-forced-colors-contrast-more # The same under forced colors and prefers-contrast: more together
pnpm test --project=components-contrast-more # Stories tagged contrast-more, under prefers-contrast: more
pnpm test --project=forced-colors            # Screenshot comparisons under forced colors (src/styles/forced-colors.test.tsx)
pnpm test --project=print                    # Tokens and color-scheme under print media (src/styles/print.test.tsx)
pnpm test --project=print-contrast-more      # The same under prefers-contrast: more
pnpm test --project=tokens-css-light         # The built tokens.css alone on a page, with the OS set to light (src/styles/tokens-css.test.tsx)
pnpm test --project=tokens-css-dark          # The same with the OS set to dark
pnpm test --project=form                     # Checks a story's play cannot make (real input, real :hover, the browser's Escape and light dismiss), FormValue included (Playwright)
pnpm test --project=no-js                    # Server-rendered markup left unhydrated: what opens and closes before JavaScript runs, and what a reload hands back before hydration (Playwright)
pnpm test --project=catalog                  # The generative-UI catalog's renderers and value checks (Playwright, locale en-US)
pnpm test --project=hooks src/internal/popover-focus.test.tsx # Single test file (needs its project)
TEST_BROWSER=webkit pnpm test --project=hooks # One engine only (chromium / firefox / webkit)
pnpm build                                   # vp pack + the tokens as data
pnpm typecheck                               # Type check (no emit)
pnpm check                                   # Oxlint/Oxfmt lint/format/type check + css-modules check
pnpm check:write                             # Oxlint/Oxfmt lint/format auto-fix
pnpm storybook                               # Storybook dev server (port 6006)
```

## Adding a New Component

1. Create directory `src/components/<category>/<name>/` (`buttons`, `form`, `overlays`, …) with 4 files:

```
src/components/<category>/<name>/
  <name>.tsx            # Implementation
  <name>.module.css     # Its styles (see Styling)
  <name>.stories.tsx    # Storybook stories (also used as component tests)
  index.ts              # Re-export: export { ComponentName } from './<name>';
```

A story that needs layout of its own puts it in `<name>.stories.module.css`.

2. Add a re-export in `src/components/index.ts` if the component should be available from the root entry point (`src/index.ts` re-exports everything from there).

3. Write its `### <Name>` section in `docs/references/components.md` — prose, an example, and a bare `Props:` line — under any of the category headings, then run `pnpm generate:props`. It records the props and the category (the `<category>` folder) in `docs/props.generated.json`, moves the section under its category's heading, fills the `Props:` block, and lists the component in the README. `check:props` fails in CI while any of that is stale. A new `<category>` folder also needs a title in `CATEGORIES` (`scripts/generate-component-docs.ts`) and in `categoryTitles` (`apps/docs/src/data/components-nav.ts`).

4. On the docs site: a page under `apps/docs/src/routes/[locale]/ui/components/<name>/`, its entry in `pages` (`src/data/components-nav.ts`; `src/data/component-groups.ts` groups it by the generated category on the server), its `description` in that entry, and a preview in `src/components/component-previews.tsx`, which fails to type-check until there is one.

5. Wording the component draws itself goes through the dictionary (see [Built-in wording](#built-in-wording)), and `src/catalog/coverage.test.ts` fails until the component is either in the generative-UI catalog or left out with a reason. A catalog entry is one item in `catalog` (`src/catalog/index.ts`: description, props schema, `children`, `value`) and one in `renderers` (`src/catalog/render.tsx`), a function of `RenderArgs<N>` that returns the drawn JSX itself (a part that needs a hook — state, an effect, context, `useId` — is a component in the same file that the entry renders); an object nested in its props schema (a column, an item, an option) is a `field.object`, and `parseCatalogProps` reports an unknown key in it, or among the props, with its path; a check across props goes in `src/catalog/cross-checks.ts`, since a declaration is plain data and holds none; a format's glue in `examples/ui-integrations` picks it up with no change of its own, and `pnpm generate:props` lists it in `docs/references/generative-ui.md` under its component's category (`check:props` fails while that list is stale). A form field's entry takes a required `label`, right after `name`, and ends with an optional `helpText` and an optional `required` (the key order is a contract: an optional key is only ever appended, so `required` follows `helpText` wherever it was added after 4.0.0 and precedes it in `DatePicker`, `ColorPicker`, `Combobox`, and `Switch`, which had it before, and `Select`'s `placeholder`, added later still, follows both), and draws through `FormControl`'s `renderInput` (`drawField` in `src/catalog/render.tsx`), with `labelAs="group"` for a group (see [Form fields](#form-fields)), so the label is a real one and `required` draws the mark; a field that names itself (`Checkbox`, `Switch`) keeps its own `label` and hands `helpText` and `required` to the component. A field that cannot be required — one that always holds a value (`Slider`), one that reports no value to the application (`FileField`) — takes none and goes into `NOT_REQUIRABLE` in `src/catalog/coverage.test.ts` with its reason, and into the Required fields item of `docs/references/generative-ui.md`; that test fails while a field is neither. A field that picks one of its `options` starts from `''`, no choice, unless `defaultValue` names an option (`value.initial`), and its renderer draws `''` as nothing chosen, so a required one is not filled in before the user touches it; `Select` alone starts from its first option, as a `<select>` always shows one, unless it is written with `placeholder`. An option's `value` is never `''` (the schema refuses it), so `''` always means no choice.

## Props Naming Conventions

### Boolean Props

- **A boolean that describes state** → prefix with `is`: `isOpen`, `isStreaming`
- **A boolean that selects a mode or variant** → no prefix: `interactive`, `animate`, `current`, `openInNewTab`, `multiple`
- **A boolean that maps 1:1 onto a native HTML attribute or ARIA state** → keep the native name: `disabled`, `checked`, `required`, `invalid` (it is forwarded straight to `aria-invalid`, so no `is` prefix)

### Controllable Props (open/closed, selection, and similar state)

A component that owns state such as open/closed or a selection supports both
controlled and uncontrolled use, and names those props the same way across the
library. Reuse `useControllableState` for state the component keeps itself.

Open state the browser keeps — a popover, a `<dialog>`, a `<details>` — is
never copied into React state. Uncontrolled, the element alone holds it. With
`isOpen`, the component drives the element (`showPopover()` /
`hidePopover()`, `showModal()` / `close()`, a `<details>`'s `open`), and
`onChange` reports what the browser did, from `beforetoggle` (`toggle` on a
`<details>`, which has no `beforetoggle`). A popover or `<dialog>` change
`isOpen` does not take up is undone once the browser has finished it; a
controlled `<details>`'s summary does not toggle it at all. `useBrowserOpen`
(`src/components/overlays/_internal/browser-open.ts`) does this for a popover
and a `<dialog>` alike. A copy is kept only where an attribute must say it and the
browser does not.

- **State (controlled)**: `isOpen` for open/closed; a meaningful name such as `selectedId` or `value` for a selection.
- **Initial value (uncontrolled)**: `defaultOpen` / `defaultValue` / `defaultSelectedId`.
- **One or the other**: the props of a state (open/closed, a selection, a check, a page, a size, a text) are `BaseProps & (ControlledProps | UncontrolledProps)`, where `ControlledProps` holds `value: T` and `defaultValue?: never` and `UncontrolledProps` holds `defaultValue?: T` and `value?: never` (`isOpen` / `defaultOpen`, `checked` / `defaultChecked`, `selectedId` / `defaultSelectedId`, `expandedIds` / `defaultExpandedIds` alike), so passing both is a type error rather than a quiet win for the controlled prop. An internal part a public one forwards to (`PopoverBase.Root`, `Modal`, the AI parts' `Collapsible`) takes both loosely, since the public part has already refused the pair. A component with two such values (`Tree`) intersects one union per value. `src/components/controllable-props.test.tsx` holds every such component to it.
- **Changing a value**: a value one action of the user settles (a check, an option, a tab, a page, a step, a day, a rating) changes through `changeAction?: (next) => void | Promise<void>`, built on `useChangeAction` (`src/components/_internal/change-action.ts`): it is called with the value, never an event, inside a transition; the component shows the value at once (`useOptimistic`, which a controlled native input needs, or React puts the DOM back until the transition commits); and while a returned promise is pending `busy` is set, the component takes `aria-busy` (and `aria-disabled` on what would change it) and ignores the next change. A value besides the main one is `<prop>ChangeAction` (`DataTable`'s `sortChangeAction`, `selectedIdsChangeAction`). One component has one prop per value: never `onChange` beside `changeAction`.
- **Change notification**: a value that streams while the user types or drags (`TextField`, `Slider`, `ColorPicker`, `ResizablePanels`, …) and open/closed notify through `onChange?: (next) => void` (`onChange?: (isOpen: boolean) => void`), called for a change the component makes itself and never for a change of the controlled prop (a component with no open state, only a close button, takes `onClose?`: `Alert`); any other state notifies through `on<Prop>Change`, named after its prop (`expandedIds` → `onExpandedIdsChange`, `hiddenColumnIds` → `onHiddenColumnIdsChange`).
- **Arrays**: a prop that takes an array takes it `readonly` (`readonly string[]`), and a notification hands over a new `string[]`, so a `useState<string[]>` setter can be passed as it is.

For example: `Dialog`, `Drawer`, and `CommandPalette` take `isOpen` + `onChange?`, or `defaultOpen?` + `onChange?` when uncontrolled;
`Tabs.Root` takes `selectedId` + `changeAction?`, or `defaultSelectedId` when uncontrolled;
`Accordion.Item` takes `isOpen` or `defaultOpen?`, with `onChange?` either way; `Pagination` takes `value` + `changeAction?`, or `defaultValue?` + `changeAction?` when uncontrolled.

### Prop vocabulary

| prop           | Meaning                                             | Example values                                                                           |
| -------------- | --------------------------------------------------- | ---------------------------------------------------------------------------------------- |
| `variant`      | Visual variant                                      | `solid` / `outline` / `skeleton` / `shadow`                                              |
| `color`        | Which color-token family to use                     | Accents: `primary` / `secondary` / `base`; monochrome weight: `base` / `mute` / `subtle` |
| `tone`         | Status semantics (this prop only)                   | `neutral` / `info` / `success` / `warning` / `error`                                     |
| `size`         | Size                                                | `sm` / `md` / `lg`                                                                       |
| `width`        | Inline size against its container                   | `fit` / `full` (`Button` / `Card`)                                                       |
| `label`        | Visible text or accessible name                     | —                                                                                        |
| `role`         | Which ARIA role to use                              | `dialog` / `alertdialog`                                                                 |
| `side`         | Placement against a viewport edge                   | `center` / `bottom` / `right` / `left`                                                   |
| `placement`    | Placement relative to an anchor (`Placement`)       | `bottom-start`, …                                                                        |
| `align`        | Alignment, in logical directions                    | `start` / `center` / `end` (`Table.Cell`; `Stack` adds `stretch`)                        |
| `action`       | Work a press runs in a transition, shown as pending | `() => void \| Promise<void>` (`Button` / `IconButton` / `Card` / `Message.Action`)      |
| `changeAction` | A value the user settled, run in a transition       | `(next) => void \| Promise<void>` (`Switch` / `Select` / `Tabs.Root` / `Pagination` / …) |
| `onAction`     | Activating an item (no event arg), called as is     | `() => void` (`DropdownMenu.Item` / `ContextMenu.Item` / `CommandPaletteItem`)           |

`type` is reserved for HTML attributes only (`button` / `submit` / `reset`, input types).
Render props take a verb+noun form: `renderItem` / `renderAnchor` / `renderInput`.
In generative-UI schemas the trigger wording is `triggerLabel` and the body text
is `content` (`Toast` and `Alert` keep their component's `message`).

### Render props

Every component omits `className` and `style`, and a render prop is not a way
around that: it exists to hand an element to someone else's component (a
framework's `<Link>`) or to fill a slot. There are two kinds, and they must not
be blurred.

**Replacing the element** (`renderAnchor` on `Button` / `IconButton` with
`href`, `Anchor`, `Breadcrumb.Link`, `SideNav.Link`, `DropdownMenu.Item` /
`ContextMenu.Item` with `href`, `Card` with `href`). The bag is _everything the
component would have put on its own `<a>`_. For `Button` / `IconButton` that is
`href`, the resolved `className`, the composed `children` (icons included,
and `Button`'s hidden new-tab wording), `target` / `rel` with `openInNewTab`,
`ref`, the click handler, `aria-disabled`, and the caller's remaining anchor
attributes (`IconButton` adds `aria-label` and the tooltip's handlers, chained
with the caller's). A button is never replaced: `type`, `action` and the
pending state belong to the `<button>` side, and `href` switches to the `<a>`
side. The link components own less: `Anchor`'s bag is `href` /
`className` / `children` / `target` / `rel` and the caller's remaining
attributes, plus `kind` (`'internal' | 'external'`), which is not an attribute;
`Breadcrumb.Link`'s bag is `href` / `className` / `children` and the caller's
remaining anchor attributes, and a `current` link renders a `<span>` without
calling it;
`SideNav.Link`'s bag is `href` / `className` / `children` / `aria-current` and
the caller's remaining anchor attributes; `DropdownMenu.Item` /
`ContextMenu.Item`'s bag is `href` / `className` / `children` / `role` and the
keyboard wiring (`id` / `ref` / `tabIndex` / `onFocus` / `onClick` /
`onKeyDown`), all of which must be spread; `Card`'s bag is `href` /
`className` / `aria-labelledby` and, with `openInNewTab`, `target` / `rel`,
with no `children`, since the link takes its name from the content and the
hidden new-tab wording through `aria-labelledby`. Build that
object once and hand the same one to both branches — the render prop and the
component's own element — so the two can never drift. A render prop that quietly
drops `onClick` or `aria-disabled` hands the caller a dead, undisabled element with
no warning.

A component that renders either a `<button>` or an `<a>` takes the two shapes
as overloads, the link one generic in its `href` (`<T extends string>`, handed
back as `NoInfer<T>` so a typed route stays typed), the button one last: a
single generic union leaves a handler's argument untyped, and `ComponentProps`
reads the last signature. A disabled link ships `aria-disabled` and a click
handler that calls `preventDefault()`, since `disabled` does nothing on an
`<a>`.

**Filling a slot** (`FormControl` `renderInput`, `Popover.Trigger` /
`Tooltip.Trigger` / `FileField.Trigger`). The
component owns no element; the bag is wiring only — ids, ARIA relationships,
open/close handlers — and the prop is required rather than optional.

### Event handler value types

`changeAction` takes **the value alone** — the checked state, the option, the
tab's `id`, the page, `string[]` for a group or a multi-select — never an
event: it runs in a transition, after the event is gone. A string value with
nothing chosen is `''`, never `null` — in `value`, `defaultValue`, and what
`changeAction` receives (`Combobox` and `DatePicker` cleared, `Calendar` with
no day, `Tree` with no item, `Message.Feedback` with its rating taken back,
`DropdownMenu.RadioGroup` with no item checked).

`onChange` takes **the element's meaningful value as its first argument** —
not the event object — except for the thin wrappers around a native element
(`TextField` / `Textarea` / `PasswordInput`), which pass the event. One
component also passes **the DOM event as a second argument**:

- `FileField`: `(files: FileList | null, event?: ChangeEvent<HTMLInputElement>) => void` (`files` is the whole list the field holds, not only the files just picked or dropped; no `event` when files are dropped or removed from the list)

The rest pass the value only, even when a real `<input>` is underneath:

- `Slider`: `(value: number) => void`
- `NumberField`: `(value: number | null) => void` (`null` is an empty field)
- `Tree`'s `onExpandedIdsChange`: `(ids: string[]) => void`

The second argument can be added without breaking anyone — `(value) => void` is
assignable to `(value, event) => void` — and a caller that only needs the value
can keep taking one argument.

## Component Authoring Patterns

### Standard Component

```tsx
// my-component.tsx
import { clsx } from 'clsx';
import type { FC, HTMLAttributes, Ref } from 'react';

import styles from './my-component.module.css';

const SIZE = { sm: styles.sm, md: styles.md } as const;

export const MyComponent: FC<
  { size?: 'sm' | 'md'; ref?: Ref<HTMLDivElement> } & Omit<
    HTMLAttributes<HTMLDivElement>,
    'className' | 'style'
  >
> = ({ size = 'md', ...rest }) => (
  <div className={clsx(styles.root, SIZE[size])} {...rest} />
);
```

```css
/* my-component.module.css */
.root {
  border-radius: var(--radius-lg);
  background-color: var(--color-bg-base);
}

.sm {
  padding: calc(var(--spacing) * 2);
}

.md {
  padding: calc(var(--spacing) * 4);
}
```

Base the props on the element-specific `*HTMLAttributes`. `HTMLProps` extends
`AllHTMLAttributes`, so it type-checks attributes the element does not even have,
such as `href` or `src`.
`*HTMLAttributes` does not include `ref`, so add it explicitly when needed.

### Styling

Each component has a CSS module next to it (`foo.tsx` + `foo.module.css`),
checked by `css-modules check` and wrapped into `@layer components` by a plugin in
`vite.config.ts`, in Vite and in `vp pack` alike.

- **Join classes with `clsx`.** There is no `cn` and no tailwind-merge: two
  classes never fight over a property, because the module decides the order.
  Where a state must cancel a variant (a disabled solid `Button` does not darken
  on hover), say so in the selector (`.solidPrimary:not(.disabled):hover`) or
  with a compound class. `button.module.css` is the worked example.
- **Variants are modifier classes** on the element itself
  (`styles.solidPrimary`, `styles.sm`), never data attributes: a caller who
  copies only `className` from a `renderAnchor` bag must get the whole look.
  States the component already exposes as ARIA or native attributes are styled
  from those (`&[aria-pressed='true']`, `&:disabled`, `&:checked`).
- **A value is an attribute, never a `style`.** A page whose CSP restricts
  styles ignores every `style` attribute in the server's HTML, and hydration
  does not write them again, so nothing a component renders carries one. A
  value the CSS needs — a share of a track, a color, an indent, a point — is
  not a variant: it goes in a `data-*` attribute, or the ARIA one that
  already holds it (`aria-valuenow`, `aria-level`), and the module reads it
  with typed `attr()` (`attr(data-progress type(<number>), 0)`,
  `attr(data-color type(<color>), transparent)`, `attr(data-x px, 0)`).
  An `anchor-name` is a fixed dashed ident that `anchor-scope` on the
  component's own element keeps to that instance, never one minted from
  `useId`. Markup a library writes is moved the same way (`CodeBlock`'s
  transformer turns shiki's colors into `data-color`).
  `src/components/strict-csp.no-js.test.tsx` hydrates each such component
  under `style-src 'nonce-…'` and compares its look with a page that has no
  policy.
- **Map a prop to a class with an object** (`const SIZE = { … } as const`).
  `styles[prop]` hides which classes are used, and `check` reports it
  (`usage/unanalyzable`).
- **Every value is a token.** `check` reports raw colors, lengths, font
  values, durations and easings, the palette (`--gray-500`), and misspelt
  tokens. A disable comment needs a reason
  (`/* css-modules-disable-next-line tokens/spacing -- … */`) and is for
  values that are not a step of any scale.
- **Only CSS at Baseline newly available.** `check` reports a property, value,
  selector or at-rule that `web-features` does not count as newly available
  (`baseline`). A use kept on purpose, because a browser without it only loses
  a nicety (`forced-color-adjust`, `resize`), takes
  `/* css-modules-disable-next-line baseline -- … */` with its reason.
  A feature the browsers have just shipped waits for the `web-features`
  version that counts it, never a disable comment.
- **Selectors style the component's own classes.** Markup the component does
  not write (Markdown, shiki, streamdown) is styled inside
  `.root { @scope (&) { … } }`, where its own class names are `:global(...)`.
  Write `& >`, never `:scope >`, and no `composes` (it does not work in a
  layer; join classes in JS). `&` gives a rule inside `@scope` no
  specificity, so `svg` there is (0,0,1) and loses to any class on the
  element: the icons' size classes are `:where()` for that reason, so a
  component that sizes the icons inside it wins. When a scoped rule must tie
  with a class on the element it styles (`Toolbar`'s pressed ground over a
  solid `Button`'s `:hover` and `:active` grounds), write `&:scope >`:
  `:scope` adds one class of specificity, and on a tie the scoped rule wins
  by proximity. A bare `:scope >` gets an `&` prepended by Lightning CSS and
  matches nothing.
- **Hover** is `@media (hover: hover) { .x:hover { … } }`.
- **Vertical writing**: prefer logical properties; where an element must
  change in vertical text, use `@container style(--writing: vertical) { … }`,
  which reads the parent's `--writing` (set by the `writing-v` / `writing-h`
  classes in `base.css`). An element that puts `writing-v` on itself takes a
  modifier class instead, since the query does not see its own class.
- Shared looks are shared modules in `src/components/_internal/`:
  `focus-ring.module.css` (`ring`, `ringNoBorder`, `ringWithin`),
  `high-contrast.module.css` (`edge`, `ownColors`), `sr-only.module.css` (`srOnly`),
  `required-mark.module.css` (`mark`).

### Icons

One file is one icon. `src/components/icons/eye-closed.tsx` exports
`EyeClosedIcon`, drawn inside `LineIcon` (`line-icon.tsx`), which holds the
grammar every icon shares: a 16×16 grid, `stroke-width` 1.25, round caps and
joins, no fill, `currentColor`. Keep 2px of padding, round corners by 1.25–2.75,
and fill a shape only where a line would not read (a dot, a half).

- **Name the shape, not a use**: `BookmarkIcon`, not `SubscribeIcon`. A shape
  that points or signals is one icon per glyph (`ChevronUpIcon`,
  `TriangleAlertIcon`); no icon picks its shape from a prop, so a component
  that chooses by direction or status keeps its own map (`STATUS_GLYPH` in
  `_internal/status-tone.ts`). No logos: a brand mark belongs to the application.
- **Each icon declares `size = 'md'` itself** and passes it to `LineIcon`.
  `scripts/extract-props.ts` reads a default only from the component's own
  parameter.
- **A component imports the icon's module** (`'../../icons/check'`), never the
  `icons` index, so its output depends only on the icons it draws.
- **Run `pnpm generate:props` after adding a file.** `scripts/generate-icons.ts`
  writes the `@k8ordo/ui/icons` entry (`icons/index.ts`) and the generative-UI
  catalog's icon list (`catalog/icon-names.ts`, `icon-map.ts`)
  from the files; `check:props` fails in CI while any of them is stale. The
  catalog must not import a component, so its names live in a module of their
  own.

### Compound Component (Tabs, Accordion, FileField pattern)

The parts live in the `'use client'` module and are exported one by one; the
`X.Root` object is assembled in `index.ts`, which has no directive.

```tsx
// my-component.tsx
'use client';

export const Root: FC<PropsWithChildren> = ({ children }) => (
  <Context value={...}>{children}</Context>
);
export const Part: FC = () => { /* use(Context) */ };
```

```ts
// index.ts — no 'use client'
import { Part, Root } from './my-component';

export const MyComponent = { Root, Part } as const;
```

- Never build the object inside the client module. In the RSC server
  environment a client module's exports are reference proxies, so an object
  exported from there has no readable properties and `X.Root` is `undefined`
  in a Server Component. `src/components/compound-rsc.test.ts` fails on any
  `export const X = {` inside a `'use client'` file.
- Use `createContext` + `use()` (or `createSafeContext`) for sharing state between parts
- Use `useId()` for accessible `aria-labelledby`/`aria-describedby` connections
- `'use client'` directive at top when using state, effects, context, or event
  handlers. The hooks React's server build exports too (`useId`, `useMemo`,
  `useCallback`) do not need it: `FormControl`'s only hook is `useId`, so it
  stays a Server Component and a Server Component can hand it `renderInput`.
  A server-safe module calls nothing a `'use client'` module exports — on the
  server those exports are references, not functions — which is why
  `_internal/field-message.tsx`, whose `hasErrorText` `FormControl` calls, is
  in `compound-rsc.test.ts`'s list as well

### Form fields

A field must work when a field's `props` from `@k8ordo/form` is spread onto it
unchanged (each field's `WithForm` story holds it to that). Five rules follow:

- **Take the native attributes; the form emits values that fit them.** A
  field's props are the attributes of the element it renders, never wider
  than React types them and narrower where the field reads the value itself
  (`NumberField` and `Slider` take `min` / `max` as numbers only, and
  `Slider`'s `step` as `number | 'any'`). `@k8ordo/form` emits only values that
  fit: no `type` on a plain text field, `min` / `max` as numbers, `step` as
  `number | 'any'`, and
  the echoed `defaultValue` as a string — an array of the checked options on a
  checkbox group, none on a file field. Never widen a prop, or take one and
  drop it, for the form's sake: when the two disagree, change what
  `@k8ordo/form` emits. An attribute the element lacks or the field fixes
  itself is not a prop (`Textarea` has no `type`; `Combobox` and
  `ColorPicker` fix `type="text"`). The one exception is `required`, which
  `FormControl`'s props carry to every field: `CheckboxGroup`,
  `CheckboxCard`, `Slider`, and `RangeSlider` accept it and write it to no
  element, since no element they render takes it — a `<fieldset>` has no
  `required`, and HTML bars it on a range, which always has a value. A
  group's name says it instead: `useRequiredName`
  (`src/components/_internal/required-name.tsx`) adds the built-in
  `required` wording, hidden, after the label `aria-labelledby` points at.
- **Keep an uncontrolled value in the DOM.** Pass `defaultValue` /
  `defaultChecked` to the element, not a `value` / `checked` mirrored from
  state: a form reset — React's after every action included — restores the
  DOM without a change event, and the form reads dirtiness from the
  element's own default. Draw the look from `:checked` rather than from state.
  Where state is unavoidable (a filled track, a file list), put it back
  through `useFormReset` (`src/components/_internal/form-reset.ts`), never a
  `reset` listener of the field's own: `onReset` runs before the browser
  restores the element and `onRestored` after it, and neither runs for a
  reset the application cancelled. Take the element's value up in a
  layout effect when it mounts, through `useControllableState`'s
  `syncUncontrolled`: a value typed before hydration, or one Firefox restores
  on reload, is in the element only. That calls no `onChange`, since
  announcing a change made before hydration is React's (the controlled-field
  note under Forms in `docs/references/components.md`), and once React
  replays it a second announcement here would call `onChange` twice.
  `PromptInput`, whose box React controls even when it is uncontrolled, does
  the same. A control that only shows a value another element holds takes
  `autocomplete="off"` when that element does (`ColorPicker`'s chip and
  channels), so a reload never puts one back without the other.
  `src/components/reload.no-js.test.tsx` checks both.
- **Announce a value written in code.** Set the DOM value first, then dispatch
  one `new Event('input', { bubbles: true })` when it actually changed, and
  never during a reset. React's value tracker remembers the assignment, so the
  element's own `onChange` does not fire twice.
- **Submit a composite through `FormValue`** (`src/components/_internal/form-value.tsx`)
  when the visible part is not the element that submits (`Combobox`).
  Not `type="hidden"`: it is barred from constraint validation, cannot take
  focus, and with nothing selected no element carries the name at all. The
  submitting element is `aria-hidden` and `tabIndex={-1}`, and passes focus on
  to the visible part, so a failed submission's focus lands where a person
  works. `FileField` treats its own `<input type="file">` the same way, and
  hands the label and description to the trigger's bag.
- **A field that carries its own label draws its own message.** `Checkbox`
  and `Switch` are not wrapped in `FormControl`, so they take `errorText` /
  `helpText` and draw them through `FieldMessage`
  (`src/components/_internal/field-message.tsx`), whose look
  (`field-message.module.css`) `FormControl` shares. The wrapper is always
  rendered: adding it only when a message appears would remount the input
  and drop the focus the form just moved there after a failed submission.
  They draw the required mark too, after the label text and with the look
  `FormControl`'s has (`required-mark.module.css`): `aria-hidden`, since the
  input's own `required` says it, and absent where no label is drawn
  (`Checkbox`'s `labelHidden`, a `Switch` with an empty `label`).

A field that is a group itself (`Radio`, `RadioCard`, `CheckboxGroup`,
`CheckboxCard`, `RangeSlider`: a `radiogroup` or `group` element) is named,
not labelled: through a required `aria-labelledby`, or on `RangeSlider`
through `aria-label` or `aria-labelledby`. `FormControl`'s
`labelAs="group"` draws the heading `aria-labelledby` points at as a
`<span id>`: a `<label for>` cannot label a group, and a `<fieldset>` around
one nests a second group with the same name. `FileField` takes `'group'` too:
its trigger is a button named through `aria-labelledby`, and a button takes no
`required`. The heading's required mark is `aria-hidden`, as the label's is,
so a field is announced as required once, by itself: each radio of `Radio`
and `RadioCard` takes `required`, and a field with no element that can
(`CheckboxGroup`, `CheckboxCard`, `RangeSlider`, `FileField`'s trigger) adds
the wording to its name through `useRequiredName`. A
field that puts the `id` on a text input (`ColorPicker`, `DatePicker`,
`Combobox`) keeps `'label'`.

### Built-in wording

A component reads its own wording with `getMessages()` (`src/i18n/current.ts`),
which looks the dictionary up in the current locale `@k8ordo/i18n`'s set
resolves — Japanese when the application has no `@k8ordo/i18n` or has defined
no set. `@k8ordo/i18n` is an optional peer whose values are never imported:
the locale is read through `@k8ordo/contracts`' `currentLocale()`, which both
bundle. `registerMessages` takes the tag as `@k8ordo/i18n`'s
`RegisteredLocale`, a type-only import (`pnpm check:principles` allows
one), so a locale the application does not serve is a type error, and refuses
one that is not BCP 47 at run time. The tests register the locales they pass
in `src/test-locales.d.ts`, which the build leaves out. It is a plain function, not a
hook, so wording never makes a component a client module:
`src/components/compound-rsc.test.ts` keeps the ones that only read wording
(`Spinner`, `Anchor`, `Card`, `Breadcrumb`, `Code`, `Alert`, `Callout`, `Reasoning`, `ToolInvocation`) free
of `'use client'`, along with `FormControl` (wording and `useId`) and `Form`
(no hook at all). A new key goes into `messages.ts`, `ja.ts`, `en.ts`, and
`usage.ts` (the components that draw it); there is no provider and no context.
`pnpm generate:props` writes the key list in `docs/references/components.md`
from `usage.ts`, and the same mapping into `docs/props.generated.json`
(`messages`), which ships in `docs/` with the rest.

### Pending state

`Button` / `IconButton` waiting on their own action — an `action` promise, or
the form's action for a submit button — take `aria-busy` and `aria-disabled` and
ignore presses in the click handler, but never native `disabled`. A component
waiting on its `changeAction` does the same through the form-pending path it
already has (`pending = formPending || busy`: `aria-disabled`, `ignoreClick` /
`ignoreSelectKeys`, `readOnly` on a text input), with `aria-busy` on the
element that holds the value. Where the value is set by buttons (`Pagination`,
`Message.Feedback`), the pressed one shows a `Spinner` and the other one takes
native `disabled`, which is safe since it does not hold focus. `busy` is set
only when `changeAction` returns a promise, so a plain `setState` never
flashes the pending look. Chromium
moves focus to `body` once the focused element is disabled, so a keyboard user
who pressed the button would lose their place. Native `disabled` is kept for a
`disabled` the caller passed. A button the component's own state disables —
Previous on `Pagination`'s first page, either end of a `Carousel`, `Send` with
an empty `PromptInput`, a `Calendar` month beyond `min` / `max` — takes
`aria-disabled` (`Button` / `IconButton`'s `aria-disabled` prop) and never
native `disabled`, for the same reason and one more: when the page reloads,
Firefox puts a control whose `disabled` was removed after the page loaded back
to enabled before hydration, and React does not correct an attribute it
hydrates, so the server's `disabled` would be lost. The click handler covers implicit submission too:
Enter in a field fires a click at the default button, and `preventDefault()`
there cancels the submission. `PendingKeepsFocus` in `button.stories.tsx` shows
how to test it — keyboard focus, a promise the play function resolves, and two
animation frames before `toHaveFocus()`.

### Content that gets replaced

An element that gets swapped (`Tabs`' panels) is drawn from a deferred copy
of the selection (`useDeferredValue`), while the selection's own marks — the
selected tab, its indicator — follow the value at once. The swapped element
is wrapped in a `<ViewTransition>` whose `enter` / `exit` are keyed on the
component's own transition types and `none` otherwise: `Tabs` tags a
selection `tabs` plus `tabs-forward` / `tabs-backward` (by document order),
and its panels slide a little from the side the new tab lies on
(`tabs-motion.module.css`, one class per physical side, picked by the writing
mode and direction `Tabs.Root` reads from itself). So a page change
(`navigation-*`) or an application's own transition never moves them, and
`default="none"` keeps an unrelated transition inside the panel — a
`Button`'s action — from animating it. A panel that suspends keeps the current
one on screen until it is ready, also when the controlled value arrives in a
synchronous update (a store read through `useSyncExternalStore`,
`@k8ordo/state` included). React keeps `addTransitionType`'s types only while
a transition lane is pending on the root, so `useChangeAction` always sets its
own state in the transition, controlled or not; without it a store's
synchronous update would drop the types. The motion rules sit inside
`@media (prefers-reduced-motion: no-preference)`: `base.css` turns every view
transition off under `prefers-reduced-motion` from the `base` layer, which a
rule in `components` would override. The tests run with `reducedMotion:
'reduce'`, so a story checks the types React passes to `startViewTransition`
and the `view-transition-class` it puts on the panels, not the animation.

## Design Token System

No raw values — always the semantic tokens. They are custom properties declared
at `:root` in `src/styles/tokens.css`, named by the category `css-modules check`
reads: `--color-*`, `--spacing` / `--spacing-em`, `--radius-*`, `--shadow-*`
(including the focus rings `--shadow-ring-*`), `--font-family-*`,
`--font-size-*`, `--font-weight-*`, `--line-height-*`, `--letter-spacing-*`,
`--z-index-*`, `--duration-*`, `--easing-*`, `--breakpoint-*`. A name without a
category (`--teal-500`) is the palette, internal to `tokens.css`.

### Token Categories (color)

| Category   | Tokens                                                                                 | Usage              |
| ---------- | -------------------------------------------------------------------------------------- | ------------------ |
| Foreground | `--color-fg-base`, `-mute`, `-subtle`, `-inverse`                                      | Text colors        |
| Background | `--color-bg-base`, `-raised`, `-surface`, `-subtle`, `-mute`, `-emphasize`, `-inverse` | Surfaces           |
| Border     | `--color-border-base`, `-subtle`, `-mute`, `-emphasize`, `-inverse`                    | Borders            |
| Status     | `--color-{fg,bg,border}-{info,success,warning,error}`                                  | Semantic status    |
| Primary    | `--color-primary-{fg,bg,bg-subtle,bg-mute,bg-emphasize,border}`                        | Teal accent        |
| Secondary  | `--color-secondary-{fg,bg,bg-subtle,bg-mute,bg-emphasize,border}`                      | Cyan accent        |
| Group      | `--color-group-{primary,secondary,tertiary,quaternary}`                                | Data visualization |
| Other      | `--color-back-drop`, `--color-system-*` (system colors under forced colors)            |                    |

A color token with a dark value is `light-dark(<light>, <dark>)` at `:root`. A
custom property passes `light-dark()` on unresolved, and the element that uses
the value picks the color by its own `color-scheme`, so a token that reads
another one (`--shadow-ring-info` reads `--color-border-info`) is declared once,
at `:root`, and follows a nested `data-color-scheme` too.

### Dark Mode

Dark mode follows the OS setting, and `data-color-scheme="light"` or `"dark"` pins a scheme on an element and everything under it. `@k8ordo/color-scheme` writes the attribute on `<html>` only while a scheme is pinned, and the library never writes it. `tokens.css` sets `color-scheme: light dark` on `:root` and the pinned scheme under the attribute, so a page without JavaScript, or without `@k8ordo/color-scheme`, follows the OS. The color tokens' `light-dark()` follows `color-scheme`, and components never branch on it. A site that is light only sets `color-scheme: light` on `:root` in its own unlayered CSS. The attribute's name is `COLOR_SCHEME_ATTRIBUTE` in `@k8ordo/contracts`; a stylesheet cannot import it, so `src/styles/tokens-css.test.tsx` writes the attribute by that constant and reads the colors back. Once the User Preferences API (`navigator.preferences.colorScheme`) is Baseline in all four core engines, it is the candidate to replace the attribute.

Under `@media print` everything goes back to light: `tokens.css` sets `color-scheme: light` on `:root` and on `[data-color-scheme='dark']` in `@layer base`, so every `light-dark()` gives its light value (the light `prefers-contrast: more` values included). A page that prints in the screen scheme restates the three `color-scheme` rules under `@media print` in its own unlayered CSS; the library has no switch for it. The bridge's `dark:` applies only `not print` and `light:` applies everywhere in print, so neither follows that override.

### High Contrast and Forced Colors

The stylesheet follows `prefers-contrast: more` and `forced-colors: active`; `@k8ordo/color-scheme` is not involved, since the OS owns both settings.

- `tokens.css` redefines text and border tokens (and the dark `bg-emphasize`) inside `@media (prefers-contrast: more)` on `:root`, each as a `light-dark()` pair, so a consumer's later `:root` override still wins. A name only one side changes keeps the other side's usual value.
- A surface outlined only by a shadow or a ground takes `highContrast.edge` (`src/components/_internal/high-contrast.module.css`): an inset outline under either setting, `--color-border-base` under `prefers-contrast: more` and `CanvasText` under forced colors. Every part of it, color and offset included, sits behind those media queries and `:not(:focus-visible)`, so a surface that takes focus itself (the `<dialog>` of `Dialog` and `Drawer`) keeps the browser's own focus ring untouched.
- Under forced colors only system colors survive and shadows are dropped. Paint selected state with `var(--color-system-highlight)` / `var(--color-system-canvas-text)` inside `@media (forced-colors: active)`, never rely on `box-shadow` for a boundary or focus, and hide with `visibility: hidden`, not a transparent color (a transparent color is repainted).
- A part that keeps its own colors (`Code`'s color swatch, `ColorPicker`'s preview and tracks) takes `highContrast.ownColors` (`forced-color-adjust: none`) and is not repainted at all: its border, outline and focus ring keep whatever color the cascade gives them, a transparent one included, and its `box-shadow` stays. Give each of them a `--color-system-*` color inside `@media (forced-colors: active)` (`CanvasText`, the color the browser paints the others), and drop the shadow there. `ForcedColorsOwnColors` in `src/styles/high-contrast.stories.tsx` checks that the three keep their colors and get those.

### Focus Style

`focusRing.ring` (`src/components/_internal/focus-ring.module.css`): on `:focus-visible`, a transparent border, no outline, and `box-shadow: var(--shadow-ring-info)`. A date or time `<input>` takes it on `:focus` as well: the focus sits on the field's inner parts (year, month, day), and WebKit then matches `:focus` on the input but never `:focus-visible`, while Chromium and Firefox match `:focus-visible` on such a field whenever it has focus. The border stays when the element is `[aria-invalid='true']` (for `ringWithin`, when anything inside it is), so a field's error border shows while it has focus: style the error border on the field and do not copy the ring into its module. Under forced colors a transparent 2px outline, which the browser paints, since the ring is a shadow. Where the component has a shadow of its own, write the focus rule locally with both, ring first (`var(--shadow-ring-info), var(--shadow-xs)`). An item that shows focus with a ground instead (`DropdownMenu`) keeps a transparent 2px outline and colors it under `prefers-contrast: more`. The range thumb (`src/components/form/slider/range-input-class.module.css`, shared by `Slider`, `RangeSlider`, and `ColorPicker`) draws both the ring and its forced-colors outline on `::-webkit-slider-thumb` / `::-moz-range-thumb`, not on the input.

### The Tailwind bridge

`src/styles/tailwind.css` (published as `./tailwind.css`) is for consumers using Tailwind CSS 4, who import it after their own `@import 'tailwindcss'`: it imports `index.css`, maps Tailwind's theme namespaces onto the tokens with `@theme inline reference` (so `bg-bg-base` reads `var(--color-bg-base)` and the theme declares no variables of its own), and keeps the `dark:` / `light:` / `vertical:` variants (`dark:` where the nearest pin is dark, or where nothing pins one and the OS is dark; a selector cannot name the nearest pin, so the variants read `<html>` and one island inside it, and `examples/ui-integrations/src/tailwind-variants.browser.test.tsx` checks every pairing under both OS settings and in print) and the `grid-cols-auto-fill-*`, `writing-*`, `z-overlay|modal|toast` utilities. It never imports `tailwindcss`, and the package does not depend on it, not even as a dev dependency: the bridge is compiled and checked where Tailwind is, by `examples/ui-integrations/src/tailwind.test.ts`, against the built `dist/` and `./tokens`. Add a token to `tokens.css`, and a color token also needs its line in the bridge (that test fails until it has one).

## Testing

- **Component tests** rely on Storybook stories as test fixtures via `@storybook/addon-vitest`. Writing a story IS writing a test.
- **Hook tests** use `vitest-browser-react` for rendering hooks in a real browser.
- **Form wiring** is a story too: every form field has a `WithForm` story that spreads a field's `props` from `@k8ordo/form` onto it inside `ActionForm` (`.storybook/action-form.tsx`), whose action calls `parseForm` the way a Server Action would. Its play submits, fails on the server (the action refuses `却下` in `MemoField`, a check no declaration can carry), resets, and reads `isDirty` from the `変更あり` / `変更なし` line. `parseForm` echoes the submitted values on success as well, so after any submission they are the fields' defaults and a reset goes back to them. `storybook/test`'s `userEvent` remembers what it typed and a form reset restores only the DOM, so type into a field with `fill` from the same file, which clears it first. `@k8ordo/form` is a devDependency and resolves from its `dist/`, so build it first on a fresh checkout.
- A play's typing is a script's assignment, not a user edit, and the browser flags `tooShort` / `tooLong` only for a user edit; a play's pointer and keys are synthetic, so they never put an element under `:hover` and never set off the browser's own Escape or light dismiss. Those checks — the length flags, a pressed `Toolbar` item keeping its ground under a real `:hover`, an overlay closing on Escape or a press outside it — live with `FormValue`'s own tests in the `form` project (`src/components/form/**/*.test.tsx`, `src/components/_internal/**/*.test.tsx`, `src/components/buttons/**/*.test.tsx`, `src/components/overlays/**/*.test.tsx`): plain Vitest browser tests with Playwright's real input and pointer, one file at a time (`fileParallelism: false`), since Firefox hands focus between pages that run side by side. `styles.css` is not loaded there, so a visually hidden input (`srOnly`) cannot be clicked: press its label, as a user does; a test that reads the look imports `src/styles/index.css` itself.
- **Before JavaScript runs** is a test of its own, since a story always hydrates. A part that opens and closes does it with the platform's own markup — `<details>`, a `command` / `commandfor` button, a `popovertarget` — so a server-rendered page works before hydration and without JavaScript, and its `*.no-js.test.tsx` holds it to that in the `no-js` project: it renders with `react-dom/server`'s `renderToString`, puts the markup on the page without handing it to React, and opens and closes it with Playwright's real input. The behaviour React adds once it hydrates (moving and returning focus, controlled `isOpen`, the animations) stays in the stories. A reload is checked there too: `src/components/reload.no-js.test.tsx` loads the server's markup as a page of its own in an iframe (markup set through `innerHTML` is neither reloaded nor restored), hydrates it, changes it the way a visitor would, reloads, and compares the markup before hydration with what the server sent. A component whose own state changes a control's `disabled` after hydration belongs there, since Firefox restores that state on reload, and so does one that draws from a field's value besides the field itself: it is hydrated after the reload, and after a value entered before hydration, which every engine keeps, and what it draws is compared with the field.
- **Helper tests** are standard unit tests, no browser needed.
- **There is no jsdom project, and components are not written to survive one.** They call `ResizeObserver`, `matchMedia`, `dialog.showModal`, and the Popover API directly — no support checks, no null branches. Consumers are told to test in a real browser (`docs/GUIDE.md`); do not reintroduce a guard layer to make a synthetic DOM work.
- Storybook preview wraps all stories in `ToastProvider` with light/dark theme toggle, and defines a `@k8ordo/i18n` locale set (`.storybook/locales.ts`, default `ja`) so the built-in wording is Japanese; a story renders in English with `beforeEach: inEnglish` from the same file.
- Every story runs twice: `components` in light and `components-dark` in dark (`storybookTest({ initialGlobals: { theme: 'dark' } })`), because axe only checks the colors on screen. The dark run is Chromium only, and `TEST_BROWSER=firefox` or `webkit` leaves the project out: axe computes contrast from resolved colors, which every engine resolves alike, and the `tokens-css-*` projects check `light-dark()` in each. A story that pins `parameters.theme` stays in that theme in both.
- The story projects run with `isolate: false`: the story files a worker runs share one page, which saves building it again for each file. A story leaves nothing behind on `document`, `window` or a module — undo it in the cleanup `beforeEach` returns, not at the end of the play, which a failure skips. `mockingDate` in the preview leaves `Date` running for the same reason: Vitest numbers a setup file's import with `Date.now()`, so a frozen `Date` stops the setup files from running again, and from the third file on a worker registers none of their hooks — VRT then takes no screenshot and the run still passes. A component reads the current time through `Temporal.Now`, which is frozen. The plain browser tests (`form`, `hooks`, `no-js` and the rest) still get a page per file.
- A form field in a story is given a name (`aria-label` in the meta `args`, and on any field a custom `render` draws), not a disabled `label` rule.
- `src/styles/contrast.stories.tsx` renders every pair in `docs/references/color.md`'s contrast table, AAA rows under `color-contrast-enhanced`; keep the two in step.
- The OS color settings cannot be switched per story, so they get projects of their own: `components-forced-colors` (Playwright `forcedColors: 'active'`) runs only stories tagged `forced-colors`, `components-contrast-more` (`contrast: 'more'`) only those tagged `contrast-more`, and `components` excludes both tags. `components-forced-colors-contrast-more` runs the `forced-colors` stories again with both settings, as a Windows contrast theme sets them: a `prefers-contrast: more` rule can then win over a `forced-colors: active` one. Those stories live in `src/styles/high-contrast.stories.tsx`, hidden from the sidebar (`!dev`). Browser context options go in `playwright({ contextOptions })`; Vitest 5 ignores `instances[].context`.
- A test run that Storybook starts (its Testing panel, and `pnpm exec storybook tools test run`) sets `VITEST_STORYBOOK=true`, and `vite.config.ts` then builds only the `components` project: `@storybook/addon-vitest` renames each story project after its config dir, so the five would share one name and Vitest would not start. The dark, forced-colors and contrast-more projects run through `pnpm test`.
- A focus mark a play function cannot read (a range thumb is a pseudo-element; WebKit emulates forced colors as the media query alone, so a transparent outline still reads as transparent) is compared as screenshots, with and without focus, in `src/styles/forced-colors.test.tsx`, run by the `forced-colors` project (plain Vitest browser tests under `forcedColors: 'active'`). WebKit keeps the `box-shadow` ring, so those tests catch a regression only in Chromium and Firefox.
- Print media has no Playwright context option either, so `src/styles/print.test.tsx` runs in a `print` project of its own and switches the page with the `emulateMedia` command defined there (`page.emulateMedia` on the Playwright side). It reads the names of the `light-dark()` tokens from the loaded stylesheet and compares the colors they give in print with the ones measured on screen, so it never copies a token value. `prefers-contrast: more` is not switched by that command: `print-contrast-more` runs the same file with `contrast: 'more'` as a context option, because Firefox's emulation never restyles the page when only the contrast changes (`matchMedia` flips, computed styles do not).
- `./tokens.css` is checked on a page that loads nothing else: `src/styles/tokens-css.test.tsx` puts the built `dist/styles/tokens.css` into an iframe and compares the colors the tokens give there with the ones an element gets under its own `color-scheme`: with nothing pinned, with `<html>` pinned, with an island, with a light-only override, and in print. The OS setting is a context option, so the file runs twice, in `tokens-css-light` and `tokens-css-dark` (`colorScheme`); print is switched with the same `emulateMedia` command as `print`. It reads `dist/`, so build first.
- a11y addon fails a story on violations (`test: 'error'`), `color-contrast` included. Only overlay stories that axe misreads while they fade in turn `color-contrast` off for themselves: every `Dialog` and `CommandPalette` story, and one story in `Popover`.
- Mock date is set to `2023-01-02 12:34:56` in Storybook.

## Build Pipeline

1. `vp pack` — tsdown emits every `src/**/*.{ts,tsx}` except stories and tests file by file (`unbundle`) → ESM with `.d.mts` type declarations, keeping the directory layout under `dist/`; in-source tests are dropped by defining `import.meta.vitest` as `undefined`. Each `*.module.css` becomes `*.module.css.mjs` plus a compiled `.css` it imports (`pack.css.inject`), wrapped in `@layer components` by the plugin in `vite.config.ts`; class names are hashed from the path under this directory (`css.lightningcss.projectRoot`). `src/styles/index.css` is an entry too and becomes `dist/styles/index.css` (`./styles.css`) with its `@import`s inlined, and so is `src/styles/tokens.css`, one of those imports, which becomes `dist/styles/tokens.css` (`./tokens.css`); `src/styles/tailwind.css` is copied as is.
2. `node scripts/build-tokens.ts` — writes `dist/styles/tokens.mjs` / `.d.mts` (`./tokens`) from `src/styles/tokens.css`: each token by name, with its value and the value it takes in the dark, under `prefers-contrast: more`, and in both. A token declared anywhere but `:root` and `@media (prefers-contrast: more) :root` fails the build, since that shape has no place for it.

`./tokens.css` is for a page that reads the variables and nothing else: the tokens outside any layer, and the `color-scheme` rules. Those rules live in `tokens.css` rather than in `base.css` for its sake — the colors are `light-dark()`, so without them such a page would follow neither the OS nor `data-color-scheme` — and they stay in `@layer base`, so a page that is light only overrides them with an unlayered `:root { color-scheme: light; }`. `--writing` is not a token and stays in `base.css`. `dist.test.ts` holds the file to the tokens `styles.css` declares outside a layer (all but `--writing`), those rules and nothing else, with every `light-dark()` left as written.

`src/styles/dist.test.ts` holds the output to the contract: every component CSS file is in `@layer components` after the full layer statement, every `.module.css.mjs` imports its CSS, `styles.css` puts nothing but tokens outside a layer, and `tokens.mjs` has every token of `tokens.css` with its modes. It reads `dist/`, so build first.

The CSS is compiled for the browsers `src/styles/css-target.ts` exports (`./css-target`: `newlyAvailableTargets` from `@k8ordo/contracts`, the ones `@k8ordo/framework` aims an application at) — by `vp pack`, and by Vite under Storybook and the tests, through both `build.cssTarget` and `css.lightningcss.targets` — so Lightning CSS rewrites none of `light-dark()`, `:dir()` and nesting. An application without the framework passes the same values to its own Vite config (`docs/GUIDE.md`), and `src/styles/css-target.test.ts` builds `dist/`'s CSS with them under `transformer: 'lightningcss'` and reads `light-dark()`, `:dir()` and the `&` inside `@scope` back as written.

The types of the CSS modules come from `@k8ordo/css-modules`, a TypeScript content mapper listed under `contentMappers` in `tsconfig.json`. TypeScript runs it only when allowed to: `typecheck` passes `--runExternalCode` to `tsc`, `vp pack` sets `tsgo.runExternalCode` for the declarations, and every script that runs `vp check` over it, and the pre-commit hook, sets `TSRS_LINT_RUN_EXTERNAL_CODE` for the type-aware lint. It cannot be set in `vite.config.ts`: `vp check` hands the linter the config it has already read, so the linter never runs that file. The entry lists `extensions` although the package declares them, because tsdown reads them from the tsconfig alone.

## Export Structure

The authoritative list is the `exports` map in `package.json`.

```
@k8ordo/ui                     core UI components and public types (AI chat is under /ai, icons under /icons)
@k8ordo/ui/icons               line icons (one module each) and BaseIcon
@k8ordo/ui/i18n                ja / en, registerMessages, and the Messages type
@k8ordo/ui/testing             resetMessages, for tests
@k8ordo/ui/ai                  AI chat components
@k8ordo/ui/ai/response         Response renderer only
@k8ordo/ui/code-block          CodeBlock (Server Component; shiki is an optional peer, server-only a dependency)
@k8ordo/ui/catalog             the generative-UI catalog, for no format in particular (server-safe)
@k8ordo/ui/catalog/render      how each catalog component is drawn ('use client')
@k8ordo/ui/tokens              design tokens as data: the CSS value of each, and of its modes
@k8ordo/ui/styles.css          layer order, tokens, reset and base (each component imports its own CSS)
@k8ordo/ui/tokens.css          the tokens and the color-scheme rules of styles.css alone (no reset, no base)
@k8ordo/ui/tailwind.css        Tailwind CSS 4 bridge, imported after tailwindcss (styles.css + utilities for the tokens)
@k8ordo/ui/css-target          cssTarget and lightningcssTargets: the browsers the CSS is written for, for a Vite config
@k8ordo/ui/package.json        the manifest, for tools that read it
```
