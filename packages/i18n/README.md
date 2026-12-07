# @k8ordo/i18n

The locale axis of an application, owned. One locale set declares which
locales exist and which is the default, and derives the URL segment, the
params declaration of the `[locale]` route, negotiation from `navigator.languages`
or `Accept-Language`, and the static build's path list. Text is written in
the component that shows it — `text({ ja: 'ホーム', en: 'Home' })` — and
returns the variant for the locale of the render: the request on the
server, the URL in the browser. So the same line renders in a Server
Component and in a Client Component, there is no hook, and the browser
receives only the text its Client Components write. Under Next.js's App
Router, `@k8ordo/i18n/next` reads the `[locale]` of
`app/[locale]/layout.tsx`, with one `LocaleProvider` there. No text grammar: a value goes into a template literal, and plurals,
dates and numbers are `Intl`, drawn for the current locale by the set
(`locales.pluralRules()`, `locales.dateTimeFormat()`, …) — a date always in
that locale's time zone, so the server's HTML and the browser agree.

Like every [k8ordo](https://ordo.k8o.me) package it assumes React 19 and Server
Components, uses only what has reached Baseline newly available, and ships no
polyfills or legacy fallbacks.

- **Documentation**: https://ordo.k8o.me/i18n
- **Design guide**: [docs/GUIDE.md](docs/GUIDE.md) — shipped inside this package

## Installation

```bash
npm install @k8ordo/i18n
# or
pnpm add @k8ordo/i18n
```

## Peer Dependencies

<!-- peers -->

| Package         | Version | Required | Needed for                                          |
| --------------- | ------- | -------- | --------------------------------------------------- |
| `@k8ordo/field` | ^5.0.0  | yes      | the `[locale]` params declaration, `locales.params` |
| `react`         | ≥19.3.0 | yes      | reading the current locale                          |
| `next`          | ≥16.3.0 | optional | `@k8ordo/i18n/next`                                 |
| `@types/react`  | ≥19.3.0 | optional | the shipped type declarations                       |
| `typescript`    | ≥7.0.0  | optional | the shipped type declarations                       |

<!-- /peers -->

No schema library: `text()` takes a plain object of variants, and a locale
set is a list that checks membership itself. React is a peer because the current
locale is read where React renders: Next.js's `LocaleProvider` is a
component, and every environment's locale is looked up per React module
graph. `locales.params`
is plain data — the `field.object({ … })` declaration `@k8ordo/framework`
reads a route's params with, the locale one of the set's — and the framework
makes the locale it accepted the current one. On a server the current locale
rides on
`AsyncLocalStorage`, reached through `process.getBuiltinModule`, so a server
runtime has to provide that API; Node 24, which the framework modes require,
does.

## Quick Start

The locale set in its own module — each locale with the time zone its dates
are shown in and the direction its text runs in:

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

Every `text()` call is held to the set through `Register`. Under
`@k8ordo/framework` that is generated from the `locales` export of
`src/i18n.ts`, and there is nothing to write. Anywhere else, register it
once, beside the set:

```ts
// src/i18n.ts, outside @k8ordo/framework
import type { LocaleOf } from '@k8ordo/i18n';

declare module '@k8ordo/i18n' {
  interface Register {
    locale: LocaleOf<typeof locales>;
  }
}
```

Under `@k8ordo/framework` a `[locale]` directory is read with
`locales.params` with nothing written — `/fr/…` is a 404 — and the
framework makes the locale it accepts the locale of that render.

Text is written in the component that shows it, with a variant for every
locale, and the call is the same everywhere:

```tsx
// src/routes/[locale]/page.tsx — a Server Component
import { text } from '@k8ordo/i18n';

export default function Page() {
  return <h1>{text({ ja: 'ホーム', en: 'Home' })}</h1>;
}
```

```tsx
// src/components/toolbar.tsx — a Client Component, the same line
'use client';
import { text } from '@k8ordo/i18n';

export function Toolbar({ name }: { name: string }) {
  return (
    <button>
      {text({ ja: `こんにちは、${name}さん`, en: `Hello, ${name}` })}
    </button>
  );
}
```

Call `text()` inside a function that runs as the text is shown: at module
scope it runs once and keeps the locale current as the module loaded. What
it returns is a string or an element, which a Server Component hands to a
Client Component as any other prop.

`/` negotiates and redirects; `<html lang>` and a language switcher read
`locales.getLocale()`, and `<html dir>` its `locales.definitions[…].dir`; a static build's `src/routes/[locale]/paths.ts` returns `locales.all`. Links
stay the router's: `@k8ordo/framework`'s `href` spells `/:locale/…`
patterns without the locale, filling in the current one.

### Next.js

The root layout is `app/[locale]/layout.tsx`. It puts one `LocaleProvider`
from `@k8ordo/i18n/next` around `<body>`'s children; an async Server
Component and `generateMetadata` `await accept()` first, before anything
else; a Server Action runs its text inside `locales.run` with the locale the
page bound to it. The guide's "Next.js" section has the whole setup.

```tsx
// src/app/[locale]/news/page.tsx
import { text } from '@k8ordo/i18n';
import { accept } from '@k8ordo/i18n/next';

export default async function NewsPage() {
  await accept();
  const news = await loadNews();
  return <h1>{text({ ja: 'お知らせ', en: 'News' })}</h1>;
}
```

## AI Agent Documentation

The docs ship **inside the package**, so an agent always reads the exact
version you installed — there is no snapshot to copy or re-sync on upgrade.

Point your agent at them once by pasting this into your project's `CLAUDE.md` /
`AGENTS.md`:

```markdown
Use `@k8ordo/i18n` for locales and translated text. Before writing text
or touching a `[locale]` route, read `node_modules/@k8ordo/i18n/docs/GUIDE.md`.
The locale set is declared once with `defineLocales` as the `locales` export
of `src/i18n.ts`, and registered through `Register` — generated under
`@k8ordo/framework`, so never write it there; written once beside the set
elsewhere. Each piece of text is a `text({ ja, en })` call in the component
that shows it — never at module scope; text two components show is a
function that calls it — the same call in a Server and a Client Component.
Under Next.js,
an async Server Component and generateMetadata `await accept()` from
`@k8ordo/i18n/next` first. There is no hook and no text grammar, and no
provider but Next.js's one `LocaleProvider`: never pass the locale down as a
prop, put values into the variants as template literals, and format dates
and numbers with `locales.dateTimeFormat()` / `numberFormat()` /
`pluralRules()` (never a bare `Intl.DateTimeFormat` without the locale's
time zone).
```

What each surface gives an agent:

| Surface                    | Where                                          |
| -------------------------- | ---------------------------------------------- |
| Design guide (entry point) | `node_modules/@k8ordo/i18n/docs/GUIDE.md`      |
| Docs index for LLMs        | `docs/llms.txt` · https://ordo.k8o.me/llms.txt |
| Markdown twin on the web   | https://ordo.k8o.me/i18n/docs/GUIDE.md         |

## License

MIT License - see [LICENSE](https://github.com/k35o/k8ordo/blob/main/LICENSE) for details.
