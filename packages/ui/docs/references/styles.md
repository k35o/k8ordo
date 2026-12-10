# Styles

How the stylesheets arrive, the tokens, Tailwind CSS 4, dark mode and printing.

## Stylesheets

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

In Next.js, set `browserslist` in `package.json`:

```json
{
  "browserslist": [
    "chrome >= 146",
    "edge >= 146",
    "firefox >= 151",
    "safari >= 26"
  ]
}
```

A k8ordo application sets neither: `@k8ordo/framework` aims its build at the
browsers Baseline has newly available unless the config sets its own
targets.

Components take no `className`. To change how one looks, change the tokens. A
link component of your own (a framework's `<Link>`) goes in through
`renderAnchor`, which hands you the component's `className` to keep.

## Tokens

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

## Tailwind CSS 4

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

## Page-wide styles

Note that `styles.css` applies base styles document-wide. On top of the reset
(headings, lists, and margins), it unsets bold on `b` / `strong` and italics on
`i` / `em`, and sets `body` typography defaults (`font-size`,
`overflow-wrap: anywhere`, `scrollbar-gutter: stable`, …). Adding it to an
existing app restyles more than the library's own components. Wrap rendered
Markdown or MDX in `Prose` to get the typesetting of body text back inside it —
see [Typography](typography.md#long-form-text-prose).

## Dark mode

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

## Printing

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
