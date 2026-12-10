# @k8ordo/i18n

Text, dates and numbers for React in the language the URL names, the same on the server and in the browser. The locales are declared once with `defineLocales`, each text is written where it is shown with `text({ ja, en })`, and a text missing a locale does not compile.

## Install

```bash
pnpm add @k8ordo/i18n @k8ordo/field
```

It needs React 19.3 or later. On a server, the current locale rides on `AsyncLocalStorage`, reached through `process.getBuiltinModule('node:async_hooks')`.

No other package requires it. With it, the built-in words of `@k8ordo/ui` and `@k8ordo/form` follow the current locale; without it, they are Japanese.

## Quick start

```ts title="src/i18n.ts"
import { defineLocales } from '@k8ordo/i18n';

export const locales = defineLocales({
  locales: {
    ja: { timeZone: 'Asia/Tokyo', dir: 'ltr' },
    en: { timeZone: 'UTC', dir: 'ltr' },
  },
});
```

```tsx title="src/routes/[locale]/page.tsx"
import { text } from '@k8ordo/i18n';

export default function Page() {
  return <h1>{text({ ja: 'ホーム', en: 'Home' })}</h1>;
}
```

```tsx title="src/components/greeting.tsx"
import { text } from '@k8ordo/i18n';

export function Greeting({ name }: { name: string }) {
  return (
    <p>
      {text({
        ja: `こんにちは、${name}さん`,
        en: `Hello, ${name}`,
      })}
    </p>
  );
}
```

Under `@k8ordo/framework`, `/ja` shows ホーム, `/en` shows Home, and `/fr` is a 404. The framework reads `src/i18n.ts`, generates the `Register` that types every `text()` call, and makes the `[locale]` segment the current locale. The same call works in a Client Component.

Outside the framework, register the set's type yourself, import `src/i18n.ts` before any `text()` call on both sides, and run server work inside `locales.run(locale, …)`. See [Current locale](references/current-locale.md) and [Text](references/text.md).

## Rules

- One locale set per application, in a module the server and the browser both import, defined before any `text()` call. The last set defined is the one every call reads.
- A text is written in the component that shows it, one call per piece. A variant is a string or one React element, and a value goes in through a template literal.
- Call `text()` inside a function that runs as the text is shown. At module scope it runs once and keeps the locale current as the module loaded, so data there holds `() => text(…)`. `@k8ordo/lint`'s `i18n` preset reports a call there.
- What `text()` returns crosses from a Server Component to a Client Component as a prop. A `() => text(…)` does not, so call it where it is read.
- There is no hook, and no provider outside `@k8ordo/i18n/next`. On a server the locale comes from the request; in the browser, from the URL's first segment.
- A mistake in the code is refused by name: a tag that is not BCP 47, an unknown time zone, a missing variant, an unregistered `Register`, `run` in the browser. A visitor's data is salvaged: an unknown URL segment, a stale choice or an odd `Accept-Language` gives the default.
- A date is always written in its locale's own time zone, so the server's HTML and the hydrated text agree.

## What it does not own

- Routes and the pathname after the locale segment: `@k8ordo/router`.
- Reading `[locale]` and making it current for a render, generating `Register`, `href` filling in the locale: `@k8ordo/framework`.
- A text grammar: a value goes into a variant through a template literal, and plurals, dates and numbers are `Intl`.
- Where the visitor's chosen locale is stored: the application, such as a plain cookie.
- Built-in UI and form words: `@k8ordo/ui` and `@k8ordo/form`, which read the current locale.

## Reference

- [Locale set](references/locale-set.md): `defineLocales`, `all`, `default`, `definitions`, `is`
- [Text](references/text.md): `text`, `Register`
- [Current locale](references/current-locale.md): `getLocale`, `run`, and where the locale comes from
- [URLs](references/urls.md): `params`, `localize`, `delocalize`
- [Negotiation](references/negotiation.md): `negotiate`, `negotiateRequest`
- [Formatting](references/formatting.md): `dateTimeFormat`, `numberFormat`, `relativeTimeFormat`, `pluralRules`, `listFormat`
- [Next.js](references/nextjs.md): `@k8ordo/i18n/next`, `LocaleProvider`, `accept`
- [Testing](references/testing.md): `resetLocales`
