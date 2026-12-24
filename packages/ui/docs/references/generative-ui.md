# Generative UI (the catalog)

`@k8ordo/ui` describes its own components for an LLM, for no generative-UI
format in particular: what each component is, the props a model may write,
whether it holds children, and which prop holds a field's value. The props are
pinned to the design tokens, so a UI a model composes from them cannot drift
off-brand.

The library ties itself to no format. json-render, OpenUI, A2UI, or your own
format each needs a small piece of glue that maps over the catalog — see
[Connecting a format](#connecting-a-format). The props are declared with
`@k8ordo/field`, which `@k8ordo/ui` requires already, so the catalog needs
nothing more installed.

## The two entries

- `@k8ordo/ui/catalog` is **server-safe**: it imports no React, so a Server
  Component or an API route can build the system prompt from it.
- `@k8ordo/ui/catalog/render` is `'use client'`: how each component is drawn.

```ts
import {
  catalog,
  catalogRules,
  catalogValueIssues,
  parseCatalogProps,
} from '@k8ordo/ui/catalog';
```

```tsx
'use client';
import { renderers } from '@k8ordo/ui/catalog/render';
```

## What an entry says

`catalog` maps each component's name to an entry:

- `description`: what the component is, for the model.
- `props`: the props the model writes, as a `field.object` of
  `@k8ordo/field`: plain data, with one declaration per prop in
  `props.fields`.
- `children: true`: the component lays out children of its own (`Stack`,
  `Card`, `Dialog`, …). Absent for every other component.
- `value`: present on a field. `value.prop` is the prop that carries the value
  the field starts from (`defaultValue` or `defaultChecked`), and
  `value.initial(props)` is what it starts from when nothing is bound to it.
  `value.schema` declares what the format's state may hold for the field, the `value` its renderer takes: a string for a `TextField`, a number
  or `null` for a `NumberField`, an array of strings for a `CheckboxGroup`.
  It checks the type alone: a date's format, or whether the value is one of
  the `options`, is not asked of a value bound to state, which the user
  edits. A value prop the format only reads from state is a prop like the
  others, checked with them by `parseCatalogProps` (see
  [Checking what a model wrote](#checking-what-a-model-wrote)).
- `events`: present on a component the user acts on in a way the application
  should hear about. It maps each event's name to a description for the model.
  `Button`, `IconButton`, `Card`, and `DropdownMenuItem` have one, `press`.

```ts
catalog.TextField;
// {
//   description: 'Single-line text input. type picks the kind of value: …',
//   props: field.object({ name, label, placeholder, … }),
//   value: {
//     prop: 'defaultValue',
//     initial: (props) => props.defaultValue ?? '',
//     schema: field.present(field.string()),
//   },
// }
```

The types follow the table: `CatalogName` is the union of the names,
`CatalogProps<'Button'>` the props of one component, `CatalogValueOf<'Slider'>`
the value of one field (`never` for a component that is not a field), and
`CatalogEventOf<'Card'>` the events of one component (`never` for none).

The key order of every `props.fields` is part of the contract. A format with
positional arguments (OpenUI Lang) maps the arguments back to props by that
order, so an optional key is only ever appended. A new required key breaks every
saved string of its entry anyway, so it goes where it reads best: a field's
`label` comes right after its `name`.

`props` describes the props to a format; it is not the whole check. Reading it
with `@k8ordo/field` alone, or validating against a JSON Schema made from it,
misses an unknown key and the props that do not fit each other. Check with
`parseCatalogProps` (see
[Checking what a model wrote](#checking-what-a-model-wrote)), which does all of
it.

A format that takes a JSON Schema gets one from
[`toStandardSchema`](https://github.com/k35o/k8ordo/blob/main/packages/field/docs/references/standard-schema.md)
of `@k8ordo/field/standard`:

```ts
import { toStandardSchema } from '@k8ordo/field/standard';
import { catalog } from '@k8ordo/ui/catalog';

toStandardSchema(catalog.Button.props)['~standard'].jsonSchema.input({
  target: 'draft-2020-12',
});
// { type: 'object', properties: { label: { type: 'string' }, … }, required: ['label'] }
```

An object of that schema takes any further key. A format whose validator should
refuse an unknown one adds `additionalProperties: false` to each object, as the
A2UI glue of the example does.

## Drawing

`renderers` has the same names as `catalog`. Call one with props that fit the
entry's `props` (see below) and the children the format drew — one node per
child, keyed; `Children.toArray` keys them. A component without children takes
none. A field also takes its value and a setter, so the format decides
where the value lives: in its own state, or in the component's. A component
with events takes `on`, the handler of each event the model bound. Leave an
event out of `on` when the model bound nothing to it: an unbound `Card` is not
pressable, and an unbound button presses to no effect. A handler may return a
promise; the button or card is busy until it settles.

```tsx
'use client';
import { renderers } from '@k8ordo/ui/catalog/render';

renderers.Button({
  props: { label: 'Save' },
  on: { press: () => sendToAgent('save') },
});
renderers.TextField({
  props: { name: 'title', label: 'Title' },
  value,
  setValue,
});
```

The props a renderer takes are the ones `parseCatalogProps` returns, with no
`null`: a prop the model left out is absent or `undefined`. A renderer does
not tidy up what a format wrote; the glue does, before it calls one. It drops
every `null` key, nested ones included (OpenUI Lang, for one, writes an omitted
positional argument as `null`), passes the rest through `parseCatalogProps`, and
hands the renderer the `props` it returns. A format's own validation is not
enough: JSON Schema says nothing of props against each other, and OpenUI does
not check `pattern`. An element whose props do not parse is drawn as nothing;
while a spec streams in, it appears once they do. That includes an element with
an unknown key inside an object nested in its props (a `Table` column, an
`Accordion` item, an option).

`parseCatalogProps` refuses an unknown prop at the top of the props too, so
that the model hears of it. A glue that would rather draw a stored element
without such a prop than not at all keeps only the keys of
`catalog[name].props.fields` before it calls.

A field's value bound to the format's state is left out of that parse: the
state holds it, and it changes without the props changing. The model writes
what it starts from (the `state` of a json-render spec, the data model an A2UI
agent sends), and the user what it holds after. The glue checks what the state
holds with `catalogValueIssues` before it hands it to the renderer as
`value`, and draws nothing for a field whose state holds something else, such
as a `NumberField` bound to the string `"2"`. Several renderers throw on a
value of the wrong type, so one left unchecked can take the whole screen down.

`Form` submits nothing, not even on Enter in a field: a submission is the press
of a `Button` inside it. It validates nothing either. It is drawn with
`noValidate`, so the browser shows no message for an empty required field or a
malformed e-mail address, on Enter or on a press; check the values where the
press is reported. A `Button` or `Card` with `href` is a link and reports no
press.

Draw the generated UI inside your application's `ToastProvider`, the one its own
`useToast` reads. A `Toast` opens its toast there, in the same region, under the
same limit, as the application's own. Outside one, drawing a `Toast` fails with
`useToast`'s error.

## Connecting a format

The glue for a format does three things, each by mapping over `catalog`:

1. **Register** every component with the format, by name, with its
   `description` and its `props`, turned into the schema the format takes. A
   component with `children: true` gets the format's way of holding children — json-render's `slots`, a
   `children` prop in OpenUI.
2. **Bind** each field: read the format's state at `value.prop` (json-render's
   `$bindState`, OpenUI's form state by `name`, A2UI's `{"@path": ...}` into
   the data model), starting from `value.initial(props)` when nothing is bound.
   Bind each of `events` to the format's own action — A2UI's `action` prop,
   json-render's `on`, an OpenUI action prop — and hand the bound ones to the
   renderer as `on`. What an action does then (report to the agent, or change
   the format's own state) is the format's.
3. **Draw** each component through `renderers`: drop the `null` keys, pass the
   rest through `parseCatalogProps`, and hand the renderer the `props` it
   returns. For a field, check what the state holds with `catalogValueIssues`
   too. Draw nothing for an element that fails either (see
   [Drawing](#drawing)).

Since no step names a component, a component added to `@k8ordo/ui` reaches
every format without a change to the glue, and a new format is one new piece of
glue.

The glue knows a component's name only at run time, where each entry's own
types are of no use. `@k8ordo/ui/catalog` and `@k8ordo/ui/catalog/render`
each export a view with those types erased, so the glue needs no cast: every
entry of `catalog` is assignable to `AnyCatalogEntry`, whose `value.initial`
takes any props, and `rendererOf(name)` returns the renderer as an
`AnyRenderer`, which takes `AnyRenderArgs` — the parsed props as
`Record<string, unknown>`, and a field's value and setter as `unknown`. A name
the format hands over as a string becomes a `CatalogName` through
`isCatalogName(name)`, and `catalogNames` lists every entry's name, so building
a format's registry needs no cast either.

```tsx
'use client';
import {
  catalog,
  catalogValueIssues,
  parseCatalogProps,
} from '@k8ordo/ui/catalog';
import type { AnyCatalogEntry, CatalogName } from '@k8ordo/ui/catalog';
import { rendererOf } from '@k8ordo/ui/catalog/render';
import type { AnyRenderArgs } from '@k8ordo/ui/catalog/render';

// args.props: what the format resolved, its null keys dropped
const draw = (name: CatalogName, args: AnyRenderArgs) => {
  const entry: AnyCatalogEntry = catalog[name];
  const parsed = parseCatalogProps(name, args.props);
  if (!parsed.success) return null;
  const { props } = parsed;
  if (entry.value === undefined) return rendererOf(name)({ ...args, props });
  // args.value: what the format's state holds for the field, if anything
  const value = args.value ?? entry.value.initial(props);
  if (catalogValueIssues(name, value).length > 0) return null;
  return rendererOf(name)({ ...args, props, value });
};
```

The repository keeps working glue for A2UI 1.0, json-render, OpenUI, and the AI SDK in
[`examples/ui-integrations`](https://github.com/k35o/k8ordo/tree/main/examples/ui-integrations),
run in a real browser on every change. Copy the one you use into your
application and own it: the glue depends on the format's own release cycle, not
on `@k8ordo/ui`'s.

json-render, for example, is registered like this (the full glue adds the
system prompt, validation, and a ready-wired `<JsonRenderUI spec={spec} />`).
json-render takes zod schemas, so its glue turns the declarations into them with
`toZodObject`, a file of the example to copy along
([`to-zod.ts`](https://github.com/k35o/k8ordo/blob/main/examples/ui-integrations/src/to-zod.ts)),
and OpenUI's does the same; `zod` is then a dependency of the glue, not of
`@k8ordo/ui`:

```ts
import { defineCatalog } from '@json-render/core';
import { schema } from '@json-render/react/schema';
import { catalog as k8ordo } from '@k8ordo/ui/catalog';

import { toZodObject } from './to-zod';

export const catalog = defineCatalog(schema, {
  components: Object.fromEntries(
    Object.entries(k8ordo).map(([name, entry]) => [
      name,
      {
        props: toZodObject(entry.props),
        description:
          entry.value === undefined
            ? entry.description
            : `${entry.description} ${entry.value.prop} can be bound to state with $bindState.`,
        ...(entry.children === true ? { slots: ['default'] } : {}),
      },
    ]),
  ),
  actions: {},
});
```

## Checking what a model wrote

`parseCatalogProps(type, props)` checks one component the model wrote. It
returns `{ success: true, props }`, the props its renderer takes, or
`{ success: false, issues }`, everything wrong with them in English, ready to
send back to the model.

```ts
parseCatalogProps('Anchor', { label: 'Docs', href: '/docs' });
// { success: true, props: { label: 'Docs', href: '/docs', … } }

parseCatalogProps('Anchor', {
  label: 'Docs',
  href: 'ftp://example.com',
  rel: 'x',
});
// {
//   success: false,
//   issues: [
//     'Anchor.href: Only an http:// or https:// URL, or a path starting with a single /, is allowed',
//     'Anchor: Unknown prop "rel". Allowed props: label, href, openInNewTab.',
//   ],
// }
```

Unknown props are reported too: the model invented them, and they would
otherwise draw as if they were not there. For a key inside an object nested in
the props — a `Table` column, an `Accordion` item, an option — the issue names
the path of that object:

```ts
parseCatalogProps('Table', {
  columns: [{ label: 'Name' }, { label: 'Qty', width: 80 }],
  rows: [['Apple', '3']],
});
// issues: ['Table.columns.1: Unknown prop "width". Allowed props: label, align.']
```

Run it on every element of a spec, after the format's own structural check,
and send the issues back as a repair prompt.

Props are also checked against each other, each issue under the path it is at
and in the same round as the other issues of the component, as long as the
props the check reads are valid themselves. Every row of a `Table` or
`DataTable` must have as many cells as there are columns. A `TextField` whose
`type` is a date or time kind takes a `defaultValue` in the input format of
that kind, as `DatePicker` does: a real calendar day as `YYYY-MM-DD` for
`date`, `HH:MM` or `HH:MM:SS` for `time`, `YYYY-MM-DDTHH:MM` with optional
seconds for `datetime-local`, `YYYY-MM` for `month`, and `YYYY-Www` for
`week`. The `defaultValue` of `Select`, `Radio`,
`RadioCard`, `CheckboxGroup`, and `CheckboxCard` must be the `value`
of one of its `options` (each entry of it, for the two that take an array); a
`Select` with a `placeholder` also takes `''`, the value of the option the
placeholder draws. No option's own `value` may be `''`, which is what a single
choice holds while nothing is chosen; the issue says so, and names
`placeholder` as how a `Select` offers no choice:

```ts
parseCatalogProps('Table', {
  caption: 3,
  columns: [{ label: 'Name' }, { label: 'Qty' }],
  rows: [['Apple', '3'], ['Orange']],
});
// issues: [
//   'Table.caption: is not text',
//   'Table.rows.1: Expected 2 cells (one per column), received 1',
// ]

parseCatalogProps('CheckboxGroup', {
  name: 'tags',
  label: 'Tags',
  options: [
    { value: 'news', label: 'News' },
    { value: 'blog', label: 'Blog' },
  ],
  defaultValue: ['news', 'Blog'],
});
// issues: ['CheckboxGroup.defaultValue.1: Expected the value of an option ("news" | "blog"), received "Blog"']

parseCatalogProps('Select', {
  name: 'plan',
  label: 'Plan',
  options: [
    { value: '', label: 'Choose a plan' },
    { value: 'pro', label: 'Pro' },
  ],
});
// issues: ['Select.options.0.value: Expected a non-empty value: an empty string stands for no choice, which a Select offers with placeholder']
```

A prop the format resolves later, such as one a json-render spec binds with
`{ "$bindState": "/form/name" }`, cannot be checked as a value yet. Name it in
`unresolved`: its name is still checked, its value is not, and a required one
is not reported missing. `props` leaves it out, and a check across props that
needs it is not made.

```ts
parseCatalogProps(
  'TextField',
  {
    name: 'nickname',
    label: 'Nickname',
    defaultValue: { $bindState: '/form/nickname' },
  },
  { unresolved: ['defaultValue'] },
);
// { success: true, props: { name: 'nickname', label: 'Nickname', … } }
```

What a bound prop starts from is still something the model wrote: the `state`
of a json-render spec, the data model an A2UI agent sends. Check it in the same
round. For a field's value bound to state, `catalogValueIssues(type, value)`
checks what the state holds with `value.schema`, and reports under the prop
that carries the value. That checks the type alone: a `DatePicker` bound to
`"tomorrow"` passes, since a date's format and whether a value is one of the
`options` are not asked of a value the user edits.

```ts
catalogValueIssues('NumberField', '2');
// ['NumberField.defaultValue: is not a number']
```

Any other prop the format replaces with what the state holds, such as a
`Badge`'s `label` read with `{ "$state": "/status" }`, is a prop like the ones
the model wrote, and the glue parses it with them before drawing. Put what
the state holds in its place and hand `parseCatalogProps` the props together,
so the checks across props run too. Add to each issue under such a prop where
the value came from, since the model has to fix the state and not the
element. A path that holds nothing yet has nothing to check: leave the prop in
`unresolved`.

```ts
parseCatalogProps('Badge', { label: 3, tone: 'info' });
// issues: ['Badge.label: is not text']
```

## Prompt language

Everything the catalog hands the model — the descriptions, the props'
descriptions, `catalogRules`, and the issues `parseCatalogProps` and
`catalogValueIssues` return — is English, whatever your application's locale.
The model reads it; your users never see it.

`catalogRules` holds the cross-cutting constraints a model most often breaks
(a `Table` row with as many cells as there are columns, the `href` format, plain
text inside `Tabs` and `Accordion`, and that `required` only marks a field, so
the values a press reports still need checking). Pass it to the format's system
prompt, and add a rule of your own to pin the language of the text the model
writes into the UI:

```ts
// json-render
catalog.prompt({
  customRules: [...catalogRules, 'Write all UI text in Japanese.'],
});
// OpenUI
prompt({
  additionalRules: [...catalogRules, 'Write all UI text in Japanese.'],
});
```

## What the catalog covers

The entries, under the category of the component each one draws. An entry that
is no exported component of its own is under Catalog only.

<!-- generated:catalog-entries -->

- **Buttons**: `Button`, `IconButton`, `CopyButton`, `Toolbar`
- **Navigation**: `Anchor`, `Breadcrumb`, `Pagination`, `Stepper`, `SideNav`,
  `Tabs`
- **Forms**: `Form`, `TextField`, `Textarea`, `PasswordInput`, `NumberField`,
  `Slider`, `RangeSlider`, `DatePicker`, `Calendar`, `ColorPicker`, `Combobox`,
  `Checkbox`, `Switch`, `Select`, `Radio`, `RadioCard`, `CheckboxCard`,
  `CheckboxGroup`, `FileField`
- **Data display**: `Card`, `Carousel`, `Badge`, `Heading`, `Avatar`, `Code`,
  `Kbd`, `Accordion`, `Table`, `DataTable`, `Tree`
- **Feedback**: `EmptyState`, `Alert`, `Callout`, `Spinner`, `Progress`,
  `Skeleton`
- **Overlays**: `Dialog`, `Drawer`, `Popover`, `Tooltip`, `DropdownMenu`
- **Layout**: `Stack`, `Grid`, `Separator`
- **Catalog only**: `Icon`, `DropdownMenuItem`, `Toast`, `MultiCombobox`

<!-- /generated:catalog-entries -->

Most entries are the exported component of the same name. A few are shaped for a
model instead:

- **Icons** are one `Icon` entry whose `name` picks the glyph. Every icon in
  `@k8ordo/ui/icons` is there, under its name in kebab-case without the
  suffix: `eye-closed` is `EyeClosedIcon`, and a chevron or a status names its
  glyph (`chevron-down`, `circle-check`).
- **Fields** each take a required `label` and an optional `helpText`, and are
  drawn through `FormControl`'s `renderInput`. The label is a `<label for>`
  tied to the input, or, for a group (`Radio`, `RadioCard`, `CheckboxGroup`,
  `CheckboxCard`, `RangeSlider`, `FileField`), the heading the group is named
  by (`labelAs="group"`). The help text sits under the field and describes it.
  `Checkbox` and `Switch` are not wrapped in `FormControl`: their `label` is
  their own, and they draw `helpText` themselves.
- **`MultiCombobox`** is a `Combobox` with `multiple`, an entry of its own
  because its value is a list of options where `Combobox`'s is one.
- **Required fields** are written with `required: true`. A field drawn
  through `FormControl` gets the mark of a required field next to its label,
  and `Checkbox` and `Switch` draw it after their own label. The mark is
  hidden from screen readers, so the field says it is required once, through
  its control: a single field's input takes the `required` attribute
  (`Combobox`'s and `MultiCombobox`'s text input `aria-required`), and so
  does every radio of `Radio` and `RadioCard`, whose group is named by the
  label alone.
  `CheckboxGroup` and `CheckboxCard` render no `required` attribute, since
  HTML has none that asks for at least one checked box; the built-in
  `required` wording ends the group's name instead. Nothing is checked: a
  press is reported while a required field is empty, so the application
  checks the values a press reports, and `catalogRules` tells the model so.
  `Slider` and `RangeSlider` take no `required`, since a range always
  holds a value. Nor do `Calendar`, which
  submits nothing, `Pagination`, which is not a field to fill in, and
  `FileField`, which holds no value and has no `name`, so the application is
  never told whether a file was picked. In
  `DatePicker`, `ColorPicker`, `Combobox`, and `Switch`, `required` comes before
  `helpText`; every other entry gained it later, so there it follows `helpText`.
- **Single choices** hold `''` while nothing is chosen, and start that way
  unless `defaultValue` names an option: `Radio` and `RadioCard` with no
  option checked, `Combobox`
  with an empty field. `''` among the values a press reports means the field
  was left alone, which is what the application checks a required one for. No
  option can have `''` as its `value`, so it is never a choice.
- **Select** is the exception, as a `<select>` is. It always holds one of its
  options: the first, unless `defaultValue` names another. Written with
  `placeholder`, it draws a first option that stands for no choice, with that
  label and the value `''`, and starts on it unless `defaultValue` names an
  option; the user can go back to it. A required `Select` is written with one,
  or it holds a choice before the user makes any. `placeholder` was added after
  `required`, so it is the last key.
- **Toasts** are a `Toast` entry, standing in for `useToast`: a widget whose
  `triggerLabel` button opens the toast through your application's
  `ToastProvider` (see [Drawing](#drawing)).
- **Overlays** (`Dialog`, `Drawer`, `Popover`, `Tooltip`, `DropdownMenu`) are
  self-contained widgets. Each declares its own trigger with `triggerLabel` and
  handles opening and closing itself. `Dialog` opens in the center or along the
  bottom edge and `Drawer` along the left or right one, each by its `side`, as
  the components do. The items of a `DropdownMenu` are its children, each a
  `DropdownMenuItem` with its own `press`, so the menu needs no event of its
  own to say which item was chosen.
- **Compound components** (`Tabs`, `Accordion`, `Table`, `Breadcrumb`, …) are
  one entry each, with their parts flattened into data such as
  `tabs: [{ label, content }]`. `Carousel` is one container entry whose
  children are its slides, one child per slide.
- **Kbd** takes `keys: string[]` and draws the whole shortcut, one key cap per
  entry, where the component itself is one key.
- **Anchor** opens an `http:` or `https:` URL in a new tab, as if written with
  `openInNewTab`, so a link the model wrote never takes the user away from
  the page it sits on. A path (`/…`) opens in a new tab only with
  `openInNewTab: true`. The component itself opens a new tab only when asked.

Every other component the package exports is either in the catalog or in the
list below, and the package's tests keep it that way.

## What the catalog leaves out

These exports are left out on purpose, so a model cannot place them:

- `ContextMenu` — it opens on a right-click or a long press, which nothing on
  screen invites, so actions put in it would be hidden in a generated UI. It
  belongs on your application's own content (a file, a row).
- `Conversation`, `Message`, `PromptInput`, `Reasoning`, `Suggestion`,
  `ToolInvocation`, `Attachment`, and `Source` from `@k8ordo/ui/ai`, and
  `Response` from
  `@k8ordo/ui/ai/response` — the chat the generated UI is shown in. Your
  application builds it from its message stream; a spec does not place it.
- `CodeBlock` from `@k8ordo/ui/code-block` — it highlights on the server, as an
  async Server Component. The generated UI renders on the client, where it
  cannot run, and placing it there would ship the highlighter to the browser.
  `Code` (inline code) is in the catalog.
- `CommandPalette` — every item runs a function of your application, which a
  spec cannot write, and it is chrome your application opens from a shortcut
  rather than something placed in a reply. For actions inside the generated UI,
  use `Button` or `DropdownMenu`.
- `ResizablePanels` — it divides a parent of fixed size into a workspace, the
  frame an application draws around its content. The generated UI flows inside
  a message and has no height to divide; to set things side by side, use
  `Grid`.
- `Prose` — it typesets the bare HTML that Markdown renders to. A spec places
  components, which keep their own look, so it would have nothing to typeset;
  lay a flow out with `Stack`.
- `BaseIcon` — the base your own icons are drawn on. It has no glyph of its
  own, and a spec picks a glyph by `name`.
- `FormControl` — every field in the catalog takes its own `label` and
  `helpText` and is drawn through `FormControl` already (see
  [What the catalog covers](#what-the-catalog-covers)). An entry for the frame
  alone would be a second way to write the same field.
- `TableOfContents` — it points at the ids of the document's headings and
  follows the scroll. The headings a spec places carry no id, so there would be
  nothing to point at.

## Exports at a glance

| Export                      | Kind           | Contents                                                                                                                                                                           |
| --------------------------- | -------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `@k8ordo/ui/catalog`        | server-safe    | `catalog`, `catalogNames`, `isCatalogName`, `catalogRules`, `parseCatalogProps`, `catalogValueIssues`, types (`CatalogName`, `CatalogProps`, `CatalogEntry`, `AnyCatalogEntry`, …) |
| `@k8ordo/ui/catalog/render` | `'use client'` | `renderers`, `rendererOf`, types (`RenderArgs`, `Renderer`, `AnyRenderArgs`, `AnyRenderer`)                                                                                        |

> The drawn components assume you have loaded `@k8ordo/ui/styles.css` (or
> `@k8ordo/ui/tailwind.css` after Tailwind, in a Tailwind CSS 4 project).
