# @k8ordo/i18n

The locale axis of an application, owned.

One locale set declares which locales exist and which is the default, and
derives everything that depends on the list: the URL segment, the params
declaration of the `[locale]` route, negotiation from `navigator.languages`
or `Accept-Language`, and the static build's path list. Each message is a
function — `message({ ja: 'ホーム', en: 'Home' })` — that reads the locale
where it is called. On the server that is the locale the request's
`[locale]` route accepted; in the browser it is the URL. So the same call
renders in a Server Component and in a Client Component, there is no hook,
and a bundler keeps only the messages a client module names. Under
`@k8ordo/framework` there is no provider either; under Next.js one
`LocaleProvider` in `app/[locale]/layout.tsx` hands the locale to the
browser ([Next.js](#nextjs)).

Like every k8ordo package it assumes React 19 and Server Components, uses
only what has reached Baseline newly available, and ships no polyfills or
legacy fallbacks.

## What it does not own

- **The pathname.** `@k8ordo/router` owns routes; this package owns the
  locale segment in front of them and nothing after it.
- **A message grammar.** No placeholder syntax, no ICU. A message with
  values is a function of those values: interpolation is a template
  literal, and plurals, dates and numbers are `Intl` — the set only draws
  the `Intl` object for the current locale ([Formatting](#formatting)).
  TypeScript checks the arguments because they are arguments.
- **Loading.** Messages are ordinary exports. Which ones reach the browser is
  decided by the bundler from what each client module imports, not by a
  loader, a namespace list, or a provider prop.

## The shape of it

```ts
// src/i18n.ts — the one place the list is spelled
import { defineLocales } from '@k8ordo/i18n';

export const locales = defineLocales({
  locales: {
    ja: { timeZone: 'Asia/Tokyo', dir: 'ltr' },
    en: { timeZone: 'UTC', dir: 'ltr' },
  },
});
```

```ts
// src/messages/nav.ts — each message is one export
import { message } from '@k8ordo/i18n';

export const home = message({ ja: 'ホーム', en: 'Home' });
export const greeting = message({
  ja: (name: string) => `こんにちは、${name}さん`,
  en: (name) => `Hello, ${name}`,
});
```

```tsx
// src/components/header.tsx — a Server or a Client Component, the same lines
import { greeting, home } from '../messages/nav';

<h1>{home()}</h1>
<p>{greeting(name)}</p>
```

That is all a working setup needs under `@k8ordo/framework`:
`defineLocales` in `src/i18n.ts`, `message`, and a `[locale]` directory,
which the framework reads with `locales.params` (`/fr/…` is a 404), its
`href` filling the locale in. Next.js takes the `[locale]` from its own root
layout instead; see [Next.js](#nextjs).

`Register` is what holds every message to the set. Under the framework it is
generated: when the application's `package.json` lists `@k8ordo/i18n` and
`src/i18n.ts` exports the set as `locales`, the framework writes the
augmentation into `.k8ordo/register.gen.ts` beside the route table,
rewrites it as that file changes under `vite dev`, and the application
writes none. It reads the export from the file's syntax, so the set has to
be exported by that name from that file — `export const locales` or
`export { locales } from './locales'`, not a type-only export and not
`export *`. A `src/i18n.ts` without it gets a warning from the build and no
`Register`.

Anywhere else — Next.js, a framework of your own — write it once, beside the
set:

```ts
// src/i18n.ts, outside @k8ordo/framework
import type { LocaleOf } from '@k8ordo/i18n';

declare module '@k8ordo/i18n' {
  interface Register {
    locale: LocaleOf<typeof locales>;
  }
}
```

A hand-written one left in a framework application still compiles, since
both declare the same type, and can be deleted.

Without `Register` no message compiles: each `message()` is a type error
that names the cause, rather than one checked against no set —

```
Object literal may only specify known properties, and 'ja' does not exist in
type 'Readonly<Record<"@k8ordo/i18n: no locale set is registered; declare
Register.locale, or under @k8ordo/framework generate .k8ordo/ and include it
in tsconfig", …>>'.
```

— and `RegisteredLocale` is that string, so comparing it with a locale fails
the same way. A `locale` that is not a union of literals (`string`) is
refused too (`Register.locale is not a literal union`): there is no way to
opt out into unchecked messages.

## The locale set

`defineLocales({ locales, default? })` returns the set. `locales` is keyed by
locale tag, and each locale states its `timeZone` and its `dir`. The first
entry is the default unless `default` names another (without it,
`locales.default` is typed as the whole union); every tag must be BCP 47
(checked with `Intl.Locale`); an empty set, a default outside the list, a time
zone the runtime does not know, and a `dir` other than `ltr` / `rtl` throw at
the definition, not later.

```ts
export const locales = defineLocales({
  locales: {
    ja: { timeZone: 'Asia/Tokyo', dir: 'ltr' },
    en: { timeZone: 'UTC', dir: 'ltr' },
  },
  default: 'en',
});
```

| Member                | What it is                                                                        |
| --------------------- | --------------------------------------------------------------------------------- |
| `all`                 | The tags, in order.                                                               |
| `definitions`         | Each locale's `{ timeZone, dir }`, as given.                                      |
| `default`             | The tag used when nothing names one.                                              |
| `is(value)`           | Membership as a type guard.                                                       |
| `negotiate(…)`        | The best supported tag for a preference list.                                     |
| `negotiateRequest(…)` | The best supported tag for a request: the choice given, then `Accept-Language`.   |
| `localize`            | `'/ui'` → `'/en/ui'`; `'/'` → `'/en'`; `'/ja/ui'` → `'/en/ui'`.                   |
| `delocalize`          | `'/en/ui'` → `{ locale: 'en', pathname: '/ui' }`; `'/x'` → `{ locale: null, … }`. |
| `params`              | The `[locale]` segment's params declaration, `field.object({ locale: … })`.       |
| `getLocale()`         | The locale of the render in progress. Not a hook.                                 |
| `run(locale, fn)`     | Server only: runs `fn` with `locale` current.                                     |
| `dateTimeFormat`…     | `Intl` for the current locale ([Formatting](#formatting)).                        |

`LocaleOf<typeof locales>` is the tag union and `LocaleSettings` one
locale's `{ timeZone, dir }`. `delocalize` says `null` for a first segment
that is not a locale rather than guessing the default, so the root layout and
the 404 page choose the fallback visibly.

### `timeZone` and `dir`

Neither can be derived from the runtime, so each locale declares both.

`timeZone` is the IANA time zone the locale's dates are shown in. The
runtime's own zone is the server's on the server and the visitor's in the
browser, so a date left to it renders one way in the HTML and another while
hydrating — a different day, near midnight. One zone per locale gives both
sides the same value. Which zone is a product decision: a site about events in
Tokyo may show its English pages in `Asia/Tokyo` too; a display that should
follow each visitor's own zone belongs in a part that renders in the browser
only.

`dir` is the direction the locale's text runs in, for `<html dir>`.
`Intl.Locale`'s `getTextInfo()` has not reached every browser, so it is
declared rather than derived.

### Negotiation

`negotiate` takes the list as the browser or the header gives it and tries
each requested tag in order — the exact tag, then the first supported locale
that speaks its language — before falling back to the default. Nothing
matching across the whole list is the default; a tag that is not BCP 47 is
skipped, because the list is user input, and so are `null` and `undefined`,
so a choice that may not have been made goes in front as it is:
`locales.negotiate([saved?.value, ...navigator.languages])`.

```ts
locales.negotiate(navigator.languages); // in the browser
locales.negotiateRequest(request, { chosen: cookies().get('locale') }); // on a server
```

`negotiateRequest(request, { chosen? })` is the server's form. `chosen` comes
first — the locale the visitor chose before — then the `Accept-Language`
header in its order of preference: `q` weights decide the order (a `q` that
is not a number is ignored), ties keep the header's order, and a weight of 0
or less (an empty `q=` included) and `*` are dropped — the wildcard says
"anything", which the default already means. Both go through `negotiate`, so a choice
still holding a locale the set no longer lists falls through to the header,
and a `chosen` of `null` or `undefined` — no choice yet — leaves only the
header. Where the choice comes from is the application's: a cookie the
language switcher wrote, read with `@k8ordo/framework`'s `cookies().get()`,
or the language of a signed-in visitor's profile. The package reads no
cookie itself. `request` is anything with the request's `headers`: a
`Request`, or `{ headers: requestHeaders() }` in a page under
`@k8ordo/framework`'s server mode.

```ts
// the language switcher, in the browser
await cookieStore.set({
  name: 'locale',
  value: next,
  sameSite: 'lax',
  expires: Date.now() + 400 * 24 * 60 * 60 * 1000,
});
```

Left to the Cookie Store API's defaults, the switcher would write a session
cookie under `SameSite=Strict`: the choice is gone once the browser closes,
and the first request arriving from a link on another site goes without it,
so that page is chosen by the header instead. `sameSite: 'lax'` and a far
`expires` — 400 days is the longest a browser keeps a cookie — are what make
the choice stick. Why the choice is a plain cookie rather than a
`@k8ordo/state` cookie state, beside the application's other preferences, is
in `@k8ordo/framework`'s guide
(`node_modules/@k8ordo/framework/docs/GUIDE.md`, "Preferences").

## Messages

`message(variants)` declares one message with its text in every locale.
Once `Register` carries the app's locale union, a variant missing for any
locale is a type error at the declaration — that is the whole "untranslated
key does not compile" guarantee, per message, with no key list to maintain.

A message is either text in every locale or a function in every locale;
the two are not mixed within one message. For a function message the
argument types come from the variant you annotate, and every other variant
is held to them. Declare every parameter in every variant, an unused one as
`_count`: whether a variant that declares fewer compiles depends on which
locale holds it, and with no annotation at all the arguments are `unknown`.

```ts
export const items = message({
  ja: (count: number) => `${String(count)} 件`,
  en: (count) =>
    `${String(count)} ${locales.pluralRules().select(count) === 'one' ? 'item' : 'items'}`,
});
```

The result is a `Message<Args>`: `() => string` for text, `(…args) =>
string` for a function. That type is what a component that takes a message
as a prop should accept —

```tsx
// src/components/nav-list.tsx
import type { Message } from '@k8ordo/i18n';

import { home } from '../messages/nav';

type NavItem = { path: string; label: Message };
const items: NavItem[] = [{ path: '/', label: home }];
…
<a href={item.path}>{item.label()}</a>
```

— so data can carry messages without carrying strings, and without any
component translating on another's behalf.

### Where messages live

Anywhere. A file per area in `src/messages/` (`nav.ts`, `cart.ts`) reads
well: a module imports the messages it uses by name, and renames one on import
where two files export the same name:

```tsx
// src/components/cart-summary.tsx
import { title as cartTitle } from '../messages/cart';
import { home } from '../messages/nav';

<a href="/">{home()}</a>
<h2>{cartTitle()}</h2>
```

A message that belongs to one component can be declared in that
component's own module. Grouping related messages in an object (`export const
button = { label: message(…), hint: message(…) }`) is fine too; the bundler
then keeps the group together.

### Across the Server Component boundary

A message is a function, and a function does not cross from a Server
Component to a Client Component as a prop. Where a Server Component hands
text to a `'use client'` component, it calls the message and passes the
string:

```tsx
// src/components/settings.tsx — a Server Component
import { title } from '../messages/dialog';

<Dialog title={title()} />;
```

That is the rule the rest of k8ordo already follows: only input crosses the
boundary. Nothing further down needs the string threaded through it, because
any component, on either side, can import a message and call it itself.

A component without a directive is shared: rendered by a Server Component it
runs on the server, rendered by a Client Component it runs in the browser,
and in both cases a `Message` prop is fine because it never crosses. A
component that only reads props and messages — a page title, a landing
layout — is best left without `'use client'` for exactly this reason.

### What reaches the browser

`message()` has no side effect at the declaration — it returns a function
and touches nothing — so a bundler treats an unreferenced message as dead
code. What a client bundle carries is therefore exactly the messages that
`'use client'` modules name, in every locale, and nothing a Server Component
rendered. This is the reason messages are functions and exports rather than
entries in a dictionary object: a dictionary is kept or dropped whole.

Keep the rule of thumb in mind: text that a Server Component renders costs
the client nothing, whichever module declares it. A client component that
needs text names it and pays for that message alone.

## Formatting

Plurals, dates, numbers and lists are `Intl` itself; there is no format
syntax here. The set draws the `Intl` object for the current locale:

| Member                         | Returns                                                         |
| ------------------------------ | --------------------------------------------------------------- |
| `dateTimeFormat(options?)`     | `Intl.DateTimeFormat` in the current locale and its `timeZone`. |
| `numberFormat(options?)`       | `Intl.NumberFormat` in the current locale.                      |
| `relativeTimeFormat(options?)` | `Intl.RelativeTimeFormat` in the current locale.                |
| `pluralRules(options?)`        | `Intl.PluralRules` in the current locale.                       |
| `listFormat(options?)`         | `Intl.ListFormat` in the current locale.                        |

```tsx
<time dateTime={date.toISOString()}>
  {locales.dateTimeFormat({ dateStyle: 'medium' }).format(date)}
</time>
```

What comes back is the `Intl` object, so `format`, `formatToParts`,
`formatRange`, `select` and the options are `Intl`'s own. One is made per
locale and options and returned again after that, so calling it where a
component or a message renders costs a lookup. Options are keyed by their
JSON: the same options in another order make a second object, never a
different answer. None of them is a hook, and each reads the current locale
the way a message does, so the same call works in a Server Component, a
Client Component, and inside a message's function.

`dateTimeFormat` writes a date only in the locale's `timeZone`. Its options
type refuses a `timeZone`, and one forced through with `as` is overridden. The
runtime's own zone is the server's on one side and the visitor's on the other,
so a date left to it reads differently in the HTML and while hydrating; the
locale's zone is the same on both. A display that should follow the visitor's
own zone — a local clock, a time relative to now — differs between the two by
nature: use `Intl` directly for it, in a part that renders in the browser
only. An `Intl` API not listed here (`Intl.Collator`, `Intl.DisplayNames`)
takes the tag from `locales.getLocale()`.

## Where the locale comes from

This section is `@k8ordo/framework`'s side, and any other server that keeps
the locale with `locales.run`. Next.js reads it its own way:
[Next.js](#nextjs).

**On the server**, `locales.params` is data: `field.object({ locale:
field.enum(locales.all, { required: true }) })`, which refuses a segment
outside the set. What makes a locale current is `@k8ordo/framework`: as it
reads a route's params, a param named `locale` that the set has becomes the
current locale for the render of the page that accepted it — the Server
Components, the HTML they become, and the client components that run on the
server for that HTML — its guards and the Server Action a `POST` carries,
and for nothing else. Concurrent renders stay apart
(`AsyncLocalStorage`). An acceptance belongs to the pattern that answered,
not to the request: when a declaration further down the same stack refuses
(`/en/blog/nope`, where the page's slug declaration says no), the pattern
does not answer and the locale goes with it. The 404 that answers instead
reads the declarations above its `not-found.tsx` on its own, so it is in the
locale its URL names — `/en/blog/nope` as `/en/nothing` is — and in the
default under a segment the set refuses (`/fr/nothing`). Outside a
`[locale]` route — a test, code that runs before the route matched — use
`locales.run(locale, fn)`; and when nothing names a locale, messages render
in the default.

The server keeps the locale in `AsyncLocalStorage`, reached through
`process.getBuiltinModule`. On a runtime without them the framework throws
as it accepts a locale
(`locales.params: this runtime has no AsyncLocalStorage to scope a locale to`),
and `run` throws too, rather than rendering the page in the default.

**In the browser**, the URL is the locale: the first segment of
`location.pathname`, read when a message is called. Changing locale is a
navigation to the same pathname under the other segment, which re-renders
the page; there is no state to keep in sync. `localize` replaces the
pathname's locale segment with the one it is given, so the pathname the page
is on goes in as it is:

```tsx
function ToEnglish() {
  const pathname = usePathname();
  return <a href={withBase(locales.localize(pathname, 'en'))}>English</a>;
}
```

Under Vite's `base` (`base: '/docs/'`), the segment read is the first one
below it — `/docs/en/ui` is in `en` — as the route table's `[locale]` sits
below it too. `localize` and `delocalize` work on pathnames in the table's
terms, which is what `usePathname` returns; the one you navigate to gets the
base back from the router's `withBase` (imported from `@k8ordo/framework` in
a framework application).

A first segment that is not one of the set's locales is no locale, and the
default applies, so a 404 page never throws on `/fr/…`.

**On either side, the set has to be defined before a message is called.**
The set is what tells a locale from a path and gives the default, so a
message called where no set is defined throws, naming the module that has to
run first, rather than rendering some variant. `@k8ordo/framework` runs
`src/i18n.ts` before any route file, in the browser and on the server, so
nothing is left to wire there. Anywhere else, import the module that
defines the set from code that runs first on each side — on the server, the
root layout; in the browser, a Client Component the root layout renders
(under Next.js, the client providers). A test or a Storybook preview does
the same (see [Testing](#testing)). The error says which side is missing
it:

```
message: no locale set is defined in this browser — import the module that calls defineLocales from a client module that loads before any message: a Client Component the root layout renders (with Next.js, the client providers), a test's setupFiles, or .storybook/preview.tsx. Under @k8ordo/framework, export the set as locales from src/i18n.ts
```

`locales.getLocale()` reads the same source for code that needs the tag
itself: `<html lang>`, a language switcher, an `Intl` API the set does not
draw.

### The `/` page

`/` is the one URL without a locale; all it does is send the visitor to one.

In server mode a `guard.ts` answers it before anything renders. It
chooses from the request — the cookie holding the locale the visitor chose
before, then `Accept-Language` — and ends the request with `redirect()`:

```ts
// src/routes/(home)/guard.ts
import { href } from '@k8ordo/framework';
import { cookies, redirect } from '@k8ordo/framework/server';
import type { Guard } from '@k8ordo/framework/server';

import { locales } from '../../i18n';

const guard: Guard<'/'> = ({ request }) => {
  redirect(
    href('/:locale', {
      locale: locales.negotiateRequest(request, {
        chosen: cookies().get('locale'),
      }),
    }),
  );
};

export default guard;
```

```
src/routes/
  layout.tsx
  (home)/
    page.tsx      declares /; never renders, since the guard always answers
    guard.ts
  [locale]/
```

The route group is what keeps the guard to `/`: a `guard.ts` runs before
every URL below its directory, so one directly in `src/routes/` would send
`/en/…` away as well. The page still has to exist — a guard runs before a
URL a page declares, and without one `/` is a 404 — and it can return
`null`. The URL is built by `href`, as a link's is, so it carries the Vite
`base`. A visitor without JavaScript is redirected all the same, and so is a
client navigation to `/`, whose payload request the guard answers too.

Static mode refuses a `guard.ts` — a file has no request to guard — so
there the page renders nothing and redirects from an effect: to the bound
`href` where the router is `@k8ordo/router`'s (below), or to
`locales.localize` otherwise:

```tsx
'use client';
useEffect(() => {
  navigation.navigate(
    href('/:locale', { locale: locales.negotiate(navigator.languages) }),
    { history: 'replace' },
  );
}, []);
```

Where the language switcher keeps the visitor's choice in a cookie, put it in
front of the browser's list — the order `negotiateRequest` reads on a
server. Without the cookie the value is `undefined`, which `negotiate` skips:

```tsx
useEffect(() => {
  void cookieStore.get('locale').then((saved) => {
    navigation.navigate(
      href('/:locale', {
        locale: locales.negotiate([saved?.value, ...navigator.languages]),
      }),
      { history: 'replace' },
    );
  });
}, []);
```

### `<html lang>` and `dir`

The root layout sits above `[locale]` and reads the locale the way a message
does, with `locales.getLocale()`. On a page the declaration has already been
read for that page, and a 404 reads the declarations of the layouts above its
`not-found.tsx`, so it is the locale the page's own messages render in — the
URL's where a declaration accepted it, the default where none did:

```tsx
const locale = locales.getLocale();

<html dir={locales.definitions[locale].dir} lang={locale}>
```

## Static builds

Static mode asks each parameter's directory for the values it takes, in a
`paths.ts`. The locale directory answers with the set:

```ts
// src/routes/[locale]/paths.ts
import type { Paths } from '@k8ordo/framework';

import { locales } from '../../i18n';

const paths: Paths<'/:locale'> = () => locales.all;

export default paths;
```

Every page, `route.ts` and `redirect.ts` below `[locale]/` is written once
per locale. A parameter further down has a `paths.ts` of its own, which
receives the locale it is asked for:

```ts
// src/routes/[locale]/blog/[slug]/paths.ts
import type { Paths } from '@k8ordo/framework';

import { slugsIn } from '../../../../lib/blog';

const paths: Paths<'/:locale/blog/:slug'> = ({ locale }) => slugsIn(locale);

export default paths;
```

Without one the build stops:

```
static build needs the values of /:locale/blog/:slug — a paths.ts in each parameter's directory returns them, and a fallback.tsx beside a page answers the ones the build does not write
```

A page with a `fallback.tsx` beside it is the exception: its shell stands
below each locale (`/ja/blog/:slug`, `/en/blog/:slug`), answering in the
browser the slugs the build did not write.

A shell reads the declarations of the layouts above it, never its page's:
there is no value for the page's to read. The framework reads `[locale]` as
a layout's declaration is read, so the locale is set for every page below
it, shells included, and a shell's messages come out in the locale it
stands under.

Each path is rendered as its own request, so the declaration names the
locale for each and the messages come out in that locale; the build renders
several at once, and none lends its locale to another. The `404.html` a
static host serves for everything else is rendered once, by the catch-all
under the build's sentinel segment, which the declaration refuses — so it is in the default
locale whatever the build rendered before it, and cannot follow the
visitor's. The browser hydrates it as written: while it hydrates, messages
read the pathname it was rendered for, so they agree with the text written
there. Once it is hydrated, `@k8ordo/framework` renders it again where the
visitor is, so its client components come out in their locale once the
script runs, and a visitor without JavaScript keeps the default.

The root layout is a Server Component, so the `404.html`'s `<html lang>` and
`dir` stay the default's as well. A client component the not-found page
renders puts the visitor's on once the page is rendered where they are —
`getLocale()` reads the pathname the HTML was rendered for while it
hydrates, and the URL after, so the effect runs again then:

```tsx
'use client';

import { useEffect } from 'react';

import { locales } from '../i18n';

// rendered by not-found.tsx
export function DocumentLocale() {
  const locale = locales.getLocale();
  useEffect(() => {
    document.documentElement.lang = locale;
    document.documentElement.dir = locales.definitions[locale].dir;
  }, [locale]);
  return null;
}
```

## Next.js

`@k8ordo/i18n/next` is the entry for Next.js's App Router, 16.3 or later: it
reads the locale from `next/root-params`. The locale is the URL's first
segment, as under the framework, so the root layout is
`app/[locale]/layout.tsx` and there is no `app/layout.tsx` — root params
belong to the root layout.

```
src/
  app/
    [locale]/
      layout.tsx   the root layout: <html lang dir>, LocaleProvider
      page.tsx
      news/page.tsx
  components/
    providers.tsx  'use client'; imports ../i18n
  i18n.ts          defineLocales, and Register by hand
  proxy.ts         sends / to a locale
```

The root layout puts one `LocaleProvider` around `<body>`'s children, and
lists the locales for the static build:

```tsx
// src/app/[locale]/layout.tsx
import { LocaleProvider } from '@k8ordo/i18n/next';
import type { ReactNode } from 'react';

import { Providers } from '../../components/providers';
import { locales } from '../../i18n';

export const generateStaticParams = () =>
  locales.all.map((locale) => ({ locale }));

export default function RootLayout({ children }: { children: ReactNode }) {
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

The browser defines the set from the client module the layout renders — the
one place a Client Component has to import it:

```tsx
// src/components/providers.tsx
'use client';

// defines the set in the browser, for messages and the components' words
import '../i18n';
```

What each kind of module writes:

| Where                            | What it writes                                                  |
| -------------------------------- | --------------------------------------------------------------- |
| A synchronous Server Component   | Nothing. It stays static.                                       |
| An async Server Component        | `await accept()` first, before anything else.                   |
| `generateMetadata`               | `await accept()` first, before anything else.                   |
| A Client Component               | Nothing.                                                        |
| A Server Action, a Route Handler | `locales.run(locale, …)`, with the locale the page bound to it. |

```tsx
// src/app/[locale]/news/page.tsx
import { accept } from '@k8ordo/i18n/next';
import type { Metadata } from 'next';

export const generateMetadata = async (): Promise<Metadata> => {
  await accept();
  return { title: title() };
};

export default async function NewsPage() {
  await accept();
  const news = await loadNews();
  return <h1>{title()}</h1>;
}
```

Why `accept()`: a message reads the root params through React's `use()`,
and React keeps no component to read for after an `await`. `accept()` reads
them once for the request, and every message after it uses that. Forgotten,
the text after an `await` is refused by name:

```
@k8ordo/i18n/next: text was read after an await — an async Server Component or generateMetadata awaits accept() first, before anything else
```

It goes first, not just before the first text: an async component that reads
a message before its first `await` without `accept()` can stop the response
with no error at all, which React gives no way to name. And another
component's `accept()` in the same request can hide a missing one, so each
async component writes its own.

A Client Component reads the locale `LocaleProvider` hands it: through
context while it renders on the server, and in the browser the locale the
provider last rendered — not the URL, which still names the page being left
while Next.js renders the next one. So a `next/link` to another locale is a
soft navigation that changes every text, `@k8ordo/ui`'s and
`@k8ordo/form`'s built-in words included.

A Server Action and a Route Handler are not rendered, and Next.js gives them
no root params. The page binds its locale to the action, and the action reads
it back — it came from the browser, so it goes through `is` again — and runs
its text inside `locales.run`:

```tsx
// src/app/[locale]/contact/page.tsx
<ContactForm action={sendContact.bind(null, locales.getLocale())} />
```

```ts
// src/lib/contact-actions.ts
'use server';

export async function sendContact(
  locale: string,
  _previous: ContactState,
  formData: FormData,
): Promise<ContactState> {
  return locales.run(locales.is(locale) ? locale : locales.default, () => {
    const parsed = parseForm(contactForm, formData);
    return parsed.success ? { accepted: true } : parsed.state;
  });
}
```

There, `accept()` throws (`accept: not inside a Server Component render —
…`), and text read outside `run` is the default locale's.

A `[locale]` the set does not have is `notFound()`, so `/fr/…` is a 404.
`locales.params` is the framework's declaration and has no part here. `/` is
answered before anything renders, by the proxy:

```ts
// src/proxy.ts
import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

import { locales } from './i18n';

export function proxy(request: NextRequest): NextResponse {
  return NextResponse.redirect(
    new URL(`/${locales.negotiateRequest(request)}`, request.nextUrl),
  );
}

export const config = { matcher: '/' };
```

A language switcher is a `next/link` to
`locales.localize(usePathname(), locale)`.

`LocaleProvider` is the one provider in the package, and it only hands a
value down. Next.js renders a layout and its page side by side, so the
layout cannot tell the page's Client Components the locale any other way; the
framework has no such provider because it reads the locale before it renders
anything.

## Alongside the rest of k8ordo

- **`@k8ordo/router`**: the locale is a param of every pattern
  (`/:locale/products/:id`). Under `@k8ordo/framework`, its `href` fills
  it in with the current locale, so links stay typed against the table and
  never spell the locale: `href('/:locale/products/:id', { id })` reads the
  current locale, `href('/:locale', { locale: 'en' })` overrides it, and
  `navigation.navigate(href(…))` goes there from code. With the router
  alone, the application binds it once with the router's `bindParams`:

  ```ts
  // src/lib/links.ts
  import { bindParams } from '@k8ordo/router';

  export const href = bindParams(() => ({
    locale: locales.getLocale(),
  }));
  ```

  Neither package imports the other: the line above is the application's. `localize`
  remains for a pathname in hand — the language switcher, which reads the
  page it is on with `const pathname = usePathname()` and takes it to
  another locale with `withBase(locales.localize(pathname, locale))`.

- **`@k8ordo/ui`**: its built-in strings read the current locale the way a
  message does, through what the two packages agree on (neither imports the
  other) — the locale messages render in, or none (English there) when no set
  is defined in that environment — so they follow the app's locale with
  nothing passed. `ja` and `en` ship with it; another locale is registered
  next to the set with `registerMessages` from `@k8ordo/ui/i18n`. The module
  that defines the set has to be loaded in the browser too, or the components
  there speak English.
- **`@k8ordo/form`**: its built-in words for a refusal come in `ja` and
  `en` and follow the locale messages render in, as `@k8ordo/ui`'s do, with
  nothing passed; a regional tag reads its language's (`en-US` reads
  `en`). Another locale, or a built-in one with some words replaced,
  is registered next to the set with `registerMessages` from
  `@k8ordo/form/i18n`.

  Words of the application's own are messages, and a message called where
  the field is declared keeps the text of whatever locale was current then.
  Hand the field's `messages` and a rule the message itself instead: a
  function is called when the refusal is reported — by `prepareForm` as it
  derives, by `parseForm` as it reads:

  ```ts
  // src/lib/talk-form.ts
  import { field } from '@k8ordo/field';
  import { defineForm, requiredWhen } from '@k8ordo/form';

  import { reasonRequired, titleTooLong } from '../messages/talk';

  export const talkForm = defineForm({
    fields: {
      title: field.string({
        required: true,
        maxLength: 120,
        messages: { tooLong: titleTooLong },
      }),
      status: field.enum(['draft', 'rejected'], { required: true }),
      reason: field.string(),
    },
    rules: [requiredWhen('reason', 'status', 'rejected', reasonRequired)],
  });
  ```

  The definition stays at module scope; what has to happen per request is
  calling it, and `prepareForm` is called during the page's render, as
  `@k8ordo/form`'s guide writes it. A Server Action posted from a `[locale]`
  page runs in that page's locale in server mode — the framework reads the
  page's params declarations for the action's request too — so `parseForm`
  in it needs nothing more. Anywhere else — an action run outside the
  framework, a job — call it inside `locales.run`.

### Adding a locale

Adding a locale is a handful of edits, and each one left out is a type error
or names itself:

1. Add it to `locales` in `src/i18n.ts`, with its time zone and direction:
   `ar: { timeZone: 'Africa/Cairo', dir: 'rtl' }`. `RegisteredLocale` gains
   it — through the generated `Register` under `@k8ordo/framework`, through
   the hand-written one elsewhere.
2. Every `message()` without an `ar` variant is now a type error; the
   typecheck lists them.
3. `@k8ordo/ui` ships text for `ja` and `en` only, and throws on a locale it
   has none for, naming `registerMessages`. Register one next to the set.
   Typed as `Messages`, a missing key is a type error; spreading `en` keeps
   English for the keys not translated yet:

   ```ts
   // src/i18n.ts
   import { en, registerMessages } from '@k8ordo/ui/i18n';
   import type { Messages } from '@k8ordo/ui/i18n';

   const ar: Messages = { ...en, close: 'إغلاق' };
   registerMessages('ar', ar);
   ```

4. `@k8ordo/form` ships words for `ja` and `en` only too, and fails the
   first time a word is needed in `ar`, naming `registerMessages`. Register
   one next to the set; typed as `Messages` from `@k8ordo/form/i18n`, a
   missing word is a type error:

   ```ts
   // src/i18n.ts
   import {
     en as formEn,
     registerMessages as registerFormMessages,
   } from '@k8ordo/form/i18n';
   import type { Messages as FormMessages } from '@k8ordo/form/i18n';

   const arForm: FormMessages = {
     ...formEn,
     valueMissing: () => 'هذا الحقل مطلوب.',
   };
   registerFormMessages('ar', arForm);
   ```

Nothing else is written per locale. The `[locale]` declaration, negotiation,
`localize`, the static build's `[locale]/paths.ts` (it returns
`locales.all`), Next.js's `generateStaticParams` (the same) and
`<html lang dir>` (it reads `definitions`) all follow the set.

## What it guarantees

- A locale outside the list never reaches a page: the declaration refuses it.
- A message missing a locale does not compile, and without `Register` —
  `@k8ordo/framework`'s generated files, or one written by hand — no message
  does.
  From JavaScript, or through `as`, it throws where it is read, naming the
  locale and the variants present — never `undefined`.
- A message never guesses a language: read where no set is defined, it
  throws, naming the module that has to run first.
- Arguments to a function message are typed by the function.
- A page under `[locale]` never renders in a locale its URL does not spell:
  on the server its declaration accepted that locale, and in the browser the URL
  is what is read. A locale accepted for one page reaches no other page, no
  404, and nothing rendered after it; a 404 is in the locale its own URL
  names, or the default.
- On a server runtime without `AsyncLocalStorage`, accepting a locale throws
  rather than rendering in the default.
- Under Next.js, a page under `app/[locale]/` renders in the locale its URL
  spells on the server and in the browser, and a `[locale]` outside the set
  is `notFound()`. Text an async Server Component or `generateMetadata`
  reads after an `await` without `accept()` is refused by name, never
  rendered in another locale.
- A date written through `dateTimeFormat` is in its locale's time zone on the
  server and in every browser; the type refuses any other.

## Testing

Under Node, `locales.run('en', () => home())` renders in `en`; without
it, the default. `locales.params` is data and sets nothing: a test of a page
under `[locale]` puts the locale it renders in with `run`. A test that calls `defineLocales`
itself replaces the set messages read: the last one defined wins. In a
browser environment, `history.replaceState(null, '', '/en/…')` is the locale
and `run` throws; an environment that defines `document`, such as jsdom or
happy-dom, counts as one.

A test runner and Storybook run none of the framework's entries, so nothing
there has defined the set: a message called directly, or by a component a
test or a story renders, throws. Import `src/i18n.ts` once before them — in
a file the Vitest config lists in `setupFiles`, and at the top of
`.storybook/preview.tsx`:

```ts
// vitest.setup.ts, listed in test.setupFiles
import './src/i18n';
```

```ts
// .storybook/preview.tsx
import '../src/i18n';
```

The set and the server's storage of the locale live on `globalThis`, so
they outlast a test. `resetLocales()` from `@k8ordo/i18n/testing`, an
entry of its own, forgets both: what runs next reads as an application that
defines no set — a message throws, and `@k8ordo/ui` and `@k8ordo/form` speak
English — until a test defines one again, and a locale a route's params
entered is gone with the storage.

```ts
import { resetLocales } from '@k8ordo/i18n/testing';

afterEach(() => {
  resetLocales();
});
```
