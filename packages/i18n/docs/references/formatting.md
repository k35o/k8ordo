# Formatting

`Intl` objects for the current locale, with dates in the locale's own time zone.

## `dateTimeFormat`, `numberFormat`, `relativeTimeFormat`, `pluralRules`, `listFormat`

```ts
locales.dateTimeFormat(options?: Intl.DateTimeFormatOptions & { timeZone?: never }): Intl.DateTimeFormat;
locales.numberFormat(options?: Intl.NumberFormatOptions): Intl.NumberFormat;
locales.relativeTimeFormat(options?: Intl.RelativeTimeFormatOptions): Intl.RelativeTimeFormat;
locales.pluralRules(options?: Intl.PluralRulesOptions): Intl.PluralRules;
locales.listFormat(options?: Intl.ListFormatOptions): Intl.ListFormat;
```

Each returns the `Intl` object itself, in `getLocale()`'s locale.

### Behavior

- `dateTimeFormat` always uses the locale's `timeZone` from the set. A `timeZone` option is a type error, and one forced in loses. So the server's HTML and the hydrated text show the same day and time.
- The objects are cached per locale and options, so calling them in a render costs nothing after the first time.
- They are not hooks. They work in Server Components, Client Components and anywhere `text()` does.
- For an `Intl` API not listed, such as `Intl.Collator`, pass `locales.getLocale()`.
- To show a time in the visitor's own zone, render that part in the browser only and use `Intl` directly.
- `relativeTimeFormat` formats the distance you pass it. One measured from now in a Client Component can differ between the server's render and hydration, so render that part in the browser only.

### Example

```tsx
export function Ordered({ date }: { date: Date }) {
  const day = locales.dateTimeFormat({ dateStyle: 'long' }).format(date);
  return <p>{text({ ja: `${day}に注文`, en: `Ordered on ${day}` })}</p>;
}
```

## Types

| Type                          | What it is                                       |
| ----------------------------- | ------------------------------------------------ |
| `IntlFormats`                 | The five formatters.                             |
| `LocaleDateTimeFormatOptions` | `Intl.DateTimeFormatOptions` without `timeZone`. |
