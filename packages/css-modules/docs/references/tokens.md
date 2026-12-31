# Tokens

How the design tokens are found, and what a module is held to.

## Global CSS

The global CSS of a [project](check.md#projects) is the stylesheets its sources import for their side effects:

```ts title="src/routes/layout.tsx"
import '../globals.css';
```

### Behavior

- When the sources import none, it is `@k8ordo/ui/styles.css`, as long as the application installs `@k8ordo/ui`. When there is neither, no value is held to tokens.
- The imports are read in the order TypeScript lists the sources. Where two stylesheets declare the same token, the last one read gives its value.
- `@import` is followed where it stands, and each stylesheet is read once. An `@import` of a URL is left out.
- These are no global CSS: a CSS Module, an import that takes a name (`import css from './a.css'`), a dynamic `import()`, a specifier with a query (`./a.css?raw`) and a `virtual:` one.
- A stylesheet inside the project and outside `node_modules` is checked like a module, except that it declares tokens, sets them in modes and may use internal names. The `pure/*` rules do not apply to it. Any other is only read.
- An at-rule that is not CSS, such as Tailwind's `@theme` or `@utility`, is skipped with everything in it: it declares no tokens and is not checked.

### Tokens and modes

A token is a custom property declared in a `:root` rule (also `:root, :host`), at the top level or in an `@layer`, or registered with `@property`:

```css title="src/globals.css"
:root {
  --gray-900: oklch(0.25 0.002 235);
  --gray-50: oklch(0.975 0.001 235);
  --color-fg-base: var(--gray-900);
  --spacing: 0.25rem;
}

.dark {
  --color-fg-base: var(--gray-50);
}
```

- Its prefix is its category: `--color` and `--color-*` are color tokens, `--spacing` and `--spacing-*` spacing tokens.
- A category is restricted once the global CSS declares a token of it. The others are not checked.
- A name without the prefix of a category, such as `--gray-900`, is internal: the global CSS builds tokens from it, and a module does not use it.
- Every other place that sets a custom property is a mode: `.dark`, `[data-theme]`, a `:root` inside `@media`, a stylesheet imported under a condition. A mode may only override a name `:root` declares.

## `tokens/<category>`

Reports a value of a restricted category that is not made of its tokens.

```text
src/card.module.css:3:12 error tokens/spacing: 13px is a raw value for spacing; use var(--spacing), alone or multiplied in calc()
```

### Passes

- `var()` of a token of the category, alone or inside `calc()`, `min()`, `clamp()` and the other math functions, where plain numbers are factors: `calc(var(--spacing) * 4)`.
- A color made of color tokens: `light-dark()`, `color-mix()`, `contrast-color()` and relative colors such as `oklch(from var(--color-fg-base) l c h / 0.5)`.
- The keywords of the category, the CSS-wide keywords, zero in any unit, and `env()`.
- A value css-tree cannot parse, which cannot be judged.

### Reports

- A raw value: a color by name, hex or channels, a length in any unit, a number, a time, an easing, a font family, and a keyword that stands for one (`bold`, `large`, `ease-out`).
- `var()` of a custom property that is not a token of the category.
- A raw value in the fallback of a `var()`: `var(--color-fg-base, red)`.
- A length next to a token: `calc(var(--spacing) + 3px)`.

### Categories

| Category         | Properties                                                                                                           | Keywords                      |
| ---------------- | -------------------------------------------------------------------------------------------------------------------- | ----------------------------- |
| `color`          | Every color property, and the colors in `background`, `border`, `outline`, `box-shadow`, `text-shadow` and gradients | `currentColor`, `transparent` |
| `spacing`        | `margin`, `padding`, `scroll-margin`, `scroll-padding`, `inset`, `top` and the other sides, `gap`                    | `auto`, `normal`              |
| `radius`         | `border-radius` and its corners                                                                                      |                               |
| `shadow`         | `box-shadow`, `text-shadow`: each shadow is one `var()`                                                              | `none`                        |
| `font-family`    | `font-family` and the families in `font`: each family is one `var()`                                                 |                               |
| `font-size`      | `font-size` and the size in `font`                                                                                   |                               |
| `font-weight`    | `font-weight` and the weight in `font`                                                                               | `normal`                      |
| `line-height`    | `line-height` and the line height in `font`                                                                          | `normal`                      |
| `letter-spacing` | `letter-spacing`                                                                                                     | `normal`                      |
| `z-index`        | `z-index`                                                                                                            | `auto`                        |
| `duration`       | The durations and delays of transitions and animations, also in `transition` and `animation`                         | `auto`                        |
| `easing`         | The timing functions of transitions and animations, also in `transition` and `animation`                             | `linear`                      |
| `breakpoint`     | None: the widths in `@media` (see [`tokens/breakpoint`](#tokensbreakpoint))                                          |                               |

- A percentage passes in `spacing` and `radius`, where it is relative to the box. Under `font-size`, `font-weight`, `line-height`, `letter-spacing`, `z-index` and `duration` it is a raw value.
- `width`, `height`, `flex-basis`, grid tracks and border widths belong to no category: they are dimensions of a layout, not steps on a scale.
- Once `shadow` is restricted, it owns `box-shadow` and `text-shadow`, and `color` no longer looks inside them.
- In a shorthand, a `var()` that is no color token is taken for the color when nothing else in its layer is one. Write the longhand when it is something else: `background-image: var(--hero)`.
- In `transition` and `animation`, a `var()` may be a time, an easing or a name, so it is not checked. Write `transition-duration` and `transition-timing-function` to have it checked.
- The descriptors of `@font-face`, `@page`, `@property` and the other global at-rules are not checked.

## `tokens/breakpoint`

Reports a width in `@media` that is no breakpoint. A media query cannot use `var()`, so its widths are compared with the values of the `--breakpoint-*` tokens.

```text
src/nav.module.css:4:20 error tokens/breakpoint: 768px is not a breakpoint; the breakpoints are 40rem (--breakpoint-sm), 48rem (--breakpoint-md), 64rem (--breakpoint-lg)
```

### Behavior

- `width`, `min-width` and `max-width` are compared, in range syntax too. The direction is free, and zero passes. Write `width < 48rem` for the range below a breakpoint, not `max-width: 47.99rem`.
- Units are not converted: `768px` is not `48rem`, since `rem` follows the font size the browser is set to in a media query and `px` does not.
- `height` and the other media features, and `@container`, are not compared.
- In the global CSS, a breakpoint token whose value is not one length is reported.

## `tokens/unknown`

Reports a name with the prefix of a restricted category that the global CSS does not declare, in any property and in the value of a custom property.

```text
src/card.module.css:2:10 error tokens/unknown: --color-fg-bsae is not defined in the global CSS; did you mean --color-fg-base?
```

It also reads the style queries of `@container`:

- A name is reported when neither the global CSS nor the stylesheet declares it and it is within two edits of one of theirs. A name unlike any declared one is left, since markup can set any custom property in a `style` attribute.
- In `style(--writing: vertical)`, a keyword is reported when the global CSS gives the name keywords only, and never this one.

## `tokens/internal`

Reports a module that uses a name of the global CSS without the prefix of a category.

```text
src/card.module.css:4:10 error tokens/internal: --gray-900 is internal to the global CSS; use a token with a category prefix
```

A style query may read one.

## `tokens/declaration`

Reports a module that declares a custom property under the name of a token or of an internal name, and a mode of the global CSS that declares a name `:root` does not.

```text
src/globals.css:5:3 error tokens/declaration: --color-fg-loud is not declared at :root; a mode can only override a token, so declare the token in a :root rule
```

A module may declare any other custom property, with any value. Using it in a property of a restricted category is what gets reported.
