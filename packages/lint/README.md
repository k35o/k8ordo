# @k8ordo/lint

Oxlint rules for what an application writes with the `@k8ordo/*` packages and no type can refuse.

React types `href` as `string`, so `<a href="/prodcuts">` compiles, and the route table that checks every `href('/products')` never sees it. A `text()` called at module scope runs once, as its module loads, and keeps that locale on every page after. And no type says whether every core browser ships `EyeDropper` or `<input type="color">`, though the family builds for the browsers that ship Baseline newly available. These rules find all three in the source, as `vp lint` runs.

It is one of the [k8ordo](https://ordo.k8o.me) packages. It has no dependencies, and runs in the oxlint Vite+ bundles. The `baseline` preset reads Baseline from `web-features`, which you install beside it.

- Documentation: https://ordo.k8o.me/lint
- Reference: [docs/GUIDE.md](docs/GUIDE.md), shipped inside this package

## Installation

```bash
pnpm add -D @k8ordo/lint
```

## Peer Dependencies

<!-- peers -->

| Package        | Version | Required | Needed for                     |
| -------------- | ------- | -------- | ------------------------------ |
| `typescript`   | ≥7.0.0  | optional | the shipped type declarations  |
| `vite-plus`    | ≥1.9.0  | yes      | the oxlint that runs the rules |
| `web-features` | ≥3.50.0 | optional | the `baseline` preset          |

<!-- /peers -->

## Quick Start

```ts
// vite.config.ts
import { baseline, i18n, router } from '@k8ordo/lint';
import { defineConfig } from 'vite-plus';

export default defineConfig({
  lint: {
    extends: [baseline, router, i18n],
  },
});
```

| Preset     | Rules                            | For an application that uses |
| ---------- | -------------------------------- | ---------------------------- |
| `baseline` | `k8ordo/no-limited-availability` | any `@k8ordo/*` package      |
| `router`   | `k8ordo/no-literal-path`         | `@k8ordo/router`             |
| `i18n`     | `k8ordo/no-module-level-text`    | `@k8ordo/i18n`               |

A path the rule reports is built with `href()` when it is in the route table, and wrapped in `withBase()` when it is not.

## AI Agent Documentation

The docs ship inside the package, so an agent reads the version you installed. Point your agent at them from your project's `CLAUDE.md` or `AGENTS.md`:

```markdown
Lint with `@k8ordo/lint`. When a `k8ordo/…` rule reports something, read
`node_modules/@k8ordo/lint/docs/references/rules.md`.
```

| What                 | Where                                          |
| -------------------- | ---------------------------------------------- |
| Guide (entry point)  | `node_modules/@k8ordo/lint/docs/GUIDE.md`      |
| Docs index for LLMs  | `docs/llms.txt` · https://ordo.k8o.me/llms.txt |
| Reference on the web | https://ordo.k8o.me/lint/reference             |

## License

MIT License - see [LICENSE](https://github.com/k35o/k8ordo/blob/main/LICENSE) for details.
