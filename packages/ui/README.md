# @k8ordo/ui

React components drawn in one visual language: soft where you touch, precise where you read.

Every component renders from a Server Component, and the ones that open and close — dialogs, popovers, menus, accordions — work before JavaScript runs, through the platform's own markup. They are styled by semantic tokens that follow dark mode, high contrast and forced colors, take no `className`, and draw their own wording in Japanese, or in the current locale once you add `@k8ordo/i18n`.

Like every [k8ordo](https://ordo.k8o.me) package it assumes React 19 and Server Components, uses only what has reached Baseline newly available, and ships no polyfills.

- Documentation: https://ordo.k8o.me/ui
- Storybook: https://ordo.k8o.me/storybook/
- Reference: [docs/GUIDE.md](docs/GUIDE.md), shipped inside this package

## Installation

```bash
pnpm add @k8ordo/ui
```

## Peer Dependencies

<!-- peers -->

| Package            | Version | Required | Needed for                                                              |
| ------------------ | ------- | -------- | ----------------------------------------------------------------------- |
| `react`            | ≥19.3.0 | yes      | the components and hooks                                                |
| `react-dom`        | ≥19.3.0 | yes      | portals and `useFormStatus`                                             |
| `@k8ordo/i18n`     | ^5.0.0  | optional | the components' own wording in the current locale (Japanese without it) |
| `typescript`       | ≥7.0.0  | optional | the shipped type declarations                                           |
| `@types/react`     | ≥19.3.0 | optional | the shipped type declarations                                           |
| `@types/react-dom` | ≥19.3.0 | optional | the shipped type declarations                                           |
| `zod`              | ^4.6.6  | optional | generative-UI schemas                                                   |
| `streamdown`       | ≥2.5.0  | optional | `@k8ordo/ui/ai/response`                                                |
| `shiki`            | ≥4.6.0  | optional | `@k8ordo/ui/code-block`                                                 |

<!-- /peers -->

## Quick Start

```ts
// src/main.tsx
import '@k8ordo/ui/styles.css';
```

```tsx
// src/components/subscribe-form.tsx
import { Button, Form, FormControl, TextField } from '@k8ordo/ui';

export function SubscribeForm({
  action,
}: {
  action: (data: FormData) => Promise<void>;
}) {
  return (
    <Form action={action}>
      <FormControl
        label="Email"
        required
        renderInput={(props) => (
          <TextField {...props} name="email" type="email" />
        )}
      />
      <Button type="submit">Subscribe</Button>
    </Form>
  );
}
```

Aim the bundler's CSS at the browsers the styles are written for; [docs/references/styles.md](docs/references/styles.md) says how in Vite and Next.js. `@k8ordo/framework` does it for you.

## AI Agent Documentation

The docs ship inside the package, so an agent reads the version you installed. Point your agent at them from your project's `CLAUDE.md` or `AGENTS.md`:

```markdown
Build UI with `@k8ordo/ui`. Before writing a component or a page, read
`node_modules/@k8ordo/ui/docs/GUIDE.md`, and look props up in
`node_modules/@k8ordo/ui/docs/references/components.md`.
```

| What                | Where                                          |
| ------------------- | ---------------------------------------------- |
| Guide (entry point) | `node_modules/@k8ordo/ui/docs/GUIDE.md`        |
| Docs index for LLMs | `docs/llms.txt` · https://ordo.k8o.me/llms.txt |
| Design spec         | https://ordo.k8o.me/design.md                  |
| Props as JSON       | `@k8ordo/ui/props.json`                        |

## Component Categories

Every component, grouped by its folder in `src/components/`. Each links to its entry in [docs/references/components.md](docs/references/components.md).

<!-- generated:component-categories -->

### Buttons

- [Button](docs/references/components.md#button)
- [CopyButton](docs/references/components.md#copybutton)
- [IconButton](docs/references/components.md#iconbutton)
- [Toolbar](docs/references/components.md#toolbar)

### Navigation

- [Anchor](docs/references/components.md#anchor)
- [Breadcrumb](docs/references/components.md#breadcrumb)
- [Pagination](docs/references/components.md#pagination)
- [SideNav](docs/references/components.md#sidenav)
- [Stepper](docs/references/components.md#stepper)
- [TableOfContents](docs/references/components.md#tableofcontents)
- [Tabs](docs/references/components.md#tabs)

### Forms

- [Autocomplete](docs/references/components.md#autocomplete)
- [Calendar](docs/references/components.md#calendar)
- [Checkbox](docs/references/components.md#checkbox)
- [CheckboxCard](docs/references/components.md#checkboxcard)
- [CheckboxGroup](docs/references/components.md#checkboxgroup)
- [ColorPicker](docs/references/components.md#colorpicker)
- [Combobox](docs/references/components.md#combobox)
- [DatePicker](docs/references/components.md#datepicker)
- [FileField](docs/references/components.md#filefield)
- [Form](docs/references/components.md#form)
- [FormControl](docs/references/components.md#formcontrol)
- [NumberField](docs/references/components.md#numberfield)
- [PasswordInput](docs/references/components.md#passwordinput)
- [Radio](docs/references/components.md#radio)
- [RadioCard](docs/references/components.md#radiocard)
- [RangeSlider](docs/references/components.md#rangeslider)
- [Select](docs/references/components.md#select)
- [Slider](docs/references/components.md#slider)
- [Switch](docs/references/components.md#switch)
- [Textarea](docs/references/components.md#textarea)
- [TextField](docs/references/components.md#textfield)

### Data display

- [Accordion](docs/references/components.md#accordion)
- [Avatar](docs/references/components.md#avatar)
- [Badge](docs/references/components.md#badge)
- [Card](docs/references/components.md#card)
- [Carousel](docs/references/components.md#carousel)
- [Code](docs/references/components.md#code)
- [CodeBlock](docs/references/components.md#codeblock)
- [DataTable](docs/references/components.md#datatable)
- [Heading](docs/references/components.md#heading)
- [Kbd](docs/references/components.md#kbd)
- [Prose](docs/references/components.md#prose)
- [Table](docs/references/components.md#table)
- [Tree](docs/references/components.md#tree)

### Feedback

- [Alert](docs/references/components.md#alert)
- [Callout](docs/references/components.md#callout)
- [EmptyState](docs/references/components.md#emptystate)
- [Progress](docs/references/components.md#progress)
- [Skeleton](docs/references/components.md#skeleton)
- [Spinner](docs/references/components.md#spinner)
- [ToastProvider](docs/references/components.md#toastprovider)

### Overlays

- [CommandPalette](docs/references/components.md#commandpalette)
- [ContextMenu](docs/references/components.md#contextmenu)
- [Dialog](docs/references/components.md#dialog)
- [Drawer](docs/references/components.md#drawer)
- [DropdownMenu](docs/references/components.md#dropdownmenu)
- [ListBox](docs/references/components.md#listbox)
- [Popover](docs/references/components.md#popover)
- [Tooltip](docs/references/components.md#tooltip)

### Layout

- [Grid](docs/references/components.md#grid)
- [ResizablePanels](docs/references/components.md#resizablepanels)
- [Separator](docs/references/components.md#separator)
- [Stack](docs/references/components.md#stack)

### Icons

- [Icons](docs/references/components.md#icons) — decorative icons from `@k8ordo/ui/icons` (`XIcon`, `ChevronDownIcon`, …)

<!-- /generated:component-categories -->

## AI Chat Components

`@k8ordo/ui/ai` holds the parts of a chat UI, typed after the AI SDK's own shapes: **Conversation**, **Message**, **PromptInput**, **Reasoning**, **Suggestion**, **ToolInvocation**, **Attachment** and **Source**. **Response**, a streaming Markdown renderer, is in `@k8ordo/ui/ai/response` and needs `streamdown`. See [docs/references/ai-chat.md](docs/references/ai-chat.md).

## Generative UI

`@k8ordo/ui/catalog` describes the components for an LLM to compose, in no format in particular, and `@k8ordo/ui/catalog/render` draws what it wrote. The glue to json-render, OpenUI, A2UI, the AI SDK and MCP Apps lives in `examples/ui-integrations`, to copy. See [docs/references/generative-ui.md](docs/references/generative-ui.md).

## License

MIT License - see [LICENSE](https://github.com/k35o/k8ordo/blob/main/LICENSE) for details.
