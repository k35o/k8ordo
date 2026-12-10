# Next.js

`@k8ordo/i18n/next` reads the locale from the App Router's root `[locale]` param.

## Setup

It needs Next.js 16.3 or later. The root layout is `src/app/[locale]/layout.tsx`, with no `src/app/layout.tsx`.

```ts title="src/i18n.ts"
import { defineLocales } from '@k8ordo/i18n';
import type { LocaleOf } from '@k8ordo/i18n';

export const locales = defineLocales({
  locales: {
    ja: { timeZone: 'Asia/Tokyo', dir: 'ltr' },
    en: { timeZone: 'UTC', dir: 'ltr' },
  },
});

declare module '@k8ordo/i18n' {
  interface Register {
    locale: LocaleOf<typeof locales>;
  }
}
```

```tsx title="src/app/[locale]/layout.tsx"
import { LocaleProvider } from '@k8ordo/i18n/next';
import type { ReactNode } from 'react';

import { Providers } from '../../components/providers';
import { locales } from '../../i18n';

export const generateStaticParams = () =>
  locales.all.map((locale) => ({ locale }));

export default function Layout({ children }: { children: ReactNode }) {
  const locale = locales.getLocale();
  return (
    <html dir={locales.definitions[locale].dir} lang={locale}>
      <body>
        <LocaleProvider>
          <Providers>{children}</Providers>
        </LocaleProvider>
      </body>
    </html>
  );
}
```

`Providers` is a `'use client'` module that imports `src/i18n.ts`, so the set is defined in the browser.

## `LocaleProvider`

```tsx
function LocaleProvider(props: { children: ReactNode }): Promise<JSX.Element>;
```

A Server Component that hands the locale to the page's Client Components. Place it once, around `<body>`'s children in `src/app/[locale]/layout.tsx`. Next.js renders a layout and its page side by side, so the page's Client Components cannot read the layout's `[locale]` any other way.

## `accept`

```ts
function accept(): Promise<void>;
```

Reads the root `[locale]` param for the request.

### Behavior

- An async Server Component and `generateMetadata` `await accept()` first, before anything else. React does not allow reading the param after an `await`, so `accept()` reads it once for the request.
- A synchronous Server Component and a Client Component call nothing.
- A Server Action or a Route Handler runs its text inside `locales.run(locale, …)`.
- A `[locale]` the set does not have calls `notFound()`.

### Errors

- `text: read after an await — an async Server Component or generateMetadata awaits accept() first, before anything else`.
- `text: the root layout has no [locale] segment — it has to be app/[locale]/layout.tsx`, or the same starting with `accept:` or `LocaleProvider:` when one of them reads it first.
- `accept: not inside a Server Component render — a Server Action or a Route Handler runs its text inside locales.run(locale, …)` (a rejected promise).
- Imported into a Client Component, `accept` throws `accept: a Server Component API — a Client Component reads the locale with no call`, and `LocaleProvider` throws `LocaleProvider: a Server Component — render it from app/[locale]/layout.tsx`.

## Choosing a locale on `/`

```ts title="src/proxy.ts"
import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

import { locales } from './i18n';

export function proxy(request: NextRequest) {
  return NextResponse.redirect(
    new URL(`/${locales.negotiateRequest(request)}`, request.nextUrl),
  );
}

export const config = { matcher: '/' };
```
