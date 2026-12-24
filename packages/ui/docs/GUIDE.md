# @k8ordo/ui

React components drawn in one visual language: soft where you touch, precise where you read. Every component renders from a Server Component, works before JavaScript runs where the platform allows it, and is styled by semantic tokens that follow dark mode, high contrast and forced colors.

## Install

```bash
pnpm add @k8ordo/ui @k8ordo/field
```

It needs React 19.3 or later, and `@k8ordo/field`, which `@k8ordo/ui/catalog` declares its props with. `@k8ordo/i18n` (the components' wording in the current locale), `shiki` (`@k8ordo/ui/code-block`) and `streamdown` (`@k8ordo/ui/ai/response`) are optional, each for the entry that uses it.

Aim the bundler's CSS at the browsers the styles are written for, or Lightning CSS rewrites `light-dark()`, `:dir()` and `@scope` into rules that mean something else:

```ts title="vite.config.ts"
import { cssTarget } from '@k8ordo/ui/css-target';

export default defineConfig({
  build: { cssTarget },
});
```

`@k8ordo/framework` sets its own targets and needs neither. Next.js and `css.lightningcss.targets` are in [Styles](references/styles.md).

## Quick start

```ts title="src/main.tsx"
import '@k8ordo/ui/styles.css';
```

```tsx title="src/components/subscribe-form.tsx"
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

The form renders from a Server Component and submits before JavaScript runs. The label is tied to the field, the required mark is drawn, and while the action runs the button shows a spinner.

## Entry points

| Entry                     | Holds                                                                                          |
| ------------------------- | ---------------------------------------------------------------------------------------------- |
| `@k8ordo/ui/styles.css`   | The layer order, the tokens, a reset and the page-wide base. Import it once.                   |
| `@k8ordo/ui`              | The components, `ToastProvider`, `useToast` and the shared types.                              |
| `@k8ordo/ui/icons`        | The line icons, one module each, and `BaseIcon`.                                               |
| `@k8ordo/ui/i18n`         | `en`, `ja`, `registerMessages`.                                                                |
| `@k8ordo/ui/ai`           | The AI chat components. `Response` is in `@k8ordo/ui/ai/response`.                             |
| `@k8ordo/ui/code-block`   | `CodeBlock`, an async Server Component highlighted with shiki.                                 |
| `@k8ordo/ui/catalog`      | The generative-UI catalog, server-safe. Drawing it is `@k8ordo/ui/catalog/render`.             |
| `@k8ordo/ui/tokens`       | The tokens as a DTCG resolver document.                                                        |
| `@k8ordo/ui/tokens.css`   | The tokens and the `color-scheme` rules alone.                                                 |
| `@k8ordo/ui/tailwind.css` | In a Tailwind CSS 4 project, in place of `styles.css`, after Tailwind.                         |
| `@k8ordo/ui/css-target`   | `cssTarget` and `lightningcssTargets`, the browsers the CSS is written for, for a Vite config. |
| `@k8ordo/ui/testing`      | `resetMessages`.                                                                               |

## Rules

- Load `styles.css` once. Each component imports its own CSS, so a page loads only what it uses.
- Components take no `className` and no `style`. Change how they look through the tokens, and style the element around one.
- A framework's link component goes in through `renderAnchor`, which hands it everything the component would put on its own `<a>`.
- Dark mode follows the OS setting on its own. `data-color-scheme="light"` or `"dark"` on an element pins its scheme, there and below. The library never writes the attribute; `@k8ordo/color-scheme` writes it on `<html>`. A site that is light only sets `:root { color-scheme: light }` in its own CSS.
- A value one action settles changes through `changeAction(next)`, run in a transition. A value that streams while the user types or drags reports through `onChange`.
- A value or an open state is controlled or uncontrolled, never both: pass `value` (or `checked`, `selectedId`, `isOpen`) or `defaultValue` (`defaultChecked`, `defaultSelectedId`, `defaultOpen`), and the types refuse the two together.
- Uncontrolled fields keep their values in the DOM, so a form reset and `@k8ordo/form` hear every change.
- Wording is Japanese until the application defines a locale set with `@k8ordo/i18n`. A wording prop on a component wins over any dictionary.
- Test in a real browser. The components call `ResizeObserver`, `matchMedia`, `showModal` and the Popover API directly, and throw under jsdom.

## What it does not own

- Pinning the scheme on `<html>`: `@k8ordo/color-scheme`, or whatever writes `data-color-scheme`.
- The locale: `@k8ordo/i18n`.
- Where a value lives: `@k8ordo/state`. Every value but `FileField`'s is controllable, and `DataTable` is fully controlled.
- Deriving and checking a form's fields: `@k8ordo/form`. Every field takes a field's `props` from `form.fields`, spread as it is.
- Routing and which link is current: the application's router, through `renderAnchor` and `current`.
- Fonts: the application loads and sets its own.
- Sorting, filtering and paging data, keyboard shortcuts, and logos.
- The glue to json-render, OpenUI, A2UI, the AI SDK and MCP Apps: copies in `examples/ui-integrations`.

## Reference

- [Styles](references/styles.md): the stylesheets, layers, CSS targets, tokens, Tailwind CSS 4, dark mode and printing
- [Components](references/components.md): every component, its props, render props, and the wording keys (the props and the keys as JSON: `docs/props.generated.json`)
- [Wording](references/wording.md): the components' words in the current locale, and `registerMessages`
- [Design](references/design.md): the design direction, aesthetic rules, component usage and anti-patterns
- [Color](references/color.md): the color tokens, contrast, high contrast and forced colors
- [Typography](references/typography.md): the type scale, `Prose` and vertical writing
- [Spacing and layout](references/spatial-design.md): spacing, radii, shadows and page structure
- [Interaction](references/interaction-design.md): states, motion and focus
- [Types](references/types.md): the shared types
- [AI chat](references/ai-chat.md): the chat components and the streaming `Response`
- [Generative UI](references/generative-ui.md): the catalog an LLM composes UIs from
- [Testing](references/testing.md): testing in a real browser, and `resetMessages`
