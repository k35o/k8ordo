# Disable comments

Every rule is always on. A comment in the stylesheet silences one where a line has a reason.

## `css-modules-disable-next-line`

```css
.logo {
  /* css-modules-disable-next-line tokens/color -- the brand mark is always white */
  color: #fff;
}
```

Silences the rules it names for the rule, at-rule or declaration that starts on the next line.

### Behavior

- Name one or more rules, separated by commas or spaces, then the reason after `--`. Both are required.
- Above a rule, it does not reach the declarations inside.
- It works the same in the stylesheets of the global CSS.
- `baseline` takes this form only, so that each use keeps its own reason.

## `css-modules-disable`

```css
/* css-modules-disable pure/global -- the date picker renders its own markup */
.calendar :global(.rdp-day) {
  border-radius: var(--radius-md);
}
```

Silences the rules it names in the whole file.

### Behavior

- It goes before the first rule, at-rule or declaration. Only comments may come before it.
- `usage/unused-module` and `usage/unanalyzable` take this form only, written in the stylesheet. A module whose `usage/unanalyzable` is disabled counts every class as used.

## `invalid-disable`

Reports a comment that cannot be followed, which silences nothing, and a comment that has nothing to silence. It cannot be disabled.

### Messages

```text
a disable comment needs a reason: add " -- <why>" after the rule names
```

```text
a disable comment must name the rules it disables, such as tokens/color
```

```text
unknown rule "pure/selecter"
```

```text
unknown directive "css-modules-ignore"; write css-modules-disable-next-line or css-modules-disable
```

```text
tokens/color is disabled, but nothing on the next line reports it
```

The comment was left behind after a fix, is a blank line away from its target, or names another rule than the one reported there. The file-wide form says `but nothing reports it for this file`.

```text
usage/unused-module can only be disabled file-wide: write css-modules-disable at the top of the file
```

```text
baseline can only be disabled on the next line: write css-modules-disable-next-line above each one, with its own reason
```

```text
a file-wide disable comment must come before the first rule, at-rule or declaration
```

```text
syntax cannot be disabled: the bundlers cannot read the stylesheet either
```

`syntax`, `invalid-composes` and `invalid-disable` cannot be disabled.
