# Rules

What each rule reports and how to fix it. The rules about design tokens are in [Tokens](tokens.md). Every rule is always on, for every module; a [disable comment](disable-comments.md) silences one where a line has a reason.

## `usage/unused-class`

Reports a class no source of the project uses.

```text
src/card.module.css:6:1 error usage/unused-class: .titel is never used
```

### Behavior

- Usage is read through TypeScript's checker, not from text: default, namespace and named imports, destructuring, re-exports through any number of modules, tsconfig `paths` and package `imports` all count.
- `styles[variant]` uses the classes its type allows: with `variant: 'primary' | 'secondary'`, those two.
- ``styles[`size-${x}`]`` with `x: string` uses every class with that prefix and suffix.
- A class another one composes is used when the class that composes it is.
- Only classes are reported. An id, a keyframe and a view-transition class are in the type and never reported as unused.

## `usage/unused-module`

Reports a CSS Module no source of the project imports. It takes the file-wide disable comment only.

```text
src/legacy.module.css:1:1 error usage/unused-module: src/legacy.module.css is never imported
```

## `usage/unanalyzable`

Reports, in the source, a use of a module that hides which classes it uses. `usage/unused-class` is then not reported for that module.

```text
src/badge.tsx:4:40 error usage/unanalyzable: a class is accessed dynamically here, so usage of src/badge.module.css cannot be determined
```

### Reports

- An index whose type is not a union of string literals: `styles[name]` with `name: string`.
- The module object passed on as a value: `<Child classes={styles} />`, `{ ...styles }`, a rest pattern.
- An `export *` of it, and a dynamic `import()` that is not bound to a name.

### Fix

Give the index a union type, or pass the class names instead of the object. Where the name comes from outside the code, disable the rule in the stylesheet:

```css
/* css-modules-disable usage/unanalyzable -- the tone comes from the API */
```

## `pure/selector`

Reports a selector without a local class, such as `a`, `:root` or `[data-state]`. It styles the whole page while the module is loaded.

- A nested rule is pure through the rule it is nested in: `.card { &:hover {} }` passes.
- A selector made global is reported as `pure/global` only, and one whose only local name is an id as `pure/id` only.

## `pure/subject`

Reports a selector whose subject, the element it styles, has no local class: `.list a`, `.list > *`, `.list :not(.item)`.

Give the element a class of its own, and space children with `gap` on the parent. For markup the component does not write, use [`@scope`](#markup-without-classes).

## `pure/global`

Reports `:global` in any form, and `@keyframes :global(name)`, except [inside an `@scope (&)`](#markup-without-classes). A mode switches by overriding tokens in the global CSS, not by a module that looks outside itself.

## `pure/id`

Reports an id selector: its specificity defeats overrides from outside the component. Use a class.

## `pure/important`

Reports `!important`, which defeats overrides from outside the component and reverses the order of `@layer`.

## `pure/at-rule`

Reports `@font-face`, `@property`, `@import`, `@counter-style`, `@page`, `@font-palette-values`, `@font-feature-values`, `@namespace`, `@view-transition` and `@color-profile`. They act on the whole document, but only while the module is loaded. Move them to the global CSS.

## `pure/value`

Reports `@value`, which is not CSS: lightningcss ignores it, and its names bypass the token rules. Use a custom property.

## `pure/scope`

Reports an `@scope` that does not match what it says:

- `:scope` in an `@scope` nested in a rule. lightningcss rewrites it to `& :scope`, which matches nothing; write `&`.
- A root that repeats the rule it is nested in: `.prose { @scope (.prose) {} }` is rooted at a `.prose` inside `.prose`.

### Markup without classes

Inside an `@scope` rooted at a local class, any element may be the subject. This is for a component that styles HTML it does not write, such as rendered Markdown. Nest the `@scope` in the rule of the root class and name that rule with `&`:

```css
.prose {
  @scope (&) {
    h2 {
      font-size: var(--font-size-xl);
    }
    & > :first-child {
      margin-block-start: 0;
    }
  }
}
```

- Classes that markup carries, such as the lines of a syntax highlighter, are named with `:global` there: `.code { @scope (&) { :global(.line) {} } }`. `pure/global` still reports a `:global` that could match outside the root: before `&`, in its compound, after `& +`, in the argument of another pseudo-class, and in the prelude's root selector.
- An `@scope` without a root selector is rooted at the parent of the stylesheet's `<style>` or `<link>`, also when it is nested in a rule, so its selectors need a local class like any other.
- A top-level `@scope (.prose) { p {} }` is reported as `pure/selector`: bundlers do not count its root.
- lightningcss builds `@scope (&)`, and `postcss-modules`, the default of Vite, fails on it. Set `css: { transformer: 'lightningcss' }`, or root the `@scope` at a local class of the markup inside the rule.

## `baseline`

Reports CSS that is not Baseline newly available: what one of the core browsers (Chrome, Edge, Firefox or Safari, on the desktop or the phone) does not ship. The global CSS of the project is held to it too.

```text
src/code.module.css:32:3 error baseline: the property forced-color-adjust has limited availability, not in Safari, Safari on iOS (web-features: forced-colors)
```

### Reports

- A property, a keyword of its value, a function, a unit, a pseudo-class, a pseudo-element, nesting with `&`, and an at-rule with what its prelude reads: media features, range syntax, `style()` and `scroll-state()`, and the descriptors of `@font-face`.
- Each is judged by its own status in `web-features`, not by the feature it belongs to: `text-wrap: balance` may pass while `text-wrap: pretty` is reported.
- A use inside `@supports` is reported too.

### Leaves

- What `web-features` does not map, such as a prefixed property.
- `cursor`, which a device without a pointer has no use for.
- A word in the value of a custom property, which names no property. Functions and units there are judged.

### Fix

Write what every core browser ships. Where a page uses a feature some of them lack, knowing what those browsers do without it, disable the rule on that line with the reason. When they all ship it already, update `web-features`.

## `syntax`

Reports a CSS Module that does not parse, and a selector browsers refuse. It cannot be disabled.

```text
src/card.module.css:1:1 error syntax: Unclosed block
```

## `invalid-composes`

Reports `composes` anywhere but in a top-level rule whose selector is a single local class, which lightningcss refuses to build. It cannot be disabled.

```text
src/card.module.css:9:3 error invalid-composes: composes is only allowed in a top-level rule whose selector is a single local class
```
