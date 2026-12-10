# Current locale

Where the locale of a render comes from, on the server and in the browser.

## `getLocale`

```ts
locales.getLocale(): L;
```

Returns the locale of the render in progress. It is not a hook.

### Behavior

- On a server, the locale comes from the request: the `[locale]` segment `@k8ordo/framework` accepted, or `locales.run`.
- In the browser, it is the first segment of `location.pathname` below Vite's `base`: `/docs/en/ui` under `base: '/docs/'` is `en`. While `@k8ordo/framework` hydrates a document rendered for another pathname, such as `404.html`, it reads that pathname until hydration is done.
- A segment the set does not have, or no segment, gives the default, so a 404 at `/fr/…` renders in the default.
- `<html lang dir>` reads it: `lang={locales.getLocale()}` and `dir={locales.definitions[locale].dir}`.
- In the browser, switching the locale is a navigation to another URL. There is no client state to change.

## `run`

```ts
locales.run<T>(locale: L, fn: () => T): T;
```

Runs `fn` with `locale` current for everything it starts. Server only.

### Behavior

- Concurrent requests stay apart, since the locale rides on `AsyncLocalStorage`.
- Use it for a test, a background job, or a Server Action or Route Handler outside the framework. Under the framework, a Server Action posted from a `[locale]` page already runs in that page's locale.

### Errors

Both are `Error`s:

- In the browser: `locales.run: in the browser the URL is the locale — navigate instead`.
- On a server with no `AsyncLocalStorage`: `locales.run: this runtime has no AsyncLocalStorage to scope a locale to`.

### Example

```ts
'use server';

export async function sendContact(locale: string, data: FormData) {
  return locales.run(
    locales.is(locale) ? locale : locales.default,
    async () => {
      const subject = text({ ja: 'お問い合わせ', en: 'Your inquiry' });
      await mail(subject, data);
    },
  );
}
```

## Defining the set on each side

The set has to be defined before any `text()` call, on the server and in the browser.

- Under `@k8ordo/framework`, export it as `locales` from `src/i18n.ts`. The framework imports that module first in every environment.
- Elsewhere, import the module from the root layout on the server, and from a client module that loads before any `text()` call in the browser.
