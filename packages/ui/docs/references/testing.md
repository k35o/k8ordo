# Testing

Testing an application that uses the components.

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
