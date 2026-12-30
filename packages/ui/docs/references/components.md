# @k8ordo/ui component catalog

## Importing

```tsx
// The stylesheet (required). In a Tailwind CSS 4 project, a CSS file
// imports 'tailwindcss' and then '@k8ordo/ui/tailwind.css' instead
import '@k8ordo/ui/styles.css';
// The provider for toasts (once, at the app root, when you use useToast)
import { ToastProvider } from '@k8ordo/ui';
// Components (all from the root entry)
import { Button, Card, TextField } from '@k8ordo/ui';
// And CodeBlock, which highlights on the server and has its own entry
import { CodeBlock } from '@k8ordo/ui/code-block';
// Except the icons, which have their own entry
import { CheckIcon } from '@k8ordo/ui/icons';
```

Every component can be rendered from a Server Component, compound ones
included: `Tabs.Root`, `Accordion.Item`, `Popover.Trigger`, and the rest are
composed outside the client modules, so the parts resolve on the server. Only
the interactive parts carry `'use client'`.

What a Server Component cannot do is pass a client part a function other
than a Server Action. A part whose required prop is a function — the
`renderItem` of `Popover.Trigger`, `Tooltip.Trigger`, `ContextMenu.Trigger`,
`Toolbar.Item`, and `FileField.Trigger`, `DataTable`'s `getRowId` and a
column's `cell` — is rendered from a Client Component, as is any part given
`onChange` or another handler. A `changeAction` that is a Server Action is
the exception: the Server Component passes it straight in. `FormControl` and `Form` are not client
modules: a Server Component renders them with `renderInput` and with a Server
Action as `action`, and only the fields inside are client parts.

## Changing a value

A component whose value one action of the user settles takes `changeAction`,
never `onChange`: it is called with the new value (no event) inside a
transition, the component shows that value at once, and until a returned
promise settles it sets `aria-busy` and ignores the next change. If it throws,
the value goes back and the error reaches the nearest Error Boundary. A value
that streams while the user types or drags, and the news that something opened
or closed, keep `onChange`. The GUIDE's "Changing a value" has the whole
contract and what a pending action holds up.

## Render props

Two different contracts are spelled `render*`, and mixing them up is the usual
source of surprise.

**Replacing the element** — `renderAnchor` on `Button` and `IconButton` (with
`href`), `Anchor`, `Breadcrumb.Link`, `SideNav.Link`, `DropdownMenu.Item` /
`ContextMenu.Item` (with `href`), and `Card` (with `href`). The component computes
everything and hands back the exact props it would have put on its own `<a>`,
so substituting a framework `<Link>` loses nothing. Spread the bag onto whatever
you render.

- `Button` and `IconButton` hand back `href`, `className`, the composed
  `children` (icons included, and on `Button` the hidden new-tab wording),
  `ref`, `onClick`, `aria-disabled`, `target` / `rel` with `openInNewTab`,
  and every anchor attribute the caller passed. `IconButton` adds
  `aria-label` and the tooltip's handlers, chained with any the caller
  passed. While `disabled`, the supplied `onClick` calls `preventDefault()`,
  so the link does not navigate.
- `Anchor` hands back `href`, `className`, `children` (with the new-tab icon
  and the visually hidden new-tab wording with `openInNewTab`), `target` /
  `rel` with `openInNewTab`, and every other
  anchor attribute the caller passed, plus `kind` (`'internal'` |
  `'external'`, see [Anchor](#anchor)). `kind` is not an attribute: destructure it away before
  spreading, or use it to choose between a framework `<Link>` and a plain `<a>`.
  There is no `ref` and no disabled state.
- `Breadcrumb.Link` hands back `href`, `className`, `children`, and every other
  anchor attribute the caller passed. A `current` link renders
  `<span aria-current="page">`, without those attributes, and does not call
  `renderAnchor`.
- `SideNav.Link` hands back `href`, `className`, `children`, `aria-current`
  (`'page'` on the current link), and every other anchor attribute the caller
  passed. A current link is still a link.
- `DropdownMenu.Item` and `ContextMenu.Item` hand back `href`, `className`,
  `children` (the `label`), `role` (`'menuitem'`), and the keyboard wiring
  (`id`, `ref`, `tabIndex`, `onFocus`, `onClick`, `onKeyDown`). Spread all of
  it: the wiring is what moves the arrow keys onto the item, closes the menu
  when it is chosen, and lets Space choose it.
- `Card` hands back `href`, `className`, `aria-labelledby`, and `target` /
  `rel` with `openInNewTab` (`CardRenderAnchorProps`). There are no
  `children`: the link lies over the card's content and takes its name from
  `aria-labelledby`, which with `openInNewTab` also points at the hidden
  new-tab wording.

**Filling a slot** — `renderInput` on `FormControl`, and `renderItem` on
`Popover.Trigger`, `Tooltip.Trigger` and `FileField.Trigger`. Here the
component owns no element of its own. It computes wiring —
ids, ARIA relationships, open/close handlers — and you supply the element that
wiring belongs to. Those bags carry only the wiring, and they are required
rather than optional.

## Buttons

### Button

```tsx
import { Button } from '@k8ordo/ui';

<Button
  size="sm" | "md" | "lg"
  color="primary" | "secondary" | "base"
  variant="solid" | "outline" | "skeleton"
  type="button" | "submit" | "reset"
  width="fit" | "full"
  startIcon={<Icon />}
  endIcon={<Icon />}
  disabled={false}
  action={async () => {}}
>
  Button
</Button>
```

Props:

- `action`: `() => void | Promise<void>`
- `aria-disabled`: `boolean`
- `children`: `ReactNode`
- `color`: `'primary'` | `'secondary'` | `'base'` (default: `'primary'`)
- `disabled`: `boolean` (default: `false`)
- `endIcon`: `ReactNode`
- `href`: `T`
- `openInNewTab`: `boolean`
- `renderAnchor`: `(props: RenderAnchorProps<T>) => ReactNode`
- `size`: `'sm'` | `'md'` | `'lg'` (default: `'md'`)
- `startIcon`: `ReactNode`
- `type`: `'button'` | `'submit'` | `'reset'` (default: `'button'`)
- `variant`: `'solid'` | `'outline'` | `'skeleton'` (default: `'solid'`)
- `width`: `'fit'` | `'full'` (default: `'fit'`)
- Other props are forwarded to `ComponentPropsWithRef<'button'> | ComponentPropsWithRef<'a'>`, except `className` / `style` / `rel` / `target`.

`action` runs inside a transition. While the promise it returns is pending —
and, with `type="submit"`, while the form's action is pending — the button
carries `aria-busy` and `aria-disabled` and ignores presses, including the
implicit submission of pressing Enter in a field, from the moment it is
pressed. The look follows later: only once the wait has lasted 200 ms does a
spinner cover the label, which stays in place, hidden, so the button keeps its
size; once shown, the spinner stays at least 500 ms, so a fast action shows
nothing and a slow one does not blink. A pending button keeps its colors — it
does not take the disabled look — and its accessible name: the spinner is
hidden from assistive technology, which hears `aria-busy` instead. It does not
become natively `disabled`: Chromium moves focus to `body` when the focused
element is disabled, so a keyboard user who pressed the button would lose their
place. The `disabled` you pass is native, and takes the button out of the tab
order. `aria-disabled` disables the button without that: it keeps the disabled
look and its place in the tab order, says it is unavailable, and ignores
presses. Pass it for a button your own state disables — Next on the last
page — so the press that disables it leaves focus on it, and so a reload in
Firefox, which puts back a control enabled since the page loaded before
React hydrates it, has no native `disabled` to undo. A synchronous update a
user may press again at once belongs in
`onClick`, since `action` ignores presses while its transition is pending. Only
`type="submit"` follows the form's pending state; `type="reset"` resets the
form it belongs to.

A skeleton `Button` shows its state in the text color. A toggle passes
`aria-pressed` and a link to the current page passes `aria-current`; the text
then takes the info color. The state lives in the ARIA attribute, so assistive
technology hears what the color shows. Inside a `Toolbar` the toolbar shows a
pressed item by its ground instead, and the text is `fg-base` (see
[Toolbar](#toolbar)). A solid or outline toggle has no pressed look of its own;
switch its `variant` or `color` with the state.

With `href`, `Button` renders an `<a>` with the same look. That form takes
anchor attributes (`download`, `data-*`, …) and no `type` or `action`.
`openInNewTab` opens the link in a new tab, as `Anchor` and `Card` do: it
sets `target="_blank"` and `rel="noopener noreferrer"` and adds the hidden
new-tab wording (`opensInNewTab`) to the link's name, so there is no
`target` or `rel` to pass. `disabled` sets `aria-disabled` and stops the
click from navigating.
`renderAnchor` draws a link component of your own, such as Next.js's `<Link>`;
see [Render props](#render-props) for what it receives. The type of `href` is
kept in the bag, so a typed route stays typed.

```tsx
<Button color="base" href="/settings" variant="outline">
  Settings
</Button>

<Button href="/settings" renderAnchor={(props) => <Link {...props} />}>
  Settings
</Button>

<Button href="https://example.com/docs" openInNewTab variant="outline">
  Docs
</Button>
```

`width="full"` stretches the button across its container, as `Card`'s does;
the default, `fit`, wraps the content.

### IconButton

An icon-only button. `variant` picks the ground: `skeleton` (the default) has
none, and `solid` fills it with the `color` family, as `Button` does. `label`
is the accessible name and the tooltip; the tooltip is not added as a
description, since it would repeat the name.

```tsx
import { IconButton } from '@k8ordo/ui';

<IconButton label="Close" size="md">
  <XIcon />
</IconButton>;
<IconButton color="primary" label="Send" variant="solid">
  <SendIcon />
</IconButton>;
```

Props:

- `label`: `string` (required)
- `action`: `() => void | Promise<void>`
- `aria-disabled`: `boolean`
- `children`: `ReactNode`
- `color`: `'primary'` | `'secondary'` | `'base'` (default: `'primary'`)
- `disabled`: `boolean` (default: `false`)
- `href`: `T`
- `openInNewTab`: `boolean`
- `renderAnchor`: `(props: RenderAnchorProps<T>) => ReactNode`
- `size`: `'sm'` | `'md'` | `'lg'` (default: `'md'`)
- `tooltipDisabled`: `boolean` (default: `false`)
- `tooltipPlacement`: `Placement` (default: `'top'`)
- `type`: `'button'` | `'submit'` | `'reset'` (default: `'button'`)
- `variant`: `'solid'` | `'skeleton'` (default: `'skeleton'`)
- Other props are forwarded to `ComponentPropsWithRef<'button'> | ComponentPropsWithRef<'a'>`, except `className` / `style` / `rel` / `target`.

`action` keeps the button busy the way `Button`'s does — `aria-busy`,
`aria-disabled`, presses ignored, focus kept — and covers the icon with the
same delayed spinner, keeping the button's size, colors and name. `type`
takes `'button'`, `'submit'`, or `'reset'`, and only a submit button follows
the form's pending state. `disabled` and `aria-disabled` are `Button`'s too.

With `href`, `IconButton` renders an `<a>`, named by `label` and with the same
tooltip. `openInNewTab` opens it in a new tab as `Button`'s does, and adds the
new-tab wording to its name after `label`; the tooltip stays `label`.
`renderAnchor` replaces that `<a>` under the same contract as
`Button`'s; the bag also carries `aria-label` and the tooltip's handlers and
`ref`, so spreading it keeps the tooltip.

```tsx
<IconButton href="/contact" label="Mail">
  <MailIcon />
</IconButton>
```

### CopyButton

A button that copies text to the clipboard and shows that it did: its icon
turns into a check for two seconds (an error icon if the write fails), and a
live region beside it announces `copied` / `copyFailed` from the dictionary. The
button's name stays the same throughout. By default it is an outline `Button`
with its `label` as text; `iconOnly` makes it a skeleton `IconButton` whose
`label` is the tooltip.

```tsx
import { CopyButton } from '@k8ordo/ui';

<CopyButton value={css} label="Copy CSS" size="sm" />;

// Icon only, e.g. in the header of a code block
<CopyButton value={code} label="Copy code" iconOnly size="sm" />;

// Build the text when the button is pressed: read the DOM, or fetch it
<CopyButton
  label="Copy as Markdown"
  value={async () => (await fetch(`/blog/${slug}.md`)).text()}
/>;
```

`value` may be a function, and it may return a `Promise`. It is called on the
click, and the promise goes to the clipboard as it is (a `ClipboardItem`), so the
write starts inside the click even when the text arrives later. Safari refuses
a write that begins after an `await`.

Props:

- `value`: `string` | `(() => string | Promise<string>)` (required)
- `disabled`: `boolean` (default: `false`)
- `iconOnly`: `boolean` (default: `false`)
- `label`: `string`
- `size`: `'sm'` | `'md'` | `'lg'` (default: `'md'`)

### Toolbar

A group of controls that takes one Tab stop (the WAI-ARIA toolbar). Arrow keys
move between the items — left/right when `orientation` is `horizontal`, up/down
when `vertical`, and in vertical writing mode the other pair, since the row
itself runs vertically — `Home` / `End` jump to the ends, and disabled items are
skipped. Tab leaves the toolbar, and coming back lands on the item last focused.

Each item is a slot: `Toolbar.Item`'s `renderItem` receives `ref`, `tabIndex`,
and `onFocus` (`ToolbarItemProps`) to spread onto a `Button`, an `IconButton`,
or any other button. A toggle item sets `aria-pressed`; the toolbar shows a
pressed item on the `bg-emphasize` ground with `fg-base` text (a disabled item
keeps its disabled text). The root needs a name (`aria-label` or
`aria-labelledby`).
Items are meant to be buttons: a control that uses the arrow keys itself (a text
field, a slider) would fight the toolbar for them.

```tsx
import { IconButton, Toolbar } from '@k8ordo/ui';

<Toolbar.Root aria-label="Formatting">
  <Toolbar.Item
    renderItem={(props) => (
      <IconButton {...props} label="Copy">
        <CopyIcon />
      </IconButton>
    )}
  />
  <Toolbar.Separator />
  <Toolbar.Item
    renderItem={(props) => (
      <IconButton
        {...props}
        aria-pressed={isList}
        label="Bulleted list"
        onClick={toggleList}
      >
        <ListIcon />
      </IconButton>
    )}
  />
</Toolbar.Root>;
```

Props (Root):

- `children`: `ReactNode`
- `orientation`: `'horizontal'` | `'vertical'` (default: `'horizontal'`)
- `ref`: `Ref<HTMLDivElement>`
- Other props are forwarded to `HTMLAttributes<HTMLDivElement>`, except `className` / `style` / `role` / `aria-orientation`.

Props (Toolbar.Item):

- `renderItem`: `(props: ToolbarItemProps) => ReactElement` (required)

## Navigation

### Breadcrumb

A breadcrumb trail, as a compound component.

```tsx
import { Breadcrumb } from '@k8ordo/ui';

<Breadcrumb.List>
  <Breadcrumb.Item>
    <Breadcrumb.Link href="/">Home</Breadcrumb.Link>
  </Breadcrumb.Item>
  <Breadcrumb.Separator />
  <Breadcrumb.Item>
    <Breadcrumb.Link href="/products">Products</Breadcrumb.Link>
  </Breadcrumb.Item>
  <Breadcrumb.Separator />
  <Breadcrumb.Item>
    <Breadcrumb.Link href="/products/1" current>
      Details
    </Breadcrumb.Link>
  </Breadcrumb.Item>
</Breadcrumb.List>;
```

Props (Breadcrumb.List):

- `children`: `ReactNode`
- `size`: `'sm'` | `'md'` | `'lg'` (default: `'md'`)

Props (Breadcrumb.Link):

- `href`: `T` (required)
- `children`: `ReactNode`
- `current`: `boolean` (default: `false`)
- `renderAnchor`: `(props: RenderBreadcrumbAnchorProps<T>) => ReactNode` (default: `defaultRenderBreadcrumbAnchor`)
- Other props are forwarded to `AnchorHTMLAttributes<HTMLAnchorElement>`, except `className` / `style`.

`Breadcrumb.Link` passes any other anchor attribute (`hrefLang`, `data-*`) to
the `<a>`, and its `renderAnchor` receives them with `href`, `className`, and
`children`; see [Render props](#render-props).

Props (Breadcrumb.Item):

- `children`: `ReactNode`

### Pagination

Pagination. It shows previous/next buttons and the current page only — there is no list of page numbers. Pages count from 1. Pass `value` to own the page yourself, or `defaultValue` to let the component keep it; either way `changeAction` receives the page a button moves to. While it is pending, the pressed button shows a spinner and the other one is disabled. Previous on the first page and Next on the last take `aria-disabled` instead, so the button that reached the end keeps focus.

```tsx
import { Pagination } from '@k8ordo/ui';

<Pagination changeAction={setPage} totalPages={10} value={page} />;
<Pagination changeAction={load} defaultValue={1} totalPages={10} />;
```

Props:

- `totalPages`: `number` (required)
- `changeAction`: `(page: number) => void | Promise<void>`
- `defaultValue`: `number`
- `disabled`: `boolean` (default: `false`)
- `label`: `string`
- `nextLabel`: `string`
- `prevLabel`: `string`
- `ref`: `Ref<HTMLElement>`
- `value`: `number`
- Other props are forwarded to `HTMLAttributes<HTMLElement>`, except `className` / `style` / `onChange` / `children` / `aria-label`.

### Stepper

The steps of a process in order, as an `<ol>`: done steps show a check and are
read with the built-in `stepperComplete` wording, and the current step carries
`aria-current="step"`. `value` is the index of the current step (0-based);
`steps.length` marks every step done. With `interactive`, done steps become
buttons that go back to them (`changeAction` receives the index); steps ahead are
never buttons. Name the list with `aria-label`.

`orientation` is logical: `horizontal` lays the steps along the line and
`vertical` stacks them, so inside `writing-v` they run top to bottom and right
to left respectively, with the connecting lines drawn to match and the step
numbers kept upright. In `horizontal`, every step takes an equal share of the
width: the first row holds only the step markers and the lines between them,
and each step's label and description sit under its marker, wrapping within
that share. The lines keep their length however long the labels are, and a
narrow container wraps the text rather than squeezing the lines.

In a multi-step form (see `@k8ordo/form`'s guide), keep every step mounted and
drive `value` from the step you show.

```tsx
import { Stepper } from '@k8ordo/ui';

<Stepper
  aria-label="Sign-up"
  changeAction={setStep}
  interactive
  steps={[
    { label: 'Plan', description: 'Pick what fits' },
    { label: 'Payment' },
    { label: 'Review' },
  ]}
  value={step}
/>;
```

Props:

- `steps`: `readonly StepperStep[]` (required)
- `changeAction`: `(value: number) => void | Promise<void>`
- `defaultValue`: `number`
- `interactive`: `boolean` (default: `false`)
- `orientation`: `'horizontal'` | `'vertical'` (default: `'horizontal'`)
- `ref`: `Ref<HTMLOListElement>`
- `value`: `number`
- Other props are forwarded to `OlHTMLAttributes<HTMLOListElement>`, except `className` / `style` / `children` / `onChange`.

### SideNav

Side navigation: groups of links, each under a small title, with the page being
shown marked by a bar (`aria-current="page"`). The library has no router, so
you say which link is current, and swap the `<a>` for your router's link with
`renderAnchor` — it replaces the element, and its bag holds `href`,
`className`, `children`, `aria-current`, and every other anchor attribute you
passed (an `onClick` that closes a drawer, say). Every part renders from a
Server Component.

```tsx
import { SideNav } from '@k8ordo/ui';

<SideNav.Root label="Components">
  <SideNav.Group title="Buttons">
    <SideNav.Link current={pathname === '/button'} href="/button">
      Button
    </SideNav.Link>
    <SideNav.Link
      href="/icon-button"
      renderAnchor={({ children, ...props }) => (
        <Link {...props}>{children}</Link>
      )}
    >
      IconButton
    </SideNav.Link>
  </SideNav.Group>
</SideNav.Root>;
```

Props (SideNav.Root):

- `label`: `string` (required)
- `children`: `ReactNode`
- Other props are forwarded to `HTMLAttributes<HTMLElement>`, except `className` / `style` / `aria-label`.

A group can hold a level that opens and closes, `SideNav.Sub`, to make the
navigation a tree. It is a `<details>`, so it opens and closes without
JavaScript; open the one holding the current page with `defaultOpen`. Its
chevron turns as it opens, and under `prefers-reduced-motion: reduce` points
the new way without turning.

```tsx
<SideNav.Group title="Components">
  <SideNav.Link href="/components">Overview</SideNav.Link>
  <SideNav.Sub defaultOpen title="Buttons">
    <SideNav.Link current href="/button">
      Button
    </SideNav.Link>
  </SideNav.Sub>
  <SideNav.Sub title="Navigation">
    <SideNav.Link href="/tabs">Tabs</SideNav.Link>
  </SideNav.Sub>
</SideNav.Group>
```

Props (SideNav.Group):

- `title`: `string` (required)
- `children`: `ReactNode`

Props (SideNav.Sub):

- `title`: `string` (required)
- `children`: `ReactNode`
- `defaultOpen`: `boolean` (default: `false`)

Props (SideNav.Link):

- `children`: `ReactNode` (required)
- `href`: `T` (required)
- `current`: `boolean` (default: `false`)
- `renderAnchor`: `(props: RenderSideNavAnchorProps<T>) => ReactNode` (default: `defaultRenderAnchor`)
- Other props are forwarded to `AnchorHTMLAttributes<HTMLAnchorElement>`, except `className` / `style` / `aria-current`.

### TableOfContents

The contents of the page, with the heading being read marked
(`aria-current="location"`). Pass the headings as a tree of `{ id, label,
children? }`; each item links to `#id`.

```tsx
import { TableOfContents } from '@k8ordo/ui';

<TableOfContents
  items={[
    { id: 'install', label: 'Install' },
    {
      id: 'usage',
      label: 'Usage',
      children: [{ id: 'usage-basic', label: 'Basics' }],
    },
  ]}
/>;
```

- The heading being read is the last one whose start has passed the heading's
  own `scroll-margin-block-start`: set the margin your sticky header needs on
  the headings, and a heading reached from the contents becomes the current
  one. At the end of the document, the last heading is current even if its
  section is too short to reach that line.
- It follows the document's scroll: the headings are expected to scroll with
  the page, and `items` to be in document order. It measures on scroll, on
  resize, and when the page's size changes. In a vertical document it reads
  from right to left (`vertical-rl`) or left to right (`vertical-lr`).
- `label` replaces the title (`tableOfContents` in the message dictionary),
  which also names the `nav`.

Props:

- `items`: `readonly TableOfContentsItem[]` (required)
- `label`: `string`
- Other props are forwarded to `HTMLAttributes<HTMLElement>`, except `className` / `style` / `children` / `aria-labelledby`.

### Tabs

Tab switching, as a compound component. The tab that starts selected is
`defaultSelectedId`, required when the selection is not controlled; a
controlled one takes `selectedId` and `changeAction`. Each `Tabs.Tab` and its
`Tabs.Panel` share an `id`, so map both from one list when the tabs come from
data.

Selecting a tab runs in a transition tagged with `addTransitionType`: `tabs`,
and `tabs-forward` or `tabs-backward` by whether the new tab comes after or
before the old one in document order. The panels move only in such a
transition — the new one slides in a little from the side its tab lies on, in
the writing mode and direction of the tabs — and never in a page change
(`navigation-*`) or a transition of your own; under `prefers-reduced-motion`
they do not move.

```tsx
import { Tabs } from '@k8ordo/ui';

<Tabs.Root defaultSelectedId="tab1">
  <Tabs.List label="Tabs">
    <Tabs.Tab id="tab1">Tab 1</Tabs.Tab>
    <Tabs.Tab id="tab2">Tab 2</Tabs.Tab>
  </Tabs.List>
  <Tabs.Panel id="tab1">Panel 1</Tabs.Panel>
  <Tabs.Panel id="tab2">Panel 2</Tabs.Panel>
</Tabs.Root>;
```

The tab is marked selected at once, and the panels follow a deferred copy of
the selection (`useDeferredValue`), so a panel that suspends keeps the
current one on screen until it is ready. The motion and that hold however the
selection is set, by `useState` or by a store such as `@k8ordo/state` whose
updates are synchronous.

The keys follow the WAI-ARIA tabs pattern, and focusing a tab selects it.
`ArrowLeft` / `ArrowRight` move to the previous / next tab in the order the
tabs appear, wrapping at the ends, and swap under `dir="rtl"`; in vertical
writing mode the list is vertical and `ArrowUp` / `ArrowDown` do the same.
`Home` / `End` go to the first / last tab.

Props (Tabs.Root):

- `changeAction`: `(id: string) => void | Promise<void>`
- `children`: `ReactNode`
- `defaultSelectedId`: `string`
- `selectedId`: `string`

Props (Tabs.List):

- `label`: `string` (required)
- `children`: `ReactNode`

Props (Tabs.Panel):

- `id`: `string` (required)
- `children`: `ReactNode`

Props (Tabs.Tab):

- `id`: `string` (required)
- `children`: `ReactNode`

### Anchor

A text link. It opens in the same tab, whatever its URL, unless it is written
with `openInNewTab`. With `openInNewTab` it opens in a new tab with
`rel="noopener noreferrer"`, shows the new-tab icon, and says so to assistive
technology with visually hidden wording (`opensInNewTab`: "opens in a new
tab" in `en`, 「新しいタブで開きます」 in `ja`). The link stays inline, so a
long one wraps with the text around it.

```tsx
import { Anchor } from '@k8ordo/ui';

<Anchor href="/about">Same tab</Anchor>
<Anchor href="https://example.com">Another site, same tab</Anchor>
<Anchor href="https://example.com" openInNewTab>Another site, new tab</Anchor>
```

`renderAnchor` also receives `kind`, which tells whether a framework's
`<Link>` can take the link. It is `'internal'` for a link that opens in the
same tab and whose URL has no host: a path, a `?…`-only URL, or another
scheme such as `mailto:`. It is `'external'` for a URL with a host — an
absolute `http:` / `https:` URL, or one that starts with `//` (or `/\`, which
browsers read the same) — and for any link with `openInNewTab`.

```tsx
<Anchor
  href={href}
  renderAnchor={({ kind, children, ...props }) =>
    kind === 'internal' ? (
      <Link {...props}>{children}</Link>
    ) : (
      <a {...props}>{children}</a>
    )
  }
>
  {label}
</Anchor>
```

Props:

- `children`: `ReactNode` (required)
- `href`: `T` (required)
- `openInNewTab`: `boolean` (default: `false`)
- `renderAnchor`: `(props: RenderAnchorProps<T>) => ReactNode` (default: `defaultRenderAnchor`)
- Other props are forwarded to `AnchorHTMLAttributes<HTMLAnchorElement>`, except `target` / `rel` / `className` / `style`.

`renderAnchor` replaces the `<a>`; its bag is described under
[Render props](#render-props).

## Forms

Form components are used together with `FormControl`'s `renderInput` pattern. Every form component except `FileField` supports both controlled and uncontrolled use, one at a time: passing `value` together with `defaultValue` (or `checked` with `defaultChecked`) is a type error; `FileField.Root` takes only `defaultValue` and keeps the selected files itself.

`ref` reaches the real element (`input` / `textarea` / `select` / `fieldset`). `FileField` uses a ref internally but composes it with yours, so the `ref` you pass still reaches the element. `Radio` (a group that renders several inputs) puts its `ref` on the radiogroup `<div>`, and `FormControl` (a wrapper) on its wrapper `<div>`.

An uncontrolled field keeps its value in the DOM, so a form reset — `form.reset()`, a reset button, or React resetting the form after an action — puts it back to its `defaultValue`, and a `defaultValue` that changes after mount (the values a failed submission echoes back) is where the next reset goes. A value a component changes in code (a stepper, a chosen option, a removed file) is announced with an `input` event, so a form library listening on the `<form>` hears it like typing.

**A controlled field does not hear what was typed before hydration.** A
field in server-rendered HTML takes input before React attaches, and Firefox
puts a field's value back when the page reloads, before React attaches too.
React keeps that value in the element and calls no `onChange` for it,
so the state behind `value` stays at what the server rendered until the
next keystroke: a search box shows `rea` while the list below it is still
unfiltered. An uncontrolled field has no such gap, since its value is read
from the element, and what a component draws from that value besides — a
`Slider`'s or `RangeSlider`'s filled track and `aria-valuenow`, whether
`PromptInput.Submit` can send — follows the element once it hydrates, still
without an `onChange`. For a controlled one, compare the element with the
state when it attaches, through `ref`:

```tsx
const typedBeforeHydration =
  (value: string, onTyped: (typed: string) => void) =>
  (input: HTMLInputElement | null) => {
    if (input !== null && input.value !== value) onTyped(input.value);
  };

<TextField
  onChange={(event) => setQuery(event.target.value)}
  ref={typedBeforeHydration(query, setQuery)}
  value={query}
/>;
```

This is React's behavior, the same for a plain `<input>`, and for a
checkbox's `checked` as for a text field's `value`. The components carry
no workaround of their own: React has a fix behind an experimental flag
(a change event replayed at hydration), and a second one here would call
`onChange` twice once it ships.

Every field takes the attributes `@k8ordo/form`'s `prepareForm` derives as they are — spread the field's `props` after `FormControl`'s. Its guide's "Working with @k8ordo/ui" section has one example per component.

### Form

A wrapper for `<form>`. `action` accepts a Server Action (`(formData) => …`) or a URL string.

```tsx
import { Button, Form, FormControl, TextField } from '@k8ordo/ui';

<Form action={submitAction}>
  <FormControl
    label="Email"
    required
    renderInput={(props) => <TextField {...props} name="email" />}
  />
  <Button type="submit">Submit</Button>
</Form>;
```

Props:

- `children`: `ReactNode` (required)
- `action`: `((formData: FormData) => void | Promise<void>)` | `string`
- `ref`: `Ref<HTMLFormElement>`
- Other props are forwarded to `FormHTMLAttributes<HTMLFormElement>`, except `className` / `style`.

### FormControl

A wrapper for a form field. It unifies the label, help text, and error display.

```tsx
import { FormControl, TextField } from '@k8ordo/ui';

<FormControl
  label="Email address"
  errorText="This field is required"
  helpText="Enter your work email address"
  required
  renderInput={(props) => (
    <TextField {...props} placeholder="example@mail.com" />
  )}
/>;
```

Props:

- `label`: `string` (required)
- `renderInput`: `(props: { id: string; 'aria-describedby': string | undefined; 'aria-labelledby': string; disabled: boolean; invalid: boolean; required: boolean; }) => ReactElement` (required)
- `disabled`: `boolean` (default: `false`)
- `errorText`: `string`
- `helpText`: `string`
- `labelAs`: `'label'` | `'group'` (default: `'label'`)
- `ref`: `Ref<HTMLDivElement>`
- `required`: `boolean` (default: `false`)
- Other props are forwarded to `HTMLAttributes<HTMLDivElement>`, except `className` / `style` / `children`.

`renderInput` receives `{ id, 'aria-describedby', 'aria-labelledby', disabled, invalid, required }`.

The wrapper is a `<div>`, and `labelAs` picks the element that draws the label. `'label'` (the default) gives a `<label htmlFor>` pointing at the field. `'group'` gives a `<span id>` with the same look, the required mark included, for a component that is a group itself — `Radio`, `RadioCard`, `CheckboxGroup`, `CheckboxCard`, and `RangeSlider` — and names it through `aria-labelledby`. A `<label>` cannot label a group, and a `<fieldset>` around one would nest a second group with the same name, so `'group'` renders neither. `FileField` takes `'group'` too: what a person reaches is its trigger, a button named through `aria-labelledby`, and a button cannot be required. `ColorPicker`, `DatePicker`, and `Combobox` put the `id` on a text input, so they keep `'label'`.

```tsx
<FormControl
  label="Plan"
  labelAs="group"
  required
  renderInput={(props) => <RadioCard {...props} options={plans} />}
/>
```

`required` draws the built-in `required` wording after the label and passes `required: true` to `renderInput`. The mark is `aria-hidden` with either `labelAs`, so the name is the label alone and the field says it is required once, itself: an input through its own `required`, as does every radio of `Radio` and `RadioCard`. `CheckboxGroup`, `CheckboxCard`, `RangeSlider`, and `FileField` have no element that takes `required` (neither a `role="group"` nor `FileField`'s trigger button takes `aria-required` either), so given `required` and `aria-labelledby` they add the same wording, hidden, right after the label in the name they read.

A non-empty `errorText` is what makes the field invalid: it is drawn under the field in place of `helpText`, describes the field instead, and `renderInput` receives `invalid: true`. There is no `invalid` prop to keep in step with it. To mark a field invalid without a message, pass `invalid` to the field itself inside `renderInput`.

### TextField

```tsx
import { TextField } from '@k8ordo/ui';

// Uncontrolled
<TextField id="email" defaultValue="" placeholder="example@mail.com"
  invalid={false} disabled={false} required={false} />

// Controlled
<TextField id="email" value={value} onChange={onChange}
  invalid={false} disabled={false} required={false} />

// type can be passed too (default: "text")
<TextField id="tel" type="tel" inputMode="numeric" />

// date and time inputs render as the browser's own pickers
<TextField id="birthday" type="date" />
```

`type` also accepts any string, so the `type` `@k8ordo/form` derives
(`email`, `url`, `date`, `time`, `datetime-local`, …) spreads as it is.

A date or time input (`date`, `time`, `datetime-local`, `month`, `week`) is the
browser's own `<input>`: the value is the native string (`YYYY-MM-DD` for a
date, `''` when empty), and the browser checks `min` / `max` / `required`
itself. Its digits are tabular, so they do not shift sideways as the value
changes. A `field.date()` field — the `YYYY-MM-DD` string an
`<input type="date">` submits — spreads with nothing taken out:

```tsx
import { FormControl, TextField } from '@k8ordo/ui';

const { eventDate } = form.fields; // eventDate: field.date()

<FormControl
  errorText={eventDate.error}
  label="Date"
  required={eventDate.required}
  renderInput={(props) => <TextField {...props} {...eventDate.props} />}
/>;
```

Props:

- `children`: `ReactNode`
- `invalid`: `boolean` (default: `false`)
- `ref`: `Ref<HTMLInputElement>`
- `type`: `'date'` | `'datetime-local'` | `'email'` | `'month'` | `'search'` | `'tel'` | `'text'` | `'time'` | `'url'` | `'week'` | `(string & Record<never, never>)` (default: `'text'`)
- Other props are forwarded to `InputHTMLAttributes<HTMLInputElement>`, except `className` / `style`.

### Textarea

```tsx
import { Textarea } from '@k8ordo/ui';

<Textarea
  id="description"
  value={value}
  onChange={onChange}
  invalid={false}
  disabled={false}
  required={false}
/>;
```

Props:

- `autoResize`: `boolean` (default: `false`)
- `children`: `ReactNode`
- `fullHeight`: `boolean` (default: `false`)
- `invalid`: `boolean` (default: `false`)
- `ref`: `Ref<HTMLTextAreaElement>`
- Other props are forwarded to `TextareaHTMLAttributes<HTMLTextAreaElement>`, except `className` / `style`.

A `<textarea>` has no `type`, and the browser does not check a `pattern` on
one.

### NumberField

```tsx
import { NumberField } from '@k8ordo/ui';

// Uncontrolled: starts empty unless defaultValue is given
<NumberField
  id="quantity"
  name="quantity"
  min={0}
  max={100}
  invalid={false}
  disabled={false}
  required={false}
/>;

// Controlled: null is an empty field
const [value, setValue] = useState<number | null>(null);
<NumberField
  id="quantity"
  min={0}
  max={100}
  value={value}
  onChange={setValue}
  invalid={false}
  disabled={false}
  required={false}
/>;
```

An empty field is `null`, never `0`. While empty the input submits `''` and
has no `aria-valuenow`, and leaving it keeps it empty; clearing the field
reports `null` to `onChange`. The first ArrowUp / ArrowDown or stepper press on
an empty field fills in `0`, or the nearer of `min` / `max` when `0` is out of
range. `required` reaches the input itself, so an empty required field fails
native validation.

The input is `type="text"` (so it can format to `precision` and step with the
arrow keys), which the browser does not range-check — so the field keeps the
value in range itself: leaving the field, or pressing Enter in it (not while an
IME is composing), clamps a value below `min` or above `max` into range, the
same commit either way. A form submitted with Enter therefore sends the clamped
value. The field sets no validity message of its own, so whatever reports an
out-of-range value — `@k8ordo/form`'s `parseForm`, when JavaScript has not
run — keeps its own wording.

The on-screen keyboard follows `min`: with `min` at `0` or above the input
takes `inputmode="decimal"`, a numeric keypad, and otherwise
`inputmode="text"`, since the numeric keypad of iOS has no minus key. Pass
`inputMode` to choose another.

Typed text is read in the locale the built-in wording follows: a group
separator is skipped and the locale's decimal separator is the decimal point,
so `1,500` is 1500 in `ja` and `en`, and `1,5` is 1.5 in `fr`. The field writes
the value back with a `.`, the way it submits it, so where the decimal
separator is a comma, a `.` in text with no comma is still the decimal point.
Full-width digits, signs and decimal points typed with an IME on are read as
their ASCII forms, and so are the `ー` and `。` a Japanese IME types for `-`
and `.`, and the minus sign U+2212.

`min` and `max` are numbers. An uncontrolled `defaultValue` also takes a
string, and `step` takes `'any'`: `@k8ordo/form` derives numeric `min` /
`max`, the `step` the field declares (else `1` for `field.integer()` and
`'any'` for `field.number()`), and echoes the
submitted text as a string `defaultValue`. `precision` defaults to the number
of decimals in `step`; with `step="any"` the value is not rounded.

ArrowUp / ArrowDown step the value and leave the caret where it is. While an
IME is composing they are left to the IME, which picks a candidate with them,
and Enter commits the composition rather than the value.

The stepper buttons never take focus. Pressed with a mouse, they leave it in
the input, or move it there, so typing and the arrow keys carry on; pressed by
touch, they leave it where it was, so the on-screen keyboard does not open.
Each takes a pointer over at least 24 × 24 CSS px, reaching to the field's
outer edge, while it is drawn smaller.

A value the field writes itself — an arrow key, a stepper press, formatting on
blur or Enter — is announced with one `input` event, and `onChange` is still
called once.

A form reset — `form.reset()`, a reset button, or React resetting the form after
an action — puts an uncontrolled field back to `defaultValue` (or to empty) and
reports that value to `onChange`. A controlled field keeps its `value`; reset
your own state from the form's `onReset`.

Props:

- `defaultValue`: `number` | `string`
- `invalid`: `boolean` (default: `false`)
- `max`: `number` (default: `Number.MAX_SAFE_INTEGER`)
- `min`: `number` (default: `Number.MIN_SAFE_INTEGER`)
- `onChange`: `(value: number | null) => void`
- `precision`: `number`
- `ref`: `Ref<HTMLInputElement>`
- `step`: `number` | `'any'` (default: `1`)
- `value`: `number` | `null`
- Other props are forwarded to `InputHTMLAttributes<HTMLInputElement>`, except `type` / `role` / `className` / `style` / `children`.

### DatePicker

A date `TextField` with a button that opens `Calendar` in a popover. The field
is the same native `<input type="date">`, so typing a date, `name`, `required`,
and `min` / `max` all work as they do on a `TextField` with `type="date"`, and
spreading a derived
`@k8ordo/form` field works the same way. `changeAction` takes the value
(`YYYY-MM-DD`, `''` when cleared), called for a date typed or picked. While it
is pending the field is read-only, so a slow save also holds up typing.

Picking a date writes it into the input and dispatches an `input` event, so a
form sees it exactly as if it had been typed (dirty state, rules, and clearing
an error). The popover closes and focus returns to the calendar button.

Firefox draws its own calendar button inside every `<input type="date">` and
offers no way to hide it, so there the field shows two calendar buttons: the
browser's and this component's. Chromium and Safari show only this one.

```tsx
import { DatePicker } from '@k8ordo/ui';

<DatePicker
  aria-label="Check-in"
  min="2026-01-01"
  changeAction={setCheckIn}
  name="checkIn"
  value={checkIn}
/>;
```

Props:

- `changeAction`: `(value: string) => void | Promise<void>`
- `defaultValue`: `string`
- `invalid`: `boolean` (default: `false`)
- `ref`: `Ref<HTMLInputElement>`
- `value`: `string`
- Other props are forwarded to `InputHTMLAttributes<HTMLInputElement>`, except `className` / `style` / `type` / `onChange` / `children`.

### Calendar

A month grid for picking one day (the WAI-ARIA date picker grid). The value is
a `YYYY-MM-DD` string, and `''` is no day picked. Arrow keys move by day and
week, `Home` / `End` to the ends of the week, `PageUp` / `PageDown` by month
(with `Shift`, by year), and `Enter` / `Space` select. Days outside `min` / `max` stay focusable but cannot
be selected, and so do the month buttons that would leave them
(`aria-disabled`).

Month and weekday names, and the first day of the week, follow the same locale
as the built-in wording (i18n, below). Today is marked with
`aria-current="date"` in the visitor's time zone, which only the browser knows,
so the calendar renders in the browser alone: the server writes an empty box of
the same size. It submits nothing; inside a form, use `DatePicker` or a
`TextField` with `type="date"`.

```tsx
import { Calendar } from '@k8ordo/ui';

<Calendar changeAction={setDay} defaultValue="2026-09-25" max="2026-12-31" />;
```

Props:

- `changeAction`: `(value: string) => void | Promise<void>`
- `defaultValue`: `string`
- `max`: `string`
- `min`: `string`
- `value`: `string`

### PasswordInput

A password input, with a show/hide toggle.

```tsx
import { PasswordInput } from '@k8ordo/ui';

<PasswordInput
  id="password"
  value={value}
  onChange={onChange}
  invalid={false}
  disabled={false}
  required={false}
  showLabel="Show"
  hideLabel="Hide"
/>;
```

Props:

- `children`: `ReactNode`
- `hideLabel`: `string`
- `invalid`: `boolean` (default: `false`)
- `ref`: `Ref<HTMLInputElement>`
- `showLabel`: `string`
- Other props are forwarded to `InputHTMLAttributes<HTMLInputElement>`, except `type` / `className` / `style`.

A spread `type="password"` (what `@k8ordo/form` derives for a password) does not
override the show/hide toggle.

### Select

```tsx
import { Select } from '@k8ordo/ui';

<Select
  id="category"
  options={[
    { value: '1', label: 'Option 1' },
    { value: '2', label: 'Option 2' },
  ]}
  value={value}
  changeAction={setValue}
  invalid={false}
  disabled={false}
  required={false}
/>;
```

`changeAction` receives the chosen option's `value`. A `Select` picks one
option; for several, use `Combobox` with `multiple`.

Props:

- `options`: `readonly Option[]` (required)
- `changeAction`: `(value: string) => void | Promise<void>`
- `children`: `ReactNode`
- `defaultValue`: `string`
- `invalid`: `boolean` (default: `false`)
- `placeholder`: `string`
- `ref`: `Ref<HTMLSelectElement>`
- `value`: `string`
- Other props are forwarded to `SelectHTMLAttributes<HTMLSelectElement>`, except `className` / `style` / `onChange` / `multiple`.

React applies a `<select>`'s `defaultValue` only when it mounts; `Select` also
applies a later one, so the next reset — React's after a form action included —
goes back to it.

`placeholder` puts an option whose `value` is `''` first, labelled with it. A
`<select>` without such an option always has a choice selected, so `required`
means something only with one: leaving the placeholder selected fails
validation. It stays selectable, so an optional field can be set back to no
choice; `@k8ordo/form`'s `parseForm` reads `''` as no choice either way.

```tsx
<Select name="plan" options={plans} placeholder="Choose a plan" required />
```

### ColorPicker

A color field whose value is `#rrggbb`. The value lives in a text input that
carries `name`, so it submits and resets like any other field; hue, saturation,
and lightness sliders and optional `swatches` (toggle buttons named by their
`label`) write into it and announce the change with an `input` event, as if it
had been typed. The color chip beside the text input is a native
`<input type="color">`, named by the built-in `colorPickerOpen` wording: pressing
it opens the browser's own color picker, which writes into the text input the
same way, while it is dragged too. It carries no `name`, so only the text input
submits; with no color yet it opens on the sliders' gray. A reload restores
none of them, so a reloaded page shows the color the server rendered in the
text input, the chip, and the sliders alike. The chip, sliders,
and swatches are all disabled while the field is `disabled`, `readOnly`, or its
form is pending. Typing reports a color only once it has six digits; on blur and
on Enter the text is tidied to lowercase `#rrggbb`, and a three-digit `#f80` is
expanded. Emptying the field reports `''`. Spread `@k8ordo/form`'s `input` onto
it as is: the `pattern` a `field.string({ pattern })` declares arrives as
`pattern` and replaces the built-in `#[0-9a-fA-F]{6}`. The panel stays
horizontal inside vertical writing mode.

```tsx
import { ColorPicker, FormControl } from '@k8ordo/ui';

<FormControl
  label="Accent color"
  renderInput={(props) => (
    <ColorPicker
      {...props}
      defaultValue="#0d9488"
      name="accent"
      swatches={[
        { value: '#0d9488', label: 'Teal' },
        { value: '#f97316', label: 'Orange' },
      ]}
    />
  )}
/>;
```

Props:

- `defaultValue`: `string`
- `invalid`: `boolean` (default: `false`)
- `onChange`: `(value: string) => void`
- `ref`: `Ref<HTMLInputElement>`
- `swatches`: `readonly ColorPickerSwatch[]`
- `value`: `string`
- Other props are forwarded to `InputHTMLAttributes<HTMLInputElement>`, except `type` / `className` / `style` / `children`.

### Combobox

A text field with a list of options, for picking one, or any number with
`multiple` (the WAI-ARIA combobox with list autocomplete and manual
selection). For one, `value` and `changeAction`'s argument are the chosen
option's `value`, `''` when nothing is chosen; with `multiple` they are
`string[]`, in the order the options were chosen.

Typing opens the list; nothing is chosen until an option is picked with a click
or `Enter`, so leaving half-typed text puts the chosen option's label back, and
leaving the field empty clears the choice. `ArrowDown` / `ArrowUp` open the list
and move through it (`Alt+ArrowDown` opens it without entering it), `Escape`
closes it and, pressed again, drops what was typed. Keys pressed while an IME is
composing belong to the IME.

Without `search`, typing filters `options` by label, case-insensitively in the
language of `@k8ordo/i18n`'s current locale. With `search`, typing
calls it for the options instead — each call gets a `signal` that aborts when
the text changes again, so pass it to `fetch` — and `options` becomes the list
shown before anything is typed and where the current value's label is looked
up. While a search runs, the list is marked busy; a failed one says so with
`comboboxFailed`, an empty result with `comboboxEmpty`.

With `multiple`, the chosen options are shown as tags before the text, each
with a button that removes it (`comboboxRemoveTag`), and one more button
removes them all (`comboboxClear`); pressing either moves focus back to the
text input, since the button itself goes away. Picking an option adds it, or removes it when it is chosen already,
and then clears the text and closes the list. `Backspace` in an empty field
removes the last tag. The list is `aria-multiselectable`, and every chosen
option in it is `aria-selected`. An option found by `search` keeps its label
on its tag after the next search has dropped it from the list.

With a `name`, the choice is submitted through a visually hidden `<select>`
— a `<select multiple>` with `multiple`, one entry per chosen value, where
`required` means at least one. It is always present, nothing chosen included,
so `required`, a form library's rules, reset, and moving focus to the text
input after a failure all work on it.

```tsx
import { Combobox } from '@k8ordo/ui';

<Combobox aria-label="Prefecture" name="prefecture" options={prefectures} />;

// Options from a server
<Combobox
  aria-label="City"
  name="city"
  search={async (query, { signal }) => {
    const response = await fetch(`/api/cities?q=${encodeURIComponent(query)}`, {
      signal,
    });
    return response.json();
  }}
/>;

// Several, shown as tags
<Combobox aria-label="Tags" multiple name="tags" options={tags} />;
```

Props:

- `changeAction`: `(value: string) => void | Promise<void>` | `(value: string[]) => void | Promise<void>`
- `defaultValue`: `string` | `readonly string[]`
- `invalid`: `boolean` (default: `false`)
- `multiple`: `boolean`
- `options`: `readonly Option[]`
- `ref`: `Ref<HTMLInputElement>`
- `search`: `ComboboxSearch`
- `value`: `string` | `readonly string[]`
- Other props are forwarded to `InputHTMLAttributes<HTMLInputElement>`, except `type` / `role` / `className` / `style` / `onChange` / `children` / `autoComplete` / `aria-autocomplete` / `aria-controls` / `aria-expanded` / `aria-activedescendant`.

### Checkbox

The label is passed as the `label` prop, not as children. `changeAction` receives the new `checked`.

`value` is the input's native `value`: the string a checked box submits under its `name`. Without it the box submits the browser's default, `on`. It never sets the checked state — that is `checked` / `defaultChecked`. `@k8ordo/form` gives every `field.boolean()` an `input` with `value: 'true'`, the spelling a URL holds too, so spreading that `input` is enough.

```tsx
import { Checkbox } from '@k8ordo/ui';

// Controlled
<Checkbox changeAction={setChecked} checked={checked} label="I agree" />

// Uncontrolled
<Checkbox defaultChecked label="I agree" />

// Submits inStock=true when checked, instead of inStock=on
<Checkbox label="In stock only" name="inStock" value="true" />
```

`Checkbox` carries its own label, so it is not wrapped in `FormControl`. It
draws a field's message itself instead: `errorText` (or, when there is none,
`helpText`) is drawn under the box the way `FormControl` draws it, and the
input is described by it, after any `aria-describedby` you pass. A non-empty
`errorText` also sets `aria-invalid` and the invalid look, as `invalid` does;
`invalid` alone marks the box without a message. With `@k8ordo/form`, pass
`errorText={field.error}`.

```tsx
<Checkbox
  {...agree.props}
  errorText={agree.error}
  label="I agree to the terms"
/>
```

`required` draws the built-in `required` wording after the label, the mark
`FormControl` draws for its fields. It is `aria-hidden`: the input's own
`required` already tells a screen reader, so the name stays the label alone.
`@k8ordo/form` sets `required` on a box that must be checked
(`field.boolean({ required: true })`), so spreading that `input` draws the
mark.

`indeterminate` shows the mixed state — some of a set selected — and sets the
input's `indeterminate` property, so it is announced as partly checked.
`labelHidden` keeps `label` as the accessible name but does not draw it, for a
place with no room for text such as a table cell; the required mark is not
drawn either. The 20px box then takes a pointer over 24 × 24 CSS px around it,
so leave that much room between it and the next control.

Props:

- `label`: `string` (required)
- `changeAction`: `(checked: boolean) => void | Promise<void>`
- `checked`: `boolean`
- `defaultChecked`: `boolean`
- `errorText`: `string`
- `helpText`: `string`
- `indeterminate`: `boolean`
- `invalid`: `boolean`
- `labelHidden`: `boolean`
- `ref`: `Ref<HTMLInputElement>`
- `value`: `string`
- Other props are forwarded to `InputHTMLAttributes<HTMLInputElement>`, except `type` / `className` / `style` / `onChange` / `children`.

### CheckboxGroup

A group of checkboxes, one per entry in `options`: the multiple-choice counterpart of `Radio`, with the same `options` shape.

The group's selection lives in `value` / `changeAction`, or in `defaultValue` when uncontrolled: the values of the checked options. That is a different thing from a lone `Checkbox` holding a boolean in `checked` — do not conflate them. `value` and `defaultValue` take a readonly array, and `changeAction` receives a new `string[]` of the checked values in option order, so a `useState<string[]>` setter can be passed as it is.

It renders a `fieldset[role="group"]`, so `aria-labelledby` is required: `<FormControl labelAs="group">` draws the element it points at. `required` is written to no element: a `<fieldset>` takes no `required`, on a checkbox it would mean that box must be checked, and `role="group"` does not allow `aria-required`, so do not put it on the group either. The group says it in its name instead: `required` adds the built-in `required` wording, hidden, after the element `aria-labelledby` points at ("Frameworks Required"), while `FormControl`'s visible mark stays out of the name. `FormControl`'s props spread onto the group as they are, so `<FormControl labelAs="group" required>` is all it takes. Check the count with a rule of your own, or with `@k8ordo/form`'s, which the `min` / `max` of a `field.list(field.enum([...]), { min, max })` derive.

`invalid` — which `FormControl`'s props carry while its `errorText` is not empty — goes to every box as `aria-invalid` and the invalid look, since `role="group"` does not take `aria-invalid` either.

`name` goes on every box. It is optional and nothing fills it in: without a `name` the boxes submit nothing, which is what a group that only drives the page (`DataTable`'s column menu) wants even inside a form.

Uncontrolled, the selection lives in the checkboxes themselves, so a form reset
puts the boxes back to `defaultValue` without leaving a stale selection behind.

```tsx
import { CheckboxGroup } from '@k8ordo/ui';

<p id="interests-label">Areas of interest</p>
<CheckboxGroup
  aria-labelledby="interests-label"
  changeAction={setValues}
  name="interests"
  options={[
    { value: 'music', label: 'Music' },
    { value: 'movie', label: 'Film' },
  ]}
  value={values}
/>;
```

Props:

- `aria-labelledby`: `string` (required)
- `options`: `readonly Option[]` (required)
- `changeAction`: `(value: string[]) => void | Promise<void>`
- `defaultValue`: `readonly string[]`
- `disabled`: `boolean` (default: `false`)
- `invalid`: `boolean` (default: `false`)
- `name`: `string`
- `ref`: `Ref<HTMLFieldSetElement>`
- `required`: `boolean` (default: `false`)
- `value`: `readonly string[]`
- Other props are forwarded to `FieldsetHTMLAttributes<HTMLFieldSetElement>`, except `className` / `style` / `children` / `onChange` / `role`.

### CheckboxCard

A card-styled checkbox. Uncontrolled, the selection and its look follow the
checkboxes themselves (`:checked`), so a form reset restores both; `changeAction`
receives the checked values in document order. Like `CheckboxGroup`, it writes
`required` to no element and says it in the group's name instead, with the
built-in `required` wording after the label; wrap it in
`<FormControl labelAs="group" required>`. `invalid` sets `aria-invalid` on
every box as well as the look —
`role="group"` does not take `aria-invalid` — and while the form's action is
pending the boxes take `aria-disabled` and ignore presses, as `Checkbox` does.

```tsx
import { CheckboxCard } from '@k8ordo/ui';

<CheckboxCard
  aria-labelledby="plan-checkbox"
  name="plan"
  disabled={false}
  options={[
    { value: 'basic', label: 'Basic', description: '$9 / month' },
    {
      value: 'pro',
      label: 'Pro',
      description: '$19 / month',
      visual: <Icon />,
    },
  ]}
  value={selected}
  changeAction={setSelected}
/>;
```

Props:

- `aria-labelledby`: `string` (required)
- `options`: `readonly CheckboxCardOption[]` (required)
- `changeAction`: `(value: string[]) => void | Promise<void>`
- `defaultValue`: `readonly string[]`
- `invalid`: `boolean` (default: `false`)
- `ref`: `Ref<HTMLFieldSetElement>`
- `required`: `boolean` (default: `false`)
- `value`: `readonly string[]`
- Other props are forwarded to `FieldsetHTMLAttributes<HTMLFieldSetElement>`, except `className` / `style` / `children` / `onChange` / `role`.

### Radio

A `div[role="radiogroup"]` of real `input[type="radio"]` elements, named
through the required `aria-labelledby`. `name` is optional. Without one, the
radios share a name made with `useId`: the browser groups radios by name for
single selection and arrow-key roving, so a radio group always has one, and two
groups never take each other's selection. `RadioCard` does the same. The
checkbox groups (`CheckboxGroup`, `CheckboxCard`) fill in no name, since a box
needs none to work and one without a name submits nothing. Pass `name` to
submit the choice.

```tsx
import { Radio } from '@k8ordo/ui';

<Radio
  aria-labelledby="example-radio"
  changeAction={setValue}
  name="example"
  options={[
    { value: 'a', label: 'Choice A' },
    { value: 'b', label: 'Choice B' },
  ]}
  value={value}
/>;
```

Props:

- `aria-labelledby`: `string` (required)
- `options`: `readonly Option[]` (required)
- `changeAction`: `(value: string) => void | Promise<void>`
- `defaultValue`: `string`
- `disabled`: `boolean` (default: `false`)
- `invalid`: `boolean` (default: `false`)
- `name`: `string`
- `ref`: `Ref<HTMLDivElement>`
- `required`: `boolean` (default: `false`)
- `value`: `string`
- Other props are forwarded to `HTMLAttributes<HTMLDivElement>`, except `role` / `className` / `style` / `children` / `onChange`.

### RadioCard

A card-styled radio button. Real `input[type="radio"]` elements sit inside a `fieldset[role="radiogroup"]`, so arrow-key roving and single selection are left to the browser. Reach them from tests with `getByRole('radio', { checked })`. `required` goes to every radio, and an uncontrolled selection's look follows `:checked`, so a form reset restores it. `invalid` sets `aria-invalid` on the group as well as the look, and while the form's action is pending the radios take `aria-disabled` and ignore presses and arrow keys, as `Radio` does.

```tsx
import { RadioCard } from '@k8ordo/ui';

<RadioCard
  aria-labelledby="plan-radio"
  name="plan"
  disabled={false}
  options={[
    { value: 'basic', label: 'Basic', description: '$9 / month' },
    {
      value: 'pro',
      label: 'Pro',
      description: '$19 / month',
      visual: <Icon />,
    },
  ]}
  value={value}
  changeAction={setValue}
/>;
```

Props:

- `aria-labelledby`: `string` (required)
- `options`: `readonly RadioCardOption[]` (required)
- `changeAction`: `(value: string) => void | Promise<void>`
- `defaultValue`: `string`
- `invalid`: `boolean` (default: `false`)
- `ref`: `Ref<HTMLFieldSetElement>`
- `required`: `boolean` (default: `false`)
- `value`: `string`
- Other props are forwarded to `FieldsetHTMLAttributes<HTMLFieldSetElement>`, except `className` / `style` / `children` / `onChange` / `role`.

### Slider

A range slider. Uncontrolled, the value lives in the input, so a form reset
puts it back to `defaultValue` and the filled track follows. `min` and `max`
are numbers; an uncontrolled `defaultValue` also takes a string, and `step`
takes `'any'`, as `@k8ordo/form` derives them.

```tsx
import { Slider } from '@k8ordo/ui';

<Slider
  min={0}
  max={100}
  step={1}
  value={value}
  onChange={onChange}
  invalid={false}
  disabled={false}
/>;
```

`required` is accepted, so `FormControl`'s props and `@k8ordo/form`'s `input`
spread onto the slider as they are, and is written to no element: HTML does
not allow it on a range, and a range always has a value, so there is nothing
to require.

Props:

- `defaultValue`: `number` | `string`
- `invalid`: `boolean` (default: `false`)
- `max`: `number` (default: `100`)
- `min`: `number` (default: `0`)
- `onChange`: `(value: number) => void`
- `ref`: `Ref<HTMLInputElement>`
- `step`: `number` | `'any'` (default: `1`)
- `value`: `number`
- Other props are forwarded to `InputHTMLAttributes<HTMLInputElement>`, except `type` / `className` / `style` / `children`.

### RangeSlider

A slider with two thumbs for picking a range (the WAI-ARIA multi-thumb slider).
Each thumb is a real `<input type="range">`, so the keyboard behaves as the
browser's own slider does, and neither thumb can pass the other: the lower
thumb's `aria-valuemax` is the upper value and the upper thumb's
`aria-valuemin` the lower one. `value` / `defaultValue` / `onChange` carry the
pair `[lower, upper]`.

`name` is a pair too: the two thumbs submit as two form fields. Uncontrolled,
the thumbs keep their values in the DOM, so a form's reset and its dirty check
(value against default value) work on them as on any input. The whole slider is
a `role="group"`: name it with `aria-label` or `aria-labelledby`
(`<FormControl labelAs="group">`'s `renderInput` props), and each thumb is read
as that name followed by the built-in `rangeSliderStart` / `rangeSliderEnd`
wording.

Only the thumbs take a pointer; a press on the track elsewhere does nothing.
Each thumb is drawn 16px across but takes a pointer up to 16px either side of
its centre along the track, and across the slider's whole 32px, so it can be
grabbed a little off its edge.

As on `Slider`, `required` is written to no thumb. With `aria-labelledby`, as
in `<FormControl labelAs="group" required>`, it adds the built-in `required`
wording after that label, so the group's name and each thumb's carry it.

```tsx
import { RangeSlider } from '@k8ordo/ui';

<RangeSlider
  aria-label="Price"
  defaultValue={[20, 80]}
  max={100}
  min={0}
  name={['priceMin', 'priceMax']}
/>;
```

Props:

- `defaultValue`: `readonly [number, number]`
- `disabled`: `boolean` (default: `false`)
- `invalid`: `boolean` (default: `false`)
- `max`: `number` (default: `100`)
- `min`: `number` (default: `0`)
- `name`: `readonly [string, string]`
- `onChange`: `(value: [number, number]) => void`
- `ref`: `Ref<HTMLDivElement>`
- `required`: `boolean` (default: `false`)
- `step`: `number` (default: `1`)
- `value`: `readonly [number, number]`
- Other props are forwarded to `HTMLAttributes<HTMLDivElement>`, except `className` / `style` / `children` / `role`.

### Switch

A toggle switch. It is a checkbox underneath (`role="switch"`), so `value` is, as on `Checkbox`, the string it submits under its `name` when on, and `checked` / `defaultChecked` hold the state. Like `Checkbox`, it carries its own label and draws `errorText` / `helpText` itself, describing the input with them; a non-empty `errorText` sets `aria-invalid`. `required` draws the same `aria-hidden` mark after the label as on `Checkbox`, and none when `label` is empty.

```tsx
import { Switch } from '@k8ordo/ui';

<Switch
  checked={checked}
  disabled={false}
  invalid={false}
  label="Enable notifications"
  changeAction={setChecked}
  required={false}
/>;
```

Props:

- `label`: `string` (required)
- `changeAction`: `(checked: boolean) => void | Promise<void>`
- `checked`: `boolean`
- `defaultChecked`: `boolean`
- `errorText`: `string`
- `helpText`: `string`
- `invalid`: `boolean` (default: `false`)
- `ref`: `Ref<HTMLInputElement>`
- `value`: `string`
- Other props are forwarded to `InputHTMLAttributes<HTMLInputElement>`, except `type` / `role` / `className` / `style` / `onChange` / `children`.

### FileField

File upload, as a composite pattern. The `<input type="file">` that submits
is visually hidden, `aria-hidden`, and out of the Tab order; what a person
reaches is the trigger. `FileField.Trigger`'s `renderItem` receives the wiring
for it — `id`, `aria-labelledby` (the field's label, then the trigger's own
text), `aria-describedby` (the root's), `ref`, `onClick`, and `disabled` —
and nothing else, so it spreads onto a `Button` as it is. When a form moves focus to the hidden input after a failed
submission, it goes on to the trigger, which `FormControl`'s error text
already describes.

Wrap it in `<FormControl labelAs="group">`. The only element that carries
`required` is the hidden input, and a button cannot take it, so the trigger
says the field is required through its name: with `required` and
`aria-labelledby`, `FileField.Root` adds the built-in `required` wording after
the label the trigger reads, giving "Photos Required Choose files".

```tsx
import { FileField, FormControl } from '@k8ordo/ui';

<FormControl
  label="Photos"
  labelAs="group"
  required
  renderInput={(props) => (
    <FileField.Root {...props} accept="image/*" multiple maxFiles={5}>
      <FileField.Trigger
        renderItem={(wiring) => <Button {...wiring}>Choose files</Button>}
      />
      <FileField.ItemList />
    </FileField.Root>
  )}
/>;
```

`FileField.Dropzone` is an area files can be dropped onto. Left empty, it holds
the built-in `fileFieldDrop` wording and a "choose files" button wired as a
trigger, so the field stays usable by keyboard; pass children to lay it out
yourself (put a `FileField.Trigger` inside). Dropped files are added exactly like picked ones:
they respect `multiple` and `maxFiles`, land in the input so they are
submitted, and are announced with an `input` event so a form sees the change.
A dropped folder is not added, nor is anything inside it (choose folders
through the picker with `webkitDirectory`). The browser applies `accept` only to the picker, so the
field applies it to dropped files itself, by the same rules: a file it does not
match is left out, and a drop with nothing it matches changes nothing — no
`onChange`, no `input` event.

The input holds exactly what `ItemList` lists, so what is listed is what is
submitted:

- With `multiple` or `webkitDirectory`, each pick or drop adds to the list, up
  to `maxFiles`, and the input is rewritten to the whole list — the browser
  alone would keep only the files just picked. A rewrite is announced with an
  `input` event.
- Removing a file from `ItemList` removes it from the input.
- The files in `defaultValue` are submitted as well as listed, and a form
  reset puts both back to them (to an empty list without one).
- `onChange` receives that whole list — not only the files just picked or
  dropped — after every pick, drop, and removal. Only a pick passes the
  `event`.

A file that is not added is named on screen, under the field's parts: the
built-in `fileRefusedFolder` wording lists the dropped folders,
`fileRefusedType` the dropped files `accept` does not match, and
`fileRefusedLimit` the files past `maxFiles` (past the one file a field
without `multiple` holds). The text sits in a `role="status"` region
that is rendered empty from the start, so a screen reader announces it when it
appears. The next pick or drop replaces it, and one that adds everything it
brought, or a form reset, empties it.

```tsx
<FileField.Root accept="image/*" multiple name="photos">
  <FileField.Dropzone />
  <FileField.ItemList clearable />
</FileField.Root>
```

Props (Root):

- `children`: `ReactNode`
- `defaultValue`: `File[]`
- `invalid`: `boolean` (default: `false`)
- `maxFiles`: `number`
- `onChange`: `(files: FileList | null, event?: ChangeEvent<HTMLInputElement>) => void`
- `ref`: `Ref<HTMLInputElement>`
- `webkitDirectory`: `boolean` (default: `false`)
- Other props are forwarded to `InputHTMLAttributes<HTMLInputElement>`, except `type` / `className` / `style` / `value`.

Props (FileField.Dropzone):

- `children`: `ReactNode`

Props (FileField.ItemList):

- `clearable`: `boolean`
- `showWebkitRelativePath`: `boolean`

Props (FileField.Trigger):

- `renderItem`: `(props: { id: string; 'aria-labelledby': string | undefined; 'aria-describedby': string | undefined; ref: (node: HTMLElement | null) => void; onClick: () => void; disabled: boolean; }) => ReactElement` (required)

## Data display

### Heading

A semantic heading. The `level` prop selects the HTML element.

```tsx
import { Heading } from '@k8ordo/ui';

<Heading level="h1">Page title</Heading>
<Heading level="h2">Section heading</Heading>
<Heading level="h3">Subsection</Heading>
```

Props:

- `level`: `'h1'` | `'h2'` | `'h3'` | `'h4'` | `'h5'` | `'h6'` (required)
- `children`: `ReactNode`
- `lineClamp`: `1` | `2` | `3` | `4` | `5` | `6`
- Other props are forwarded to `HTMLAttributes<HTMLHeadingElement>`, except `className` / `style`.

### Avatar

A user avatar.

```tsx
import { Avatar } from '@k8ordo/ui';

<Avatar src="/avatar.jpg" alt="User name" size="md" />
<Avatar name="Ada Lovelace" fallback="A" size="lg" />
<Avatar color="primary" icon={<BotMessageIcon />} name="AI" size="sm" />
```

Props:

- `alt`: `string`
- `children`: `ReactNode`
- `color`: `'base'` | `'primary'` | `'secondary'` (default: `'base'`)
- `fallback`: `string`
- `icon`: `ReactNode`
- `name`: `string`
- `size`: `'sm'` | `'md'` | `'lg'` (default: `'md'`)
- `src`: `string`
- Other props are forwarded to `HTMLAttributes<HTMLSpanElement>`, except `role` / `aria-label` / `className` / `style`.

### Badge

A status badge.

```tsx
import { Badge } from '@k8ordo/ui';

<Badge label="New" tone="info" variant="solid" />
<Badge label="Done" tone="success" variant="outline" />
<Badge label="Filter" interactive />
```

`interactive` renders a `<button>`. It takes a pointer over at least
24 × 24 CSS px however small it is drawn (`sm` is 22px tall).

Props:

- `label`: `string` (required)
- `interactive`: `boolean`
- `size`: `'sm'` | `'md'` | `'lg'`
- `tone`: `'neutral'` | `'info'` | `'success'` | `'warning'` | `'error'`
- `variant`: `'solid'` | `'outline'`
- Other props are forwarded to `ButtonHTMLAttributes<HTMLButtonElement> | HTMLAttributes<HTMLSpanElement>`, except `children` / `className` / `style` / `type`.

### Code

Inline code.

```tsx
import { Code } from '@k8ordo/ui';

<Code>{`const x = 1;`}</Code>;
```

With `previewColors`, each CSS color value in the text gets a swatch before it,
named for assistive technology (`color` wording: "Color: #ff0080" in `en`).
It finds the color functions of CSS Color 4 (`rgb()`, `hsl()`, `hwb()`,
`lab()`, `lch()`, `oklab()`, `oklch()`, `color()`, and the `rgba()` /
`hsla()` aliases), hex colors of 3, 4, 6, or 8 digits, and the common color
names (`red`, `teal`, …). It reads the text on the server, so the swatches are
in the first HTML; a function whose arguments the browser cannot read gets an
empty swatch. Under forced colors a swatch keeps its own color.

```tsx
<Code previewColors>{`color: oklch(70% 0.15 200);`}</Code>
```

Props:

- `children`: `string` (required)
- `previewColors`: `boolean` (default: `false`)
- Other props are forwarded to `HTMLAttributes<HTMLElement>`, except `className` / `style`.

### CodeBlock

A block of code, highlighted on the server with shiki, with a copy button.
It is an async Server Component on its own subpath, `@k8ordo/ui/code-block`,
and imports `server-only`: the highlighter never reaches the browser, and
importing it from a Client Component fails the build. Only the copy button is a
client module. shiki is an optional peer, installed by the application that
imports `@k8ordo/ui/code-block`:

```bash
pnpm add shiki
```

```tsx
import { CodeBlock } from '@k8ordo/ui/code-block';

<CodeBlock code={source} lang="tsx" title="save.tsx" />;
```

- `lang` is any language shiki bundles (`tsx`, `bash`, `css`, …). A name it
  does not know renders as plain text rather than failing, so a Markdown fence
  can pass its info string through as it is. The header shows `title` when
  given (as the figure's `figcaption`), and the language otherwise.
- It looks like the code blocks on k8o's blog: one surface in `bg-surface`
  with no border, the language (or `title`, in monospace) as a small label at
  its top, and the copy button over its top corner. The syntax colors are
  shiki's `one-light` in light and `plastic` in dark, unchanged, written as
  `light-dark()` so they follow the `color-scheme` the stylesheet sets from
  the OS setting and `data-color-scheme`. Some of them, the comments among them, fall short of 4.5:1 on the
  surface; the library's own accessibility checks exempt the code's text from
  the contrast rule and nothing else. Stretched by its parent, the block gives
  the extra height to the code, never to the label.
- `marks` marks lines by their 1-based number, with a bar and a tint in the
  status tokens: `highlight`, `add` (drawn with a `＋`), or `remove` (drawn
  with a `－`). `callouts` puts a note under a line
  (an array puts several, in order) as a bubble pointing up at it, indented
  like the line, and tints the line it points at. A line can carry both; the
  note's tint wins. Neither is part of the copied text: the button copies
  `code` exactly.

```tsx
<CodeBlock
  callouts={{ 3: 'Guard the division' }}
  code={source}
  lang="ts"
  marks={{ 2: 'remove', 3: 'add' }}
/>
```

- Inside a `.writing-v` tree it stays a horizontal island.
- It cannot render in a generative-UI spec, which renders on the client; see
  [generative-ui](generative-ui.md).

Props:

- `code`: `string` (required)
- `callouts`: `Readonly<Record<number, string | readonly string[]>>`
- `lang`: `string` (default: `'text'`)
- `marks`: `Readonly<Record<number, 'highlight' | 'add' | 'remove'>>`
- `title`: `string`
- Other props are forwarded to `HTMLAttributes<HTMLElement>`, except `children` / `className` / `style`.

### Kbd

One keyboard key, drawn as a key cap. A shortcut is several `Kbd` side by side,
one per key. When the key is a symbol a screen reader would not say usefully
(`⌘`, `⇧`), pass `label`: the symbol stays on screen and the label is what is
read out.

```tsx
import { Kbd } from '@k8ordo/ui';

<Kbd>Esc</Kbd>

<Kbd label="Command">⌘</Kbd>
<Kbd>K</Kbd>
```

Props:

- `children`: `string` (required)
- `label`: `string`
- Other props are forwarded to `HTMLAttributes<HTMLElement>`, except `className` / `style`.

### Carousel

Slides that scroll along the inline axis, snapping one slide at a time, with
previous and next buttons under them. It is built on scroll snapping, so a
trackpad, a touch swipe, and the arrow keys (the track takes focus) all move it
as well; the buttons move one slide per press and are disabled at either end
(`aria-disabled`, so the button that reached the end keeps focus).

```tsx
import { Carousel } from '@k8ordo/ui';

<Carousel.Root label="Featured posts" slideSize="md">
  {posts.map((post) => (
    <Carousel.Slide key={post.id} label={post.title}>
      <PostCard post={post} />
    </Carousel.Slide>
  ))}
</Carousel.Root>;
```

`slideSize` sets how much of the track one slide takes: `full` (one at a time),
`lg` (the next one peeks in), `md` (two), `sm` (three). On a track too narrow
to share, a `md` slide stays at least 20rem wide and a `sm` slide 16rem (at
most 85% of the track), so the next one peeks in instead. A swipe stops at
every slide, however fast it is. With `full` and `lg` the
current position is shown as `2 / 5`; with several slides in view there is no
single current slide, so no position is shown. The region is announced as a
carousel and each slide as a slide (`aria-roledescription`); give a slide a
`label` when its content has a title. The slides follow the writing mode, so
under `.writing-v` the track scrolls vertically. There is no autoplay.

Props (Carousel.Root):

- `label`: `string` (required)
- `children`: `ReactNode`
- `slideSize`: `'full'` | `'lg'` | `'md'` | `'sm'` (default: `'full'`)

Props (Carousel.Slide):

- `children`: `ReactNode`
- `label`: `string`

### Prose

A container that puts the typesetting of body text back — for Markdown or MDX
rendered to HTML. Only bare elements (no `class`) are typeset, so components
placed inside keep their own look; the spacing between blocks applies to
everything. Tuned for Japanese: loose leading, emphasis dots for `em`, and a
one-character paragraph indent in vertical writing. A link turns to the base
text color on hover only where the device can hover, so a tap leaves no color
behind. See [Typography](typography.md#long-form-text-prose) for what it sets.

```tsx
import { Prose } from '@k8ordo/ui';

<article>
  <Prose>
    <MDXContent components={{ pre: MyCodeBlock }} />
  </Prose>
</article>;
```

Props:

- `children`: `ReactNode`
- Other props are forwarded to `HTMLAttributes<HTMLDivElement>`, except `className` / `style`.

### Table

A data table, as a compound component. `Table.EmptyState` is the row to put in
`Table.Body` when there are no rows: it spans `colSpan` columns and draws an
`EmptyState` with the rest of its props. A cell's `align` is logical, like
`Stack`'s: `start` and `end` follow the text direction. An `end` cell draws its
digits at one width (`font-variant-numeric: tabular-nums`), so the numbers of a
column line up.

The header row stays in view, with no prop: once the scroll that holds the
table — the page, a dialog's body, a chat pane — is scrolled past the top of
the `Table.Head` row, the row is held at the top of that scroll, and it still
moves sideways with the columns when the table scrolls horizontally. Under a
fixed site header, give the scrolling element (`html` for the page) a
`scroll-padding-block-start` of that header's height, and the row is held
below it. At the end of the table the last rows do not push the row up: it is
cut off from below as the table's bottom edge passes, and it slides under a
`Table.Caption`. In vertical writing (`--writing: vertical`) the header row
scrolls away with the table.

```tsx
import { Table } from '@k8ordo/ui';

<Table.Root>
  <Table.Head>
    <Table.Row>
      <Table.HeaderCell>Name</Table.HeaderCell>
      <Table.HeaderCell align="end">Amount</Table.HeaderCell>
    </Table.Row>
  </Table.Head>
  <Table.Body>
    <Table.Row interactive>
      <Table.Cell>Product A</Table.Cell>
      <Table.Cell align="end">¥1,000</Table.Cell>
    </Table.Row>
  </Table.Body>
</Table.Root>;
```

Props (Table.Body):

- `children`: `ReactNode`
- Other props are forwarded to `HTMLAttributes<HTMLTableSectionElement>`, except `className` / `style`.

Props (Table.Caption):

- `children`: `ReactNode`
- Other props are forwarded to `HTMLAttributes<HTMLTableCaptionElement>`, except `className` / `style`.

Props (Table.Cell):

- `align`: `CellAlign` (default: `'start'`)
- `children`: `ReactNode`
- `color`: `'base'` | `'mute'` (default: `'base'`)
- Other props are forwarded to `TdHTMLAttributes<HTMLTableCellElement>`, except `className` / `style`.

Props (Table.EmptyState):

- `colSpan`: `number` (required)
- `title`: `string` (required)
- `action`: `ReactNode`
- `description`: `ReactNode`
- `icon`: `ReactNode`
- Other props are forwarded to `ComponentProps<typeof EmptyState>`.

Props (Table.Head):

- `children`: `ReactNode`
- Other props are forwarded to `HTMLAttributes<HTMLTableSectionElement>`, except `className` / `style`.

Props (Table.HeaderCell):

- `align`: `CellAlign` (default: `'start'`)
- `children`: `ReactNode`
- `scope`: `'col'` | `'row'` | `'colgroup'` | `'rowgroup'` (default: `'col'`)
- Other props are forwarded to `ThHTMLAttributes<HTMLTableCellElement>`, except `className` / `style`.

Props (Table.Root):

- `children`: `ReactNode`
- Other props are forwarded to `TableHTMLAttributes<HTMLTableElement>`, except `className` / `style`.

Props (Table.Row):

- `children`: `ReactNode`
- `interactive`: `boolean` (default: `false`)
- `selected`: `boolean` (default: `false`)
- Other props are forwarded to `HTMLAttributes<HTMLTableRowElement>`, except `className` / `style`.

### DataTable

A table with sorting, row selection, and column visibility. Every piece of state
is **controlled** and owned by the caller, so it can live anywhere — component
state, or the URL through `@k8ordo/state`'s url slot, which keeps the sort and
the page in a shareable link. It takes functions (`cell`, `getRowId`, the
handlers), so render it from the Client Component that owns that state.

```tsx
'use client';
import { DataTable, type DataTableSort } from '@k8ordo/ui';

const [sort, setSort] = useState<DataTableSort | null>(null);
const [selectedIds, setSelectedIds] = useState<string[]>([]);
const [hiddenColumnIds, setHiddenColumnIds] = useState<string[]>([]);

<DataTable
  columns={[
    { id: 'name', header: 'Name', cell: (m) => m.name, sortable: true },
    { id: 'role', header: 'Role', cell: (m) => m.role, hideable: false },
  ]}
  getRowId={(m) => m.id}
  hiddenColumnIds={hiddenColumnIds}
  label="Members"
  onHiddenColumnIdsChange={setHiddenColumnIds}
  rows={sortMembers(members, sort)}
  selectedIds={selectedIds}
  selectedIdsChangeAction={setSelectedIds}
  sort={sort}
  sortChangeAction={setSort}
/>;
```

- A column is a `DataTableColumn<Row>`: `id`, `header` (text), `cell(row)`
  (what to draw), and optionally `align`, `sortable`, and `hideable`.
- **It does not sort, filter, or page.** It draws `rows` in the order given, so
  the same component works when the server sorts. `sort` is
  `{ columnId, direction: 'ascending' | 'descending' } | null`; a sortable
  header cycles ascending → descending → unsorted and carries `aria-sort`.
  An unsorted sortable header shows a muted up-and-down mark at rest, so the
  sortable columns can be told apart without a pointer to hover them; the
  sorted one shows its direction in the header's color. An `align: 'end'`
  column is a `Table.Cell` with `align="end"`, so its digits line up.
  Put `Pagination` under it for pages.
- Each feature appears only when you pass its handler: sort buttons on the
  `sortable` columns with `sortChangeAction`, a checkbox column with
  `selectedIdsChangeAction`, and a "Columns" menu (every column but those with
  `hideable: false`) with `onHiddenColumnIdsChange`. Sorting and selecting are
  changes of a value (`changeAction`, above): the header and the boxes show
  the new state at once, and the rows follow once your state does. Which
  columns show is the table's own look, so it stays `onHiddenColumnIdsChange`.
- The header checkbox selects or clears the rows on screen and shows the mixed
  state when some are selected (`Checkbox`'s `indeterminate`). The first column
  is the row header (`th scope="row"`), and each row's checkbox is named after
  it ("Select row Aoki").
- The header row, with its sort buttons and the header checkbox, stays in view
  as `Table`'s does. The "Columns" menu above the table scrolls away with it.
- `emptyState` is drawn in a row spanning the columns when `rows` is empty —
  pass an `EmptyState`.
- Selected rows use `Table.Row`'s `selected`. For bulk actions, render your own
  bar above the table from `selectedIds`.

Props:

- `columns`: `ReadonlyArray<DataTableColumn<Row>>` (required)
- `getRowId`: `(row: Row) => string` (required)
- `label`: `string` (required)
- `rows`: `readonly Row[]` (required)
- `emptyState`: `ReactNode`
- `hiddenColumnIds`: `readonly string[]` (default: `NONE`)
- `onHiddenColumnIdsChange`: `(ids: string[]) => void`
- `selectedIds`: `readonly string[]` (default: `NONE`)
- `selectedIdsChangeAction`: `(ids: string[]) => void | Promise<void>`
- `sort`: `DataTableSort` | `null` (default: `null`)
- `sortChangeAction`: `(sort: DataTableSort | null) => void | Promise<void>`

### Tree

A hierarchy whose parents open and close — files and folders, an outline —
with the WAI-ARIA tree view keyboard model. Pass the nodes as a tree of
`{ id, label, icon?, children? }`.

```tsx
import { Tree } from '@k8ordo/ui';

<Tree
  defaultExpandedIds={['src']}
  items={[
    {
      id: 'src',
      label: 'src',
      children: [{ id: 'index', label: 'index.ts' }],
    },
    { id: 'readme', label: 'README.md' },
  ]}
  changeAction={(id) => open(id)}
  label="Files"
/>;
```

- Which parents are open is controllable (`expandedIds` / `defaultExpandedIds`
  / `onExpandedIdsChange`, called with a new array), and so is the selected node (`selectedId` /
  `defaultSelectedId` / `changeAction`, called with the node's `id`; `''` is no
  node selected). Opening a parent is a disclosure, so it keeps a plain
  notification; selecting is a change of value.
- Keyboard: Down / Up move between the visible nodes; Right opens a closed
  parent, then moves to its first child; Left closes an open parent, or moves
  to the parent; Home / End go to the first / last visible node; Enter or Space
  selects; a character moves to the next node whose label starts with it.
- Clicking a node selects it and, on a parent, opens or closes it. A parent's
  chevron turns as it opens; under `prefers-reduced-motion: reduce` it points
  the new way without turning.
- One node takes Tab at a time (roving tabindex): the focused one, else the
  selected one, else the first.
- The visible nodes render as one flat list of `treeitem`s, with no nested
  `group`: the depth is `aria-level`, and the place among siblings is
  `aria-posinset` / `aria-setsize`. A node's accessible name is its own label.
- Under `.writing-v` the nodes run right to left, so Left / Right move between
  them and Down / Up open and close.
- The keys and the chevron follow the text direction: under `dir="rtl"` a
  closed parent's chevron points left, Left opens it, and Right closes it.

Props:

- `items`: `readonly TreeItem[]` (required)
- `label`: `string` (required)
- `changeAction`: `(id: string) => void | Promise<void>`
- `defaultExpandedIds`: `readonly string[]`
- `defaultSelectedId`: `string` (default: `''`)
- `expandedIds`: `readonly string[]`
- `onExpandedIdsChange`: `(ids: string[]) => void`
- `selectedId`: `string`
- Other props are forwarded to `HTMLAttributes<HTMLUListElement>`, except `children` / `className` / `style` / `onChange` / `role` / `aria-label`.

### Accordion

A collapsible section, as a compound component. Each `Accordion.Item` is a
`<details>` and its `Accordion.Button` the `<summary>`, so a section opens and
closes before hydration and without JavaScript, and the browser opens it to
show a find-in-page match. `Accordion.Button` takes the heading `level` of the
title (required, the same words as `Heading`) and draws that heading element
inside the `<summary>`; do not wrap it in a heading of your own. A controlled
item (`isOpen`) opens only when its owner changes `isOpen`. The chevron turns
as the item opens; under `prefers-reduced-motion: reduce` it points the new way
without turning.

```tsx
import { Accordion } from '@k8ordo/ui';

<Accordion.Root>
  <Accordion.Item>
    <Accordion.Button level="h3">Section 1</Accordion.Button>
    <Accordion.Panel>Content</Accordion.Panel>
  </Accordion.Item>
</Accordion.Root>;
```

Props (Accordion.Button):

- `level`: `'h2'` | `'h3'` | `'h4'` | `'h5'` | `'h6'` (required)
- `children`: `ReactNode`

Props (Accordion.Item):

- `children`: `ReactNode`
- `defaultOpen`: `boolean` (default: `false`)
- `isOpen`: `boolean`
- `onChange`: `(isOpen: boolean) => void`

Props (Accordion.Panel):

- `children`: `ReactNode`

Props (Accordion.Root):

- `children`: `ReactNode`

### Card

A card that groups content.

```tsx
import { Card } from '@k8ordo/ui';

// Static card. The card has no padding of its own
<Card width="full" variant="shadow">
  <div style={{ padding: 'calc(var(--spacing) * 6)' }}>Content</div>
</Card>

// The whole card is a link, or a button
<Card href="/articles/1">
  <h3>Article title</h3>
  <a href="/tags/react">React</a>
</Card>
<Card action={choose}>
  <h3>Go with this plan</h3>
</Card>
```

`href` makes the whole card one link and `action` one button (`href` wins
when both are given). The card draws an `<a>` or a `<button>` over its
content, named by the content's text, so a keyboard reaches it and a screen
reader announces it. Links, buttons, and fields inside the card are raised
above it and stay pressable on their own. `action` runs in a transition, as
`Button`'s does: while a promise it returned is pending, the card is busy and
ignores presses. With `openInNewTab` the link opens in a new tab and says so
to assistive technology the way `Anchor` does: its name ends with the
dictionary's `opensInNewTab` wording ("opens in a new tab" in `en`,
「新しいタブで開きます」 in `ja`), which the card keeps in a `hidden` element
that `aria-labelledby` also points to. Pass `renderAnchor` to draw the link
with your router's component; it receives `href`, `className`,
`aria-labelledby`, and `target` / `rel` with `openInNewTab`.

Either one gives the card the pressable look: it scales to 1.02 on hover and to
0.98 while pressed. `interactive` gives that look alone, for a card whose
content is a link of your own.

Props:

- `action`: `() => void | Promise<void>`
- `children`: `ReactNode`
- `href`: `T`
- `interactive`: `boolean` (default: `false`)
- `openInNewTab`: `boolean` (default: `false`)
- `renderAnchor`: `(props: CardRenderAnchorProps<T>) => ReactNode` (default: `defaultRenderAnchor`)
- `variant`: `'shadow'` | `'outline'` (default: `'shadow'`)
- `width`: `'full'` | `'fit'` (default: `'full'`)
- Other props are forwarded to `HTMLAttributes<HTMLDivElement>`, except `className` / `style`.

## Feedback

### Alert

Reports a status: the result of something the user did, or a state the
application is in. It is a live region (`role="alert"` for `warning` and
`error`, `role="status"` otherwise), so a screen reader announces it when it
appears. For a note that is part of the content, use `Callout`.

```tsx
import { Alert } from '@k8ordo/ui';

<Alert tone="info" message="An informational message" />
<Alert tone="error" message={['Error 1', 'Error 2']} />
```

Props:

- `message`: `string` | `string[]` (required)
- `tone`: `Status` (required)
- `action`: `ReactNode`
- `closeLabel`: `string`
- `onClose`: `() => void`
- Other props are forwarded to `HTMLAttributes<HTMLDivElement>`, except `children` / `role` / `className` / `style`.

`action` is the link or button you render — an `Anchor`, a `Button`, a
framework's `<Link>` — and `Alert` only decides where it goes: after a
one-line message, or below a list. A Server Component can pass it as well.

```tsx
<Alert
  action={<Anchor href="/settings">Open settings</Anchor>}
  message="Your profile setup is incomplete."
  tone="warning"
/>
```

### Callout

A note that sits in the content: a tip beside a paragraph, a pitfall in a
guide, a dated-content notice at the top of an article. Unlike `Alert`, it is
not a live region (`role="note"`), so a page that renders one, or a client
navigation that brings one in, does not have it announced as a warning. The
body is `children`, so it can hold paragraphs, `Code`, and links; `label` is an
optional bold line above it.

```tsx
import { Callout, Code } from '@k8ordo/ui';

<Callout label="Pitfall" tone="warning">
  <p>
    Passing <Code>value</Code> makes the field controlled, and a form reset no
    longer restores it.
  </p>
</Callout>;
```

Props:

- `children`: `ReactNode` (required)
- `tone`: `Status` (required)
- `label`: `string`
- Other props are forwarded to `HTMLAttributes<HTMLDivElement>`, except `role` / `className` / `style`.

### EmptyState

What a list, a table, or a search shows when there is nothing in it: a title,
an optional description and icon, and an optional action. Inside a table, use
`Table.EmptyState`, which puts the same content in a row spanning the columns.

```tsx
import { Button, EmptyState } from '@k8ordo/ui';
import { TableIcon } from '@k8ordo/ui/icons';

<EmptyState
  action={<Button onClick={clearFilters}>Clear filters</Button>}
  description="Try removing a filter."
  icon={<TableIcon size="lg" />}
  title="No matching posts"
/>;
```

Props:

- `title`: `string` (required)
- `action`: `ReactNode`
- `description`: `ReactNode`
- `icon`: `ReactNode`
- Other props are forwarded to `HTMLAttributes<HTMLDivElement>`, except `children` / `className` / `style`.

### Toast

```tsx
import { useToast } from '@k8ordo/ui';

const { open, close, closeAll } = useToast();

open('success', 'Saved');
open('error', 'Something went wrong');

const syncingId = open('info', 'Syncing…', {
  duration: Number.POSITIVE_INFINITY,
});
close(syncingId);
```

`useToast` needs a `ToastProvider` above it, once at the app root — under
`@k8ordo/framework`, the one the framework places around every page. Inside a
`Dialog` or a `Drawer`, `useToast` opens the toast in that `<dialog>`, since
the top layer would cover one opened outside; it goes away when the dialog
closes.

A toast's timer stops while the pointer is over a toast or focus is in one,
and while the page is hidden (another tab, a minimized window), and resumes
with the time that was left. Only the toasts themselves take the
pointer: the page beside and between them stays clickable, and passing over it
does not stop the timer.

What `useToast()` returns:

- `open`: `(tone: Status, message: string, options?: ToastOptions) => string` (returns the toast's id; `ToastOptions` is `{ duration?: number; action?: ReactNode }`. `duration` is in milliseconds; without it, a toast stays as long as its message takes to read at 200 words a minute (300ms a word), and never less than `5000`. Words are counted with `Intl.Segmenter`, so a Japanese message is measured by its words as an English one is, and the count can differ slightly between browsers. `Number.POSITIVE_INFINITY` keeps the toast until it is closed. `action` is a `ReactNode` placed as `Alert`'s `action` is.)
- `close`: `(id: string) => void` (closes only the toast with the id `open` returned)
- `closeAll`: `() => void`

### ToastProvider

Holds the toasts `useToast` opens. Under `@k8ordo/framework` the framework
places it around every page of an application that depends on
`@k8ordo/ui`, and the application writes none. Elsewhere, wrap the app
root in it once; an application that opens no toasts needs no provider at
all. The components'
own wording needs none either: it follows `@k8ordo/i18n` (i18n, below).

```tsx
import { ToastProvider } from '@k8ordo/ui';

<ToastProvider>
  <App />
</ToastProvider>;
```

Props:

- `children`: `ReactNode`

### Progress

Leave `value` out when how far along it is cannot be known: the bar then slides
back and forth, has no `aria-valuenow`, and is named `label` (the built-in
`loading` wording when omitted). With reduced motion it stops sliding and
pulses across the whole track instead.

```tsx
import { Progress } from '@k8ordo/ui';

<Progress value={50} />
<Progress value={150} max={200} min={100} label="Progress" />

// Progress that cannot be measured
<Progress label="Uploading" />
```

Props:

- `label`: `string`
- `max`: `number` (default: `100`)
- `min`: `number` (default: `0`)
- `value`: `number`
- Other props are forwarded to `HTMLAttributes<HTMLDivElement>`, except `children` / `className` / `style`.

### Spinner

A loading spinner.

```tsx
import { Spinner } from '@k8ordo/ui';

<Spinner size="md" label="Loading" />;
```

Props:

- `label`: `string`
- `size`: `'sm'` | `'md'` | `'lg'` (default: `'md'`)
- Other props are forwarded to `OutputHTMLAttributes<HTMLOutputElement>`, except `children` / `aria-label` / `className` / `style`.

### Skeleton

A content placeholder. With `animate` (the default) it pulses; under
`prefers-reduced-motion: reduce` it is a still ground either way.

```tsx
import { Skeleton } from '@k8ordo/ui';

<Skeleton shape="rect" size="md" />
<Skeleton shape="circle" size="lg" />
<Skeleton shape="rect" size="sm" animate={false} />
```

Props:

- `animate`: `boolean` (default: `true`)
- `shape`: `'rect'` | `'circle'` (default: `'rect'`)
- `size`: `'sm'` | `'md'` | `'lg'` (default: `'md'`)
- Other props are forwarded to `HTMLAttributes<HTMLDivElement>`, except `children` / `className` / `style`.

## Overlays

### Dialog

A modal dialog, opened in a `<dialog>` in the browser's top layer from the
center of the screen or, with `side="bottom"`, as a sheet from the bottom.
`title` is drawn as an `h2` heading with a close button, and it names the
dialog; a dialog that draws no heading is named by `label` instead (one or the
other, never both). `description` is drawn above the children and is the only
text the dialog is described by: the body — a form, the buttons — is never
read out as its description. `role="alertdialog"` goes on the `<dialog>`
itself, for a confirmation that interrupts.

Pressing the backdrop closes the dialog once JavaScript runs, when the press
both starts and ends on the backdrop: selecting text inside and letting go
outside, or pressing outside and letting go inside, leaves it open. An
`alertdialog` waits for a choice and does not close from the backdrop at all;
Escape still closes it.

A button opens it through `renderTrigger`: spread its props onto a `<button>`
(or `Button`), drawn just before the dialog, and the browser opens the dialog
with `command="show-modal"` — before hydration, and without JavaScript. The
close button closes it the same way (`command="close"`), and so does Escape.
Open it from state with `isOpen` instead when something other than a button
opens it; the two do not go together, since a button cannot wait for the owner
of `isOpen`. `defaultOpen` needs JavaScript: no markup opens a modal dialog as
the page loads.

```tsx
import { Button, Dialog } from '@k8ordo/ui';

<Dialog
  renderTrigger={(trigger) => <Button {...trigger}>Confirm</Button>}
  title="Confirm"
>
  Content
</Dialog>;

<Dialog isOpen={open} onChange={setOpen} title="Confirm">
  Content
</Dialog>;

<Dialog
  description="A deleted file cannot be restored."
  isOpen={open}
  onChange={setOpen}
  role="alertdialog"
  title="Delete the file?"
>
  <Button onClick={remove}>Delete</Button>
</Dialog>;

<Dialog isOpen={open} label="Image preview" onChange={setOpen}>
  <img alt="" src={src} />
</Dialog>;
```

Props:

- `children`: `ReactNode`
- `defaultOpen`: `boolean`
- `description`: `ReactNode`
- `isOpen`: `boolean`
- `label`: `string`
- `onChange`: `(isOpen: boolean) => void`
- `ref`: `Ref<HTMLDialogElement>`
- `renderTrigger`: `(props: DialogTriggerProps) => ReactNode`
- `role`: `'dialog'` | `'alertdialog'`
- `side`: `DialogSide` (default: `'center'`)
- `title`: `ReactNode`

Whether the dialog is open is the `<dialog>`'s own state: without `isOpen`
nothing in React keeps a copy of it. `onChange` reports what the browser did,
as it does it: `false` when the dialog closes — Escape, a press on the
backdrop, the close button, a `<form method="dialog">`, `close()` on the
`<dialog>` — and `true` when its trigger or `showModal()` on the `<dialog>`
opens it. It is never called when you change `isOpen` yourself, so a
route-bound dialog that goes back in `onChange` does not go back twice. With
`isOpen`, the dialog follows it: a change `onChange` reported that `isOpen`
does not take up is undone once the browser has finished it. When an
`<Activity>` hides an open dialog, the dialog leaves the top layer, so the page
is not left inert behind a dialog nobody sees. It opens again when the
`<Activity>` shows it, without calling `onChange` or changing `isOpen`. The
children stay mounted while the dialog is closed, so an uncontrolled field
keeps what was typed until the next opening; render them under `isOpen` when
they should start over. `ref` is the `<dialog>` element.

A dialog opens in the browser's top layer, and the page behind it is inert, so
anything portaled to `document.body` ends up behind it and cannot be pressed.
Floating UI of your own opens in place with the `popover` attribute, which
reaches the top layer from where it is. A library that portals takes the
dialog's `<dialog>` from `ref` as its container; if a part deep inside needs
it, put your own Context in the children.

### CommandPalette

A command palette: a modal dialog holding a search field and the list of commands it
filters. Typing matches each item's `label` and `keywords`, case-insensitively
in the language of `@k8ordo/i18n`'s current locale.
`ArrowDown` / `ArrowUp` move through the matches and wrap around, `Enter` or a
click runs the item's `onAction` after closing the palette, and `Escape` closes
it; focus stays in the search field throughout (the WAI-ARIA combobox, with the
list always shown). Items that share a `group` are gathered under that heading,
in the order the group first appears, and `shortcut` keys are drawn with `Kbd`.
Each opening starts from an empty search. Open and close it like `Dialog`
(`isOpen` / `defaultOpen` / `onChange`); a key such as ⌘K / Ctrl+K is the
application's to wire.

```tsx
import { CommandPalette } from '@k8ordo/ui';

<CommandPalette
  isOpen={isOpen}
  onChange={setIsOpen}
  items={[
    {
      id: 'new-file',
      label: 'New file',
      group: 'File',
      shortcut: ['⌘', 'N'],
      onAction: createFile,
    },
    {
      id: 'theme',
      label: 'Toggle theme',
      keywords: ['dark', 'light'],
      onAction: toggleTheme,
    },
  ]}
/>;
```

Props:

- `items`: `readonly CommandPaletteItem[]` (required)
- `defaultOpen`: `boolean`
- `isOpen`: `boolean`
- `label`: `string`
- `onChange`: `(isOpen: boolean) => void`
- `placeholder`: `string`
- `ref`: `Ref<HTMLDialogElement>`

### Drawer

A panel that slides in from the left or right edge of the screen, in a
`<dialog>` like `Dialog`. `title` is drawn as an `h2` heading with a close
button and names the drawer; a drawer that draws no heading is named by
`label` instead (one or the other, never both). `description`, drawn above
the children, is the only text it is described by. The body scrolls on its own
below the heading. Opening and closing follow `Dialog`'s rules: `renderTrigger`
draws a button that opens it without JavaScript, or `isOpen` opens it from
state; `onChange` reports a close the drawer made itself and an open its
trigger made, never a change of `isOpen`, and the children stay mounted while
it is closed.

```tsx
import { Button, Drawer } from '@k8ordo/ui';

<Drawer
  renderTrigger={(trigger) => <Button {...trigger}>Menu</Button>}
  side="left"
  title="Menu"
>
  Content
</Drawer>;

<Drawer isOpen={open} onChange={setOpen} side="left" title="Menu">
  Content
</Drawer>;

<Drawer isOpen={open} label="Filters" onChange={setOpen}>
  Content
</Drawer>;
```

Props:

- `children`: `ReactNode`
- `defaultOpen`: `boolean`
- `description`: `ReactNode`
- `isOpen`: `boolean`
- `label`: `string`
- `onChange`: `(isOpen: boolean) => void`
- `ref`: `Ref<HTMLDialogElement>`
- `renderTrigger`: `(props: DrawerTriggerProps) => ReactNode`
- `side`: `DrawerSide` (default: `'right'`)
- `title`: `ReactNode`

### Popover

A panel that opens next to its trigger, placed with CSS Anchor Positioning, as
a compound component. It is always a dialog: `Popover.Content` renders
`role="dialog"` named by `label`, opening moves focus into it, and a click
outside, Escape, or tabbing out closes it. It is an `auto` popover, so the
browser does the opening and closing — the trigger's `popovertarget`, the
light dismiss of a click outside, the close watcher of Escape — and opening
one closes another that is not its ancestor. The content draws the surface — the
raised ground, the corners, the shadow, and an outline under high contrast —
and no padding, so the padding comes from what you put inside.

```tsx
import { Popover } from '@k8ordo/ui';

<Popover.Root placement="bottom">
  <Popover.Trigger renderItem={(props) => <Button {...props}>Open</Button>} />
  <Popover.Content label="Filters">
    <Stack gap="sm" padding="md">
      …
    </Stack>
  </Popover.Content>
</Popover.Root>;
```

A menu and a tooltip are their own components (`DropdownMenu`, `Tooltip`);
they are built on the same positioning.

The trigger is the content's implicit anchor: the content opens with
`showPopover({ source: trigger })` and positions itself with
`position-anchor: auto`. Nothing is written to the trigger's `anchor-name`, so
one element can be the trigger of a popover and of a tooltip at once (an
`IconButton` as a `Popover.Trigger`), and a trigger keeps an `anchor-name` of
its own.

The trigger's props carry `popoverTarget`, so a server-rendered popover opens
and closes from its trigger before hydration and without JavaScript, placed by
the same implicit anchor, and Escape and a click outside close it then too;
tabbing out closes it once it hydrates, and an uncontrolled popover opened
before then stays open. Spread every prop onto a `<button>`, which is what `popovertarget` works
on. The browser also tells assistive technology from `popovertarget` whether
the popover is open, so the trigger carries no `aria-expanded`.

Whether it is open is the popover's own state (`:popover-open`): without
`isOpen` nothing in React keeps a copy of it. `onChange` reports what the
browser did, as it does it, and is never called when you change `isOpen`
yourself. With `isOpen`, the popover follows it: a change `onChange` reported
that `isOpen` does not take up is undone once the browser has finished it.

Props (Root):

- `children`: `ReactNode`
- `defaultOpen`: `boolean` (default: `false`)
- `flipDisabled`: `boolean` (default: `false`)
- `isOpen`: `boolean`
- `onChange`: `(isOpen: boolean) => void`
- `placement`: `Placement` (default: `'bottom-start'`)

Escape closes **only the innermost one** when they are nested.

Props (Popover.Content):

- `children`: `ReactNode` (required)
- `label`: `string` (required)

Props (Popover.Trigger):

- `renderItem`: `(props: PopoverTriggerProps) => ReactElement` (required)

### Tooltip

A tooltip, as a compound component. It opens while its trigger is hovered or
has keyboard focus, and Escape or a press outside closes it without closing a
menu or dialog around it. It is a `hint` popover, so opening it closes another
tooltip but never a menu or popover that is open. The trigger is described by
the content (`aria-describedby`) whether it is open or not.

A hover opens it after `openDelay` (500ms by default), so a pointer passing
over a row of triggers does not flash every tooltip on the way; keyboard focus
opens it at once. The tooltips on a page share one delay: while one is open, or
within 300ms of the last one closing, a hover opens the next at once, so moving
along a toolbar does not wait again at each button. `IconButton`'s tooltip
follows the same rules.

```tsx
import { Tooltip } from '@k8ordo/ui';

<Tooltip.Root placement="top">
  <Tooltip.Trigger renderItem={(props) => <Button {...props}>Hover</Button>} />
  <Tooltip.Content>A hint</Tooltip.Content>
</Tooltip.Root>;
```

Props (Root):

- `children`: `ReactNode`
- `closeDelay`: `number` (default: `150`)
- `defaultOpen`: `boolean`
- `isOpen`: `boolean`
- `onChange`: `(isOpen: boolean) => void`
- `openDelay`: `number` (default: `500`)
- `placement`: `Placement` (default: `'bottom'`)

Props (Tooltip.Content):

- `children`: `ReactNode`

Props (Tooltip.Trigger):

- `renderItem`: `(props: TooltipTriggerProps) => ReactElement` (required)

### DropdownMenu

A dropdown menu, as a compound component. Like `Popover`, it opens from its
trigger before JavaScript runs; until then a link item (`href`) is followed,
and an action item (`onAction`) does nothing.

```tsx
import { DropdownMenu } from '@k8ordo/ui';

<DropdownMenu.Root>
  <DropdownMenu.Trigger label="Menu" />
  <DropdownMenu.Content>
    <DropdownMenu.Item label="Item 1" onAction={handleClick} />
    <DropdownMenu.Item label="Item 2" onAction={handleClick} />
  </DropdownMenu.Content>
</DropdownMenu.Root>;
```

One item of an open menu is active: the one with focus, which the arrow keys
move from and which alone is highlighted. Moving the mouse over an item makes it
the active one, so the item under the pointer and the one the keys continue from
never differ; it takes focus without scrolling the page. Only a moving pointer
does that: items the keys scroll under a pointer at rest do not take focus from
the active one.

Typing moves to the next item whose label starts with what was typed, ignoring
case. Characters typed less than 500 ms apart are searched together, and typing
the same character again moves on to the next item that starts with it. A
submenu searches its own items only. Space chooses the active item instead of
searching, and a key held with Ctrl, Alt, or Meta, or typed while an input
method is composing, moves nothing.

In vertical writing the items run from right to left, so ArrowLeft moves to the
next item and ArrowRight to the previous one; ArrowDown and ArrowUp move
nothing but open and close a submenu.

The `-start` and `-end` of `placement` line the menu up with the trigger's
start or end edge, so in a right-to-left document `'bottom-start'` lines it up
with the trigger's right edge and text in the items starts at the right.
A menu, and a submenu, opens on the side `placement` names when it fits there,
and on the opposite side when only that one fits. A menu too long for either
side opens on the side with more room, no larger than that room, and its items
scroll inside it.

An item is an action or a link. With `onAction` it renders a `<button
role="menuitem">` and calls `onAction` when chosen. With `href` it renders an
`<a role="menuitem">`: choosing it closes the menu and leaves the navigation to
the browser, so the router's interception, a middle click, and opening in a new
tab all work. Space chooses a link item as it does a button item, rather than
scrolling the page. `renderAnchor` draws a link component of your own instead;
its bag is `href`, `className`, `children`, `role`, and the keyboard wiring
(`id`, `ref`, `tabIndex`, `onFocus`, `onClick`, `onKeyDown`), so spread all of
it.

```tsx
<DropdownMenu.Content>
  <DropdownMenu.Item href="/settings" label="Settings" />
  <DropdownMenu.Item
    href="/billing"
    label="Billing"
    renderAnchor={(props) => <Link {...props} />}
  />
</DropdownMenu.Content>
```

Picking one value from the menu is a `DropdownMenu.RadioGroup` of
`DropdownMenu.RadioItem`s. Each item is a `<button role="menuitemradio">`,
and the one whose `value` the group holds is checked. Choosing an unchecked
item calls the group's `changeAction` with its `value` and closes the menu;
choosing the checked one only closes it. The group takes `value` or
`defaultValue` (`''` checks none), and `label` names it for assistive
technology. While a promise `changeAction` returned is pending, the group
takes `aria-busy`, its items `aria-disabled`, and choosing one does nothing.
A value a form submits is a `Select`'s, not a menu's.

```tsx
<DropdownMenu.Root>
  <DropdownMenu.Trigger label={`Version ${current}`} />
  <DropdownMenu.Content>
    <DropdownMenu.RadioGroup
      changeAction={setCurrent}
      label="Version shown"
      value={current}
    >
      <DropdownMenu.RadioItem label="Version 1" value="1" />
      <DropdownMenu.RadioItem label="Version 2" value="2" />
    </DropdownMenu.RadioGroup>
  </DropdownMenu.Content>
</DropdownMenu.Root>
```

Props (Root):

- `children`: `ReactNode`
- `defaultOpen`: `boolean`
- `isOpen`: `boolean`
- `onChange`: `(isOpen: boolean) => void`
- `placement`: `Placement` (default: `'bottom-start'`)

`DropdownMenu.Trigger` is a `Button` that shows `label`, an `icon` before it if
one is given, and a chevron after it. With `iconOnly` it is an `IconButton`
that shows `icon` alone and takes `label` as its accessible name; `iconOnly`
without `icon` is a type error, and so is `variant="outline"`, which an
`IconButton` does not have. An `iconOnly` trigger shows no tooltip, since the
tooltip would cover the menu it opens. `variant` is `'solid'` unless given.

```tsx
<DropdownMenu.Trigger icon={<MoonIcon />} iconOnly label="Theme" />
```

Props (DropdownMenu.Content):

- `children`: `ReactNode`

Props (DropdownMenu.Item):

- `label`: `string` (required)
- `href`: `T`
- `onAction`: `() => void`
- `renderAnchor`: `(props: RenderItemAnchorProps<T>) => ReactNode` (default: `defaultRenderAnchor`)

Props (DropdownMenu.RadioGroup):

- `label`: `string` (required)
- `changeAction`: `(next: string) => void | Promise<void>`
- `children`: `ReactNode`
- `defaultValue`: `string` (default: `''`)
- `value`: `string`

Props (DropdownMenu.RadioItem):

- `label`: `string` (required)
- `value`: `string` (required)

`DropdownMenu.SubMenu` is a nested menu. Moving the mouse onto or clicking the `label` row, or opening it from the keyboard, opens the child menu at the end of the row: to the right, to the left in a right-to-left document, and below in vertical writing. The arrow key that points there (ArrowRight, ArrowLeft right to left, ArrowDown in vertical writing) opens it and moves into its first item, and the opposite one closes it and returns to the row. It is a popover nested in the menu's, so closing the menu closes it too. Moving to another item of the menu while it is open closes it, unless the move is into the child menu.

Props (DropdownMenu.SubMenu):

- `label`: `string` (required)
- `children`: `ReactNode`

Props (DropdownMenu.Trigger):

- `label`: `string` (required)
- `color`: `'primary'` | `'secondary'` | `'base'` (default: `'base'`)
- `icon`: `ReactNode`
- `iconOnly`: `boolean`
- `size`: `'sm'` | `'md'` | `'lg'` (default: `'md'`)
- `variant`: `'solid'` | `'skeleton'` | `'outline'`

### ContextMenu

A menu opened by right-clicking an area (or by the keyboard's context-menu key
or Shift+F10, or by pressing and holding it with a finger or a pen), shown at
the pointer. The inside is `DropdownMenu`'s —
`ContextMenu.Content`, `ContextMenu.Item` (`label` with `onAction` or `href`),
and `ContextMenu.SubMenu` behave exactly like theirs — and only how it opens and
where differ. When it closes from inside (an item, Escape), focus returns to
the element that had it before it opened; closing by clicking elsewhere leaves
focus where the click put it. It is a `manual` popover, since on macOS and
Linux the context menu opens as the right button goes down and Firefox and
WebKit would close an `auto` one as it comes up. So it handles the click
outside itself and keeps a close watcher of its own: Escape, or a device's back
button, closes the innermost layer first — a submenu, then the menu — and not a
dialog or popover around it.

A finger or a pen held still on the area for 500 ms opens it at the point
pressed. Safari on iOS fires no `contextmenu` for a long press, so the menu
times the press itself; where the browser does fire one (Chrome and Firefox
on Android), whichever comes first opens the menu, once. The press is given up
when it moves more than 10 px, lifts, is cancelled by the browser (a scroll
begins), or a second finger touches. While it is held the area takes
`user-select: none`, put back when the finger lifts, so the long press does
not select the word under the finger. On a link or an image inside the area,
iOS shows its own menu for it instead, and the menu does not open.

`ContextMenu.Trigger` fills a slot: `renderItem` receives
`ContextMenuTriggerProps` — `onContextMenu`, `onPointerDown`,
`onPointerMove`, `onPointerUp` and `onPointerCancel` — to spread on the area.
To open it from the keyboard, the area (or something in it) has to be able to
take focus.

Nothing on screen shows that the menu is there, so put the same actions
somewhere visible as well, such as a `DropdownMenu` behind a button on the
row.

```tsx
import { ContextMenu } from '@k8ordo/ui';

<ContextMenu.Root>
  <ContextMenu.Trigger
    renderItem={(props) => (
      <div {...props} tabIndex={0}>
        report.pdf
      </div>
    )}
  />
  <ContextMenu.Content>
    <ContextMenu.Item label="Rename" onAction={rename} />
    <ContextMenu.SubMenu label="Move to">
      <ContextMenu.Item label="Archive" onAction={archive} />
    </ContextMenu.SubMenu>
    <ContextMenu.Item label="Delete" onAction={remove} />
  </ContextMenu.Content>
</ContextMenu.Root>;
```

Props (Root):

- `children`: `ReactNode`
- `defaultOpen`: `boolean`
- `isOpen`: `boolean`
- `onChange`: `(isOpen: boolean) => void`

Props (ContextMenu.Content):

- `children`: `ReactNode`

Props (ContextMenu.Item):

- `label`: `string` (required)
- `href`: `T`
- `onAction`: `() => void`
- `renderAnchor`: `(props: RenderItemAnchorProps<T>) => ReactNode` (default: `defaultRenderAnchor`)

Props (ContextMenu.SubMenu):

- `label`: `string` (required)
- `children`: `ReactNode`

Props (ContextMenu.Trigger):

- `renderItem`: `(props: ContextMenuTriggerProps) => ReactElement` (required)

## Layout

### Separator

A dividing rule.

```tsx
import { Separator } from '@k8ordo/ui';

<Separator />
<Separator color="mute" />
<Separator color="subtle" />
<Separator orientation="vertical" />
```

Props:

- `color`: `'base'` | `'mute'` | `'subtle'` (default: `'base'`)
- `orientation`: `'horizontal'` | `'vertical'` (default: `'horizontal'`)
- Other props are forwarded to `HTMLAttributes<HTMLSpanElement>`, except `children` / `role` / `aria-orientation` / `className` / `style`.

### Stack

Lays children out along one axis. Pick `gap` from the spacing tokens.

```tsx
import { Stack } from '@k8ordo/ui';

<Stack gap="lg">
  <Card>1</Card>
  <Card>2</Card>
</Stack>

<Stack direction="row" justify="between" align="center">
  <Heading level="h2">Title</Heading>
  <Button>Action</Button>
</Stack>
```

Props:

- `align`: `'start'` | `'center'` | `'end'` | `'stretch'`
- `children`: `ReactNode`
- `direction`: `'row'` | `'column'` (default: `'column'`)
- `gap`: `GapSize` (default: `'md'`)
- `justify`: `'start'` | `'center'` | `'end'` | `'between'`
- `padding`: `PaddingSize`
- Other props are forwarded to `HTMLAttributes<HTMLDivElement>`, except `className` / `style`.

### Grid

A grid layout. Passing `'auto-fill'` or `'auto-fit'` to `cols` wraps with `minItemSize` as the lower bound.

```tsx
import { Grid } from '@k8ordo/ui';

<Grid cols={3} gap="md">
  <Card>1</Card>
  <Card>2</Card>
  <Card>3</Card>
</Grid>

<Grid cols="auto-fill" minItemSize={64}>
  {items.map((item) => (
    <Card key={item.id}>{item.name}</Card>
  ))}
</Grid>
```

Props:

- `children`: `ReactNode`
- `cols`: `1` | `2` | `3` | `4` | `5` | `6` | `'auto-fill'` | `'auto-fit'` (default: `'auto-fill'`)
- `gap`: `GapSize` (default: `'md'`)
- `minItemSize`: `24` | `32` | `40` | `48` | `64` | `80` (default: `48`)
- Other props are forwarded to `HTMLAttributes<HTMLDivElement>`, except `className` / `style`.

### ResizablePanels

Two panes with a divider between them that the user drags or moves with the
arrow keys (the WAI-ARIA window splitter). `value` is the first pane's share in
percent, kept between `min` and `max`; the second pane takes the rest. The root
fills its parent, so give that parent a size — a vertical split needs a height.
Each pane scrolls on its own.

The divider is a focusable `separator` whose value is the first pane's size and
whose `aria-controls` points at it. The arrow keys move it the way they point
on screen — left/right when the panes sit side by side, up/down when they are
stacked — so in a right-to-left page `ArrowLeft` widens a first pane that sits
on the right; `Home` / `End` jump to `min` / `max`. `orientation="horizontal"`
lays the panes along the line of text, so in vertical writing mode they stack.
Name the divider after the first pane with `aria-labelledby` when it has a
heading; otherwise it falls back to `resizablePanelsHandle` from the dictionary.

```tsx
import { ResizablePanels } from '@k8ordo/ui';

<div style={{ height: '24rem' }}>
  <ResizablePanels.Root defaultValue={25}>
    <ResizablePanels.Panel>
      <h2 id="files">Files</h2>
    </ResizablePanels.Panel>
    <ResizablePanels.Handle aria-labelledby="files" />
    <ResizablePanels.Panel>…</ResizablePanels.Panel>
  </ResizablePanels.Root>
</div>;
```

Props (Root):

- `children`: `ReactNode`
- `defaultValue`: `number` (default: `50`)
- `max`: `number` (default: `90`)
- `min`: `number` (default: `10`)
- `onChange`: `(value: number) => void`
- `orientation`: `'horizontal'` | `'vertical'` (default: `'horizontal'`)
- `ref`: `Ref<HTMLDivElement>`
- `step`: `number` (default: `5`)
- `value`: `number`
- Other props are forwarded to `HTMLAttributes<HTMLDivElement>`, except `className` / `style`.

Props (ResizablePanels.Panel):

- `children`: `ReactNode`
- `ref`: `Ref<HTMLDivElement>`
- Other props are forwarded to `HTMLAttributes<HTMLDivElement>`, except `className` / `style`.

Props (ResizablePanels.Handle):

- _No props of its own._
- Other props are forwarded to `HTMLAttributes<HTMLDivElement>`, except `className` / `style` / `role` / `children` / `tabIndex` / `aria-orientation` / `aria-valuenow` / `aria-valuemin` / `aria-valuemax` / `aria-controls`.

## Icons

Decorative icons, from `@k8ordo/ui/icons` (the root entry does not export
them). Each renders an `<svg>` with `aria-hidden`, so
the accessible name belongs to the control around it — an `IconButton`'s
`label`, for example. They are drawn as lines in `currentColor`, so an icon
takes the text color of where it sits.

```tsx
import { ChevronDownIcon, TriangleAlertIcon, XIcon } from '@k8ordo/ui/icons';

<XIcon />
<ChevronDownIcon size="sm" />
<TriangleAlertIcon />
```

An icon is named for what it draws, not for what it means in one application:
`BookmarkIcon`, not "subscribe"; `EyeIcon`, not "show". A shape that points or
signals is a module per glyph — `ChevronUpIcon` to `ChevronRightIcon`,
`CircleCheckIcon` / `InfoIcon` / `TriangleAlertIcon` / `CircleAlertIcon` —
and the application picks one for its direction or status. Each one is a
module of its own, so a bundler ships only the icons a page draws.

Every icon takes one optional prop and nothing else:

- `size`: `'xs'` | `'sm'` | `'md'` | `'lg'` | `'xl'` | `'2xl'` | `'3xl'` (default: `'md'`)

<!-- generated:icons -->

The icons: `ArrowDownIcon`, `ArrowLeftIcon`, `ArrowRightIcon`, `ArrowUpIcon`,
`BellIcon`, `BlendIcon`, `BookmarkIcon`, `BookTextIcon`, `BotIcon`,
`BotMessageIcon`, `CalendarIcon`, `CheckIcon`, `ChevronDownIcon`,
`ChevronLeftIcon`, `ChevronRightIcon`, `ChevronsUpDownIcon`, `ChevronUpIcon`,
`CircleAlertIcon`, `CircleCheckIcon`, `CircleHelpIcon`, `CircleXIcon`,
`ClipboardCheckIcon`, `ClockIcon`, `CodeIcon`, `ColorScaleIcon`, `ContrastIcon`,
`CopyIcon`, `DownloadIcon`, `EllipsisIcon`, `EllipsisVerticalIcon`,
`ExternalLinkIcon`, `EyeClosedIcon`, `EyeIcon`, `FileIcon`, `FileTextIcon`,
`FilterIcon`, `FlaskIcon`, `FolderIcon`, `FolderOpenIcon`, `GitForkIcon`,
`GitPullRequestIcon`, `GlobeIcon`, `GridIcon`, `GripVerticalIcon`, `HeartIcon`,
`HistoryIcon`, `HomeIcon`, `ImageIcon`, `InfoIcon`, `LightbulbIcon`, `LinkIcon`,
`ListIcon`, `LockIcon`, `LockOpenIcon`, `LogInIcon`, `LogOutIcon`, `MailIcon`,
`MapPinIcon`, `MaximizeIcon`, `MenuIcon`, `MessageCircleIcon`, `MinimizeIcon`,
`MinusIcon`, `MonitorIcon`, `MoonIcon`, `PackageIcon`, `PaintBucketIcon`,
`PaletteIcon`, `PanelLeftIcon`, `PaperclipIcon`, `PauseIcon`, `PencilIcon`,
`PinIcon`, `PlayIcon`, `PlusIcon`, `PresentationIcon`, `RedoIcon`,
`RefreshIcon`, `RocketIcon`, `RssIcon`, `SearchIcon`, `SendIcon`,
`SettingsIcon`, `ShareIcon`, `ShieldCheckIcon`, `SmileIcon`, `SparklesIcon`,
`SquareIcon`, `SquircleIcon`, `StarIcon`, `SunIcon`, `TableIcon`, `TagIcon`,
`TextHorizontalIcon`, `TextVerticalIcon`, `ThumbsDownIcon`, `ThumbsUpIcon`,
`TrashIcon`, `TriangleAlertIcon`, `UndoIcon`, `UploadIcon`, `UserIcon`,
`UsersIcon`, `XIcon`.

<!-- /generated:icons -->

There are no logos here: a brand mark belongs to the application that shows
it. Draw one, or any icon this set lacks, on `BaseIcon`, which gives an `<svg>`
of your own the same sizes and the same decorative attributes:

```tsx
import { BaseIcon } from '@k8ordo/ui/icons';
import type { BaseIconProps } from '@k8ordo/ui/icons';

export const BrandIcon = ({ size = 'md' }: Partial<BaseIconProps>) => (
  <BaseIcon
    renderItem={(props) => (
      <svg {...props} fill="currentColor" viewBox="0 0 16 16">
        <path d="…" />
      </svg>
    )}
    size={size}
  />
);
```

`renderItem` receives `IconRenderProps`
(`{ className: string; 'aria-hidden': true }`); the types
`BaseIconProps` (`{ size }`) and `IconRenderProps` are exported as well.

## i18n (message dictionary)

The wording components own internally (close, required, loading, …) comes from a dictionary, picked by `@k8ordo/i18n`'s current locale when the application has it — an optional peer this package never imports. There is no provider and nothing to pass.

- An application that defines its locale set with `defineLocales` gets the locale its `text()` calls read: the one the URL names, or the set's default.
- An application without `@k8ordo/i18n`, or that defines no set, gets **Japanese**, whatever its URL starts with, so the server and the browser agree. An English-only application defines a set of `en` alone.
- The module defining the set has to be loaded in the browser as well; where no set is defined the components speak Japanese.

`ja` and `en` ship with the library. Register any other locale — or replace a built-in one — with `registerMessages`, next to where the set is defined (with no set, `ja` is the one the components read). It takes the tag as the set spells it, typed as `@k8ordo/i18n`'s `RegisteredLocale` (a locale the application does not serve is a type error), and refuses one that is not BCP 47:

```tsx
import { ja, registerMessages } from '@k8ordo/ui/i18n';
import type { Messages } from '@k8ordo/ui/i18n';

const fr: Messages = { close: 'Fermer' /* …every key */ };
registerMessages('fr', fr);

registerMessages('ja', { ...ja, close: '閉じる（Esc）' });
```

A regional tag without a dictionary of its own (`en-US`) reads its language's (`en`). Rendering in a locale nothing has text for throws, naming the locale and `registerMessages`.

### Resolution order

**Component prop > registered dictionary > built-in dictionary**.

A component with a wording prop of its own — `Spinner`'s `label`, `Alert`'s `closeLabel`, `PasswordInput`'s `showLabel` / `hideLabel`, `Pagination`'s `label` / `prevLabel` / `nextLabel`, `CommandPalette`'s `label` — takes that prop over the dictionary.

```tsx
// Whatever the locale, this one Spinner reads 「保存中」
<Spinner label="保存中" />
```

### Exports

```tsx
import { en, ja, registerMessages, type Messages } from '@k8ordo/ui/i18n';
```

### Key list

Every key in the `Messages` type, grouped by the components that draw it —
the same mapping `docs/props.generated.json` carries under `messages`. All values
are `string`.

<!-- generated:message-keys -->

- Alert / Dialog / Drawer / Response: `close`
- FormControl / Checkbox / Switch / CheckboxGroup / CheckboxCard / RangeSlider / FileField.Root: `required`
- Spinner / Progress / Combobox: `loading`
- Avatar: `avatar`
- Code: `color`
- Alert / Callout: `alertSuccess`, `alertInfo`, `alertWarning`, `alertError`
- ToastProvider: `toastRegion`
- CopyButton / Message.Copy: `copy`
- CopyButton / CodeBlock / Message.Copy: `copied`, `copyFailed`
- Combobox: `comboboxToggle`, `comboboxEmpty`, `comboboxFailed`, `comboboxRemoveTag`, `comboboxClear`
- FileField: `fileFieldRemove`
- FileField.Dropzone / FileField (generative UI): `fileFieldTrigger`, `fileFieldDrop`
- FileField.Root / FileField (generative UI) / PromptInput: `fileRefusedType`, `fileRefusedLimit`, `fileRefusedFolder`
- NumberField: `numberFieldIncrement`, `numberFieldDecrement`
- RangeSlider: `rangeSliderStart`, `rangeSliderEnd`
- Calendar / DatePicker: `calendarPreviousMonth`, `calendarNextMonth`
- DatePicker: `datePickerOpen`, `datePickerDialog`
- ColorPicker: `colorPickerHue`, `colorPickerSaturation`, `colorPickerLightness`, `colorPickerSwatches`, `colorPickerOpen`
- PasswordInput: `passwordShow`, `passwordHide`
- Anchor / Button / Card / IconButton: `opensInNewTab`
- Breadcrumb: `breadcrumb`
- Tabs (generative UI): `tabList`
- Pagination: `paginationLabel`, `paginationPrevious`, `paginationNext`
- Stepper: `stepperComplete`
- DataTable: `dataTableColumns`, `dataTableSelectAll`, `dataTableSelectRow`
- CodeBlock: `codeBlockCopy`
- Carousel: `carousel`, `carouselPrevious`, `carouselNext`
- Carousel.Slide: `carouselSlide`
- ResizablePanels.Handle: `resizablePanelsHandle`
- TableOfContents: `tableOfContents`
- CommandPalette: `commandPalette`, `commandPaletteSearch`, `commandPaletteEmpty`
- Conversation.Messages: `chat`
- Conversation.ScrollButton: `scrollToLatest`
- Reasoning: `reasoning`, `reasoningStreaming`
- Suggestion.List: `suggestions`
- PromptInput: `send`, `stop`
- PromptInput.Attach: `attach`
- Attachment.List / PromptInput.Attachments: `attachments`
- PromptInput.Attachments: `attachmentRemove`
- Attachment.Item / PromptInput.Attachments: `attachmentImage`
- Source.List: `sources`
- Message.Actions: `messageActions`
- Message.Regenerate: `regenerate`
- Message.Feedback: `feedbackPositive`, `feedbackNegative`
- ToolInvocation: `toolInput`, `toolOutput`, `toolError`, `toolDenied`, `toolApprovalRequest`, `toolApprove`, `toolDeny`
- Response: `responseCopied`, `responseCopyCode`, `responseCopyLink`, `responseCopyTable`, `responseCopyTableAsCsv`, `responseCopyTableAsMarkdown`, `responseCopyTableAsTsv`, `responseDownloadDiagram`, `responseDownloadDiagramAsMmd`, `responseDownloadDiagramAsPng`, `responseDownloadDiagramAsSvg`, `responseDownloadFile`, `responseDownloadImage`, `responseDownloadTable`, `responseDownloadTableAsCsv`, `responseDownloadTableAsMarkdown`, `responseExitFullscreen`, `responseViewFullscreen`, `responseImageNotAvailable`, `responseOpenExternalLink`, `responseExternalLinkWarning`, `responseOpenLink`

<!-- /generated:message-keys -->

`fileFieldTrigger` is the button text of an empty `FileField.Dropzone`, and
with `tabList` it is also what the generative-UI renderers fall back to when a
spec leaves the trigger text or the tab-list name out.
