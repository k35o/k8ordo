# Types

The shared types `@k8ordo/ui` exports for typing component props.

```tsx
import type {
  DialogSide,
  DrawerSide,
  Option,
  Placement,
  Status,
} from '@k8ordo/ui';
```

## Status

```tsx
type Status = 'success' | 'info' | 'warning' | 'error';
```

Used for the status of `Alert`, `Callout`, and `Toast`. `Badge` takes its own `tone`, which also allows `'neutral'`.

## Placement

```tsx
type Placement =
  | 'top'
  | 'top-start'
  | 'top-end'
  | 'bottom'
  | 'bottom-start'
  | 'bottom-end'
  | 'left'
  | 'left-start'
  | 'left-end'
  | 'right'
  | 'right-start'
  | 'right-end';
```

Placement relative to an anchor element, for Popover, Tooltip, and
DropdownMenu (the `placement` prop), and for IconButton's tooltip
(`tooltipPlacement`). The side (`top`, `bottom`, `left`, `right`) is physical.
`-start` and `-end` name the edge it lines up with, read in the popover's own
writing direction: in a right-to-left document `bottom-start` lines up with
the anchor's right edge, as it does on a vertical (`vertical-rl`) popover.

## DialogSide

```tsx
type DialogSide = 'center' | 'bottom';
```

Where a Dialog opens (the `side` prop): in the center, or as a sheet from the
bottom edge. It is a different idea from `Placement`, which is relative to an
anchor, so the prop name differs too.

## DrawerSide

```tsx
type DrawerSide = 'left' | 'right';
```

The edge a Drawer slides in from (the `side` prop).

## Option

```tsx
type Option = Readonly<{ value: string; label: string }>;
```

Used for the choices in Radio, Select, Combobox, and similar components.

## Component prop types

The root also exports types that belong to one component, for typing your own
code around it:

| Type                                          | What it types                                                                                               |
| --------------------------------------------- | ----------------------------------------------------------------------------------------------------------- |
| `StackProps` / `GridProps`                    | Every prop of `Stack` / `Grid`, for a component that wraps one                                              |
| `GapSize` / `PaddingSize`                     | The `none`–`xl` scale of `gap` (Stack, Grid) and `padding` (Stack)                                          |
| `PopoverTriggerProps` / `TooltipTriggerProps` | What `renderItem` receives on `Popover.Trigger` / `Tooltip.Trigger` (the popover's carries `popoverTarget`) |
| `DialogTriggerProps` / `DrawerTriggerProps`   | What `renderTrigger` receives on `Dialog` / `Drawer`: `command` and `commandfor`                            |
| `ToolbarItemProps`                            | What `renderItem` receives on `Toolbar.Item`: `ref`, `tabIndex`, `onFocus`                                  |
| `CommandPaletteItem`                          | A command in `CommandPalette`: `id`, `label`, `onAction`, plus `group`, `keywords`, `shortcut`              |
| `ToastOptions`                                | What a toast takes besides its message: `duration`, and an `action` node                                    |
| `ColorPickerSwatch`                           | A preset in `ColorPicker`'s `swatches`: `value` (`#rrggbb`) and `label`, the color's name                   |
| `ComboboxSearch`                              | `Combobox`'s `search`: `(query, { signal }) => Promise<readonly Option[]>`                                  |
| `CheckboxCardOption` / `RadioCardOption`      | A choice in `CheckboxCard` / `RadioCard`: `value` and `label`, plus `description`, `visual`, `disabled`     |
| `StepperStep`                                 | A step in `Stepper`: `label`, plus `description`                                                            |
| `CellAlign`                                   | A table cell's `align`: `'start'`, `'center'`, or `'end'`                                                   |

`@k8ordo/ui/icons` exports the icons' own types, for drawing an icon of your
own with `BaseIcon`:

| Type                                | What it types                                               |
| ----------------------------------- | ----------------------------------------------------------- |
| `BaseIconProps` / `IconRenderProps` | An icon's `size`, and the props an icon puts on its `<svg>` |
