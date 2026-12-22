# URLs

The locale as the first segment of a pathname: reading it as a route param, and adding or removing it.

## `params`

```ts
locales.params: Field<{ locale: L }>;
```

A `@k8ordo/field` declaration of the `[locale]` segment: `field.object({ locale: field.enum(locales.all, { required: true }) })`.

### Behavior

- Under `@k8ordo/framework`, a `[locale]` directory is read with it without a line of your own. A segment the set does not have is a 404, and an accepted one becomes the current locale for that render.
- In static mode, `src/routes/[locale]/paths.ts` returns `locales.all` to render each locale.
- Read it yourself with `readText(locales.params, { locale })` from `@k8ordo/field`. It checks the segment but makes no locale current; run the render inside [`locales.run`](current-locale.md#run) for that.

## `localize`

```ts
locales.localize(pathname: string, locale: L): string;
```

Puts `locale` as the first segment of `pathname`.

### Behavior

- A first segment that is one of the set's locales is replaced: `localize('/ja/ui', 'en')` is `/en/ui`.
- Otherwise the locale is put in front, since that segment may be a page: `localize('/fr/ui', 'en')` is `/en/fr/ui`, and `localize('/', 'en')` is `/en`.
- It takes a pathname in the route table's terms, without Vite's base. Add the base back with `@k8ordo/router`'s `withBase`.
- A language switcher links to `localize(usePathname(), locale)`.

### Errors

A pathname that does not start with `/` throws `locales.localize: "ui" is not a pathname — it does not start with "/"` (`TypeError`).

## `delocalize`

```ts
locales.delocalize(pathname: string): { locale: L | null; pathname: string };
```

Splits the locale off the first segment.

### Behavior

- `'/en/ui'` gives `{ locale: 'en', pathname: '/ui' }`, and `'/en'` gives `{ locale: 'en', pathname: '/' }`.
- A first segment that is not one of the set's locales gives `{ locale: null, pathname }` unchanged. It never guesses the default; that is `getLocale`'s job.

## Types

| Type             | What it is                 |
| ---------------- | -------------------------- |
| `Delocalized<L>` | What `delocalize` returns. |
