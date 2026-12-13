# Locale set

The one definition of the locales an application serves: which ones, in what order, the default, and each one's time zone and text direction.

## `defineLocales`

```ts
function defineLocales<
  const S extends Record<string, LocaleSettings>,
  D extends keyof S & string = keyof S & string,
>(options: { locales: S; default?: D }): Locales<keyof S & string, D>;

type LocaleSettings = { timeZone: string };
```

### Parameters

| Name              | Type                          | Description                                                                                                                    |
| ----------------- | ----------------------------- | ------------------------------------------------------------------------------------------------------------------------------ |
| `options.locales` | `Record<tag, LocaleSettings>` | Each locale by its BCP 47 tag, in order. `timeZone`, required, is the IANA zone its dates are shown in. No other key is taken. |
| `options.default` | one of the tags               | The locale used when nothing names one, and when negotiation finds nothing. Default: the first tag.                            |

### Returns

A `Locales` object. Every member is a closure, so destructuring is safe: `export const { getLocale } = locales`.

| Member                             | Type                             | Description                                                              |
| ---------------------------------- | -------------------------------- | ------------------------------------------------------------------------ |
| `all`                              | `readonly L[]`                   | The tags, in definition order.                                           |
| `default`                          | `D`                              | The default. Typed as the whole union when `options.default` is omitted. |
| `definitions`                      | `Record<L, { timeZone, dir }>`   | The settings as given, and `dir`, `'ltr'` or `'rtl'`, for `<html dir>`.  |
| `is`                               | `(value: unknown) => value is L` | Whether a value is one of the tags, exactly and case-sensitively.        |
| `negotiate`, `negotiateRequest`    |                                  | See [Negotiation](negotiation.md).                                       |
| `localize`, `delocalize`, `params` |                                  | See [URLs](urls.md).                                                     |
| `getLocale`, `run`                 |                                  | See [Current locale](current-locale.md).                                 |
| `dateTimeFormat` … `listFormat`    |                                  | See [Formatting](formatting.md).                                         |

### Behavior

- It registers the set on `globalThis`, where every `text()` call reads it. The last set defined wins, so an HMR re-evaluation is picked up. An application has one set; calling `defineLocales` again in a test or a demo replaces the set every `text()` call reads.
- `timeZone` is declared, never derived. The runtime's zone is the server's on one side and the visitor's on the other, and a date formatted in it would disagree across hydration.
- `dir` is read from the tag with `Intl.Locale#getTextInfo`: `ar` and `he` are `'rtl'`, `ja` and `en` are `'ltr'`. A script subtag decides it, so `az-Arab` is `'rtl'` where `az` is `'ltr'`.

### Errors

Thrown where `defineLocales` is called. All but the last are `TypeError`s:

| Message                                                                                          | When                                                           |
| ------------------------------------------------------------------------------------------------ | -------------------------------------------------------------- |
| `defineLocales: no locales — list them as { locales: { ja: { timeZone }, … } }`                  | `locales` is not an object.                                    |
| `defineLocales: no locale is defined`                                                            | `locales` is empty.                                            |
| `defineLocales: the default "fr" is not in ["ja","en"]`                                          | `default` is not a tag.                                        |
| `defineLocales: "en_US" is not a BCP 47 language tag`                                            | A tag `Intl.Locale` refuses.                                   |
| `defineLocales: the timeZone of "ja", "Asia/Tokio", is not a time zone`                          | A zone `Intl` does not know, or none.                          |
| `defineLocales: the settings of "ja" have dir, which a locale does not take — it takes timeZone` | A key other than `timeZone`. Also a type error.                |
| `defineLocales: this runtime does not say which way "ja" is written`                             | An `Error`: the runtime's `getTextInfo()` gave no `direction`. |

### Example

```ts
export const locales = defineLocales({
  locales: {
    ja: { timeZone: 'Asia/Tokyo' },
    en: { timeZone: 'UTC' },
  },
  default: 'ja',
});
```

## Types

| Type             | What it is                                     |
| ---------------- | ---------------------------------------------- |
| `Locales<L, D>`  | What `defineLocales` returns.                  |
| `LocalesOptions` | Its options.                                   |
| `LocaleSettings` | `{ timeZone }`.                                |
| `LocaleOf<Ls>`   | The tags of a set: `LocaleOf<typeof locales>`. |
