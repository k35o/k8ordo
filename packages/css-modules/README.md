# @k8ordo/css-modules

Types for CSS Modules, and a check that holds them to the design tokens and to Baseline, with no configuration.

A CSS Module fails in silence. `styles.titel` is `undefined`, `var(--color-fg-bsae)` paints nothing, a class stays long after its last use, and a property one browser lacks is found by the person using that browser. With this package TypeScript reads each `.module.css` as an object of its classes, and one command reports the rest. It finds the modules through `tsconfig.json` and the tokens through the stylesheets the sources import, or `@k8ordo/ui`'s, so there is no configuration file to write.

It is one of the [k8ordo](https://ordo.k8o.me) packages. It transforms nothing, so it works beside any bundler that builds CSS Modules.

- Documentation: https://ordo.k8o.me/css-modules
- Reference: [docs/GUIDE.md](docs/GUIDE.md), shipped inside this package

## Installation

```bash
pnpm add -D @k8ordo/css-modules typescript web-features
```

## Peer Dependencies

<!-- peers -->

| Package        | Version | Required | Needed for                                             |
| -------------- | ------- | -------- | ------------------------------------------------------ |
| `typescript`   | ≥7.1.2  | yes      | the types, and reading how the sources use the classes |
| `web-features` | ≥3.50.0 | yes      | the `baseline` rule                                    |

<!-- /peers -->

## Quick Start

```json
// tsconfig.json
{
  "include": ["src"],
  "contentMappers": [{ "package": "@k8ordo/css-modules" }]
}
```

```json
// package.json
{
  "scripts": {
    "typecheck": "tsc --noEmit --runExternalCode",
    "check:css": "css-modules check"
  }
}
```

```text
src/card.module.css:2:10 error tokens/unknown: --color-fg-bsae is not defined in the global CSS; did you mean --color-fg-base?
src/card.module.css:3:12 error tokens/spacing: 13px is a raw value for spacing; use a --spacing-* token, or var(--spacing), alone or multiplied in calc()
src/card.module.css:6:1 error usage/unused-class: .titel is never used
```

| Rules      | What they report                                                              |
| ---------- | ----------------------------------------------------------------------------- |
| `tokens/*` | A raw value where a design token goes, and a token that does not exist        |
| `usage/*`  | A class or a module nothing uses                                              |
| `pure/*`   | A selector or an at-rule that reaches outside the module, an id, `!important` |
| `baseline` | CSS that a core browser does not ship                                         |

Every rule is always on. A comment silences one on a line that has a reason:

```css
/* css-modules-disable-next-line tokens/color -- the brand mark is always white */
```

## AI Agent Documentation

The docs ship inside the package, so an agent reads the version you installed. Point your agent at them from your project's `CLAUDE.md` or `AGENTS.md`:

```markdown
CSS Modules are checked by `css-modules check`. When it reports a rule, read
`node_modules/@k8ordo/css-modules/docs/references/`.
```

| What                 | Where                                            |
| -------------------- | ------------------------------------------------ |
| Guide (entry point)  | `node_modules/@k8ordo/css-modules/docs/GUIDE.md` |
| Docs index for LLMs  | `docs/llms.txt` · https://ordo.k8o.me/llms.txt   |
| Reference on the web | https://ordo.k8o.me/css-modules/reference        |

## License

MIT License - see [LICENSE](https://github.com/k35o/k8ordo/blob/main/LICENSE) for details.
