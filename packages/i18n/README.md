# @k8ordo/i18n

Text, dates and numbers for React in the language the URL names, the same on the server and in the browser.

Declare the locales once with `defineLocales`, and write each text where it is shown with `text({ ja, en })`. A text missing a locale does not compile, the browser receives only the text its Client Components write, and a date is always written in its locale's own time zone, so the server's HTML and the hydrated page agree. There is no hook and no provider: on a server the locale comes from the request, and in the browser from the URL.

Like every [k8ordo](https://ordo.k8o.me) package it assumes React 19 and Server Components, uses only what has reached Baseline newly available, and ships no polyfills.

- Documentation: https://ordo.k8o.me/i18n
- Reference: [docs/GUIDE.md](docs/GUIDE.md), shipped inside this package

## Installation

```bash
pnpm add @k8ordo/i18n @k8ordo/field
```

## Peer Dependencies

<!-- peers -->

| Package         | Version | Required | Needed for                                                  |
| --------------- | ------- | -------- | ----------------------------------------------------------- |
| `@k8ordo/field` | ^5.0.0  | yes      | the `[locale]` params declaration, `locales.params`         |
| `react`         | ≥19.3.0 | yes      | reading the current locale                                  |
| `next`          | ≥16.3.0 | optional | `@k8ordo/i18n/next` (`next/root-params`, `next/navigation`) |
| `@types/react`  | ≥19.3.0 | optional | the shipped type declarations                               |
| `typescript`    | ≥7.0.0  | optional | the shipped type declarations                               |

<!-- /peers -->

## Quick Start

```ts
// src/i18n.ts
import { defineLocales } from '@k8ordo/i18n';

export const locales = defineLocales({
  locales: {
    ja: { timeZone: 'Asia/Tokyo', dir: 'ltr' },
    en: { timeZone: 'UTC', dir: 'ltr' },
  },
});
```

```tsx
// src/routes/[locale]/page.tsx
import { text } from '@k8ordo/i18n';

export default function Page() {
  return <h1>{text({ ja: 'ホーム', en: 'Home' })}</h1>;
}
```

Under `@k8ordo/framework`, this page renders ホーム on `/ja` and Home on `/en`, and the framework generates the types that hold every `text()` call to the set. Next.js reads the locale through `@k8ordo/i18n/next`.

## AI Agent Documentation

The docs ship inside the package, so an agent reads the version you installed. Point your agent at them from your project's `CLAUDE.md` or `AGENTS.md`:

```markdown
Write every text the visitor sees as a `text({ ja, en })` call from
`@k8ordo/i18n`, in the component that shows it, never at module scope.
Before adding a locale, a text or a date format, read
`node_modules/@k8ordo/i18n/docs/GUIDE.md`.
```

| What                 | Where                                          |
| -------------------- | ---------------------------------------------- |
| Guide (entry point)  | `node_modules/@k8ordo/i18n/docs/GUIDE.md`      |
| Docs index for LLMs  | `docs/llms.txt` · https://ordo.k8o.me/llms.txt |
| Reference on the web | https://ordo.k8o.me/i18n/reference             |

## License

MIT License - see [LICENSE](https://github.com/k35o/k8ordo/blob/main/LICENSE) for details.
