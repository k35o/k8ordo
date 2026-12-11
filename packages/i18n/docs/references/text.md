# Text

A text is written in the component that shows it, one `text()` call per piece, with a variant for every locale. The variants are checked against the locale set by type.

## `text`

```ts
function text<V extends string | ReactElement>(
  variants: Readonly<Record<RegisteredLocale, V>>,
): V;
```

### Parameters

| Name       | Type                                             | Description                                                                                                                                               |
| ---------- | ------------------------------------------------ | --------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `variants` | a string, or one React element, for every locale | Every locale's variant. Once `Register` is set, a missing or extra locale is a type error, and so is a variant that is an object, a function or a number. |

### Returns

The variant for the current locale, typed as the union of the variants given.

### Behavior

- It reads the current locale each time it is called: on a server the request's, in the browser the URL's first segment, and the default's when nothing names one. See [Current locale](current-locale.md).
- Call it inside a function that runs as the text is shown: a component, a function it calls, or a `() => text(…)` handed to whatever calls it then. Data at module scope holds `() => text(…)`.
- Called at module scope, it runs once, as the module loads, and keeps the variant of that moment's locale: the default on a server, where no request is in progress yet. Nothing refuses it at run time, since an application with one locale and no `[locale]` reads the default the same way. `@k8ordo/lint`'s `i18n` preset reports it in the source.
- A value goes into each variant as into any template literal. A date or a number is formatted first with the set's [formatters](formatting.md), and a plural is a condition in the variant that needs one. There is no placeholder syntax.
- A text that holds markup, such as a link, is one element in every locale, and the call returns that element.
- The same call works in a Server Component, a Client Component and an event handler. Under Next.js, an async Server Component awaits `accept()` first; see [Next.js](nextjs.md).
- What it returns crosses from a Server Component to a Client Component as a prop, like any string or element. A `() => text(…)` does not: call it where it is read and pass the result.
- A text two components show is a function that calls `text()`, exported from a module both import.
- A Server Component's text is rendered on the server and never reaches the browser's script. A Client Component carries its own calls, each with every locale's variant.

### Errors

Thrown when it is called:

- With no locale set defined in this environment, whatever the URL or `run` names, an `Error` names where to import the set. In the browser:

  ```
  text: no locale set is defined in this browser — import the module that calls defineLocales from a client module that loads before any text() call: a Client Component the root layout renders (with Next.js, the client providers), a test's setupFiles, or .storybook/preview.tsx. Under @k8ordo/framework, export the set as locales from src/i18n.ts
  ```

  On a server:

  ```
  text: no locale set is defined on this server — import the module that calls defineLocales from the root layout, or from a test's setupFiles. Under @k8ordo/framework, export the set as locales from src/i18n.ts
  ```

- With no variant for the current locale, from a call the types did not check: `text: no text for "en" in ["ja"]` (`TypeError`).

### Example

```tsx
import { text } from '@k8ordo/i18n';

export function Cart({ count }: { count: number }) {
  return (
    <section aria-label={text({ ja: 'カート', en: 'Cart' })}>
      <p>
        {text({
          ja: `${String(count)}点`,
          en: count === 1 ? '1 item' : `${String(count)} items`,
        })}
      </p>
      <p>
        {text({
          ja: (
            <>
              返品は<a href="/help">ヘルプ</a>へ
            </>
          ),
          en: (
            <>
              For returns, see <a href="/help">help</a>
            </>
          ),
        })}
      </p>
    </section>
  );
}
```

```ts
import { text } from '@k8ordo/i18n';

export const added = (name: string) =>
  text({ ja: `${name}を追加しました`, en: `Added ${name}` });

export const nav = [
  { href: '/', label: () => text({ ja: 'ホーム', en: 'Home' }) },
  { href: '/news', label: () => text({ ja: 'お知らせ', en: 'News' }) },
];
```

## `Register`

```ts
declare module '@k8ordo/i18n' {
  interface Register {
    locale: LocaleOf<typeof locales>;
  }
}
```

The augmentation that tells `text` which locales exist.

### Behavior

- Under `@k8ordo/framework` it is generated into `.k8ordo/register.gen.ts` from `src/i18n.ts`'s `locales` export. Include `.k8ordo/**/*.ts` in `tsconfig.json`, and write none by hand.
- Elsewhere, write it once in the module that defines the set. The file needs an import or an export, so the `declare module` augments the package rather than replacing it.
- Until it is registered, every `text()` call and every comparison with a locale is a type error that names the cause: `'@k8ordo/i18n: no locale set is registered; declare Register.locale, or under @k8ordo/framework generate .k8ordo/ and include it in tsconfig'`.
- `string`, or a pattern such as `` `en-${string}` ``, is refused the same way: `'@k8ordo/i18n: Register.locale is not a literal union; register LocaleOf<typeof locales>'`.

## Types

| Type               | What it is                                              |
| ------------------ | ------------------------------------------------------- |
| `Register`         | The augmentation above.                                 |
| `RegisteredLocale` | The registered locales, or the reason they are missing. |
