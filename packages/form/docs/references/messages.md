# Messages

The words a form shows for each refusal: a field's own, the built-in ones, or a dictionary you register.

## Which words are used

1. The field's own `messages[flag]`, a string or a function called where the words are read.
2. A dictionary registered for the current locale with `registerMessages`.
3. The built-in words for the current locale, `en` or `ja`. A regional tag such as `en-US` reads its language's words.

The locale is `@k8ordo/i18n`'s current locale, or `ja` without it. An English-only application defines a set of `en` alone with `@k8ordo/i18n`.

A field's own words that follow the locale are `() => text({ … })` of `@k8ordo/i18n`. `prepareForm` and `parseForm` call the function as they read the words, so the definition stays at module scope:

```ts
import { field } from '@k8ordo/field';
import { defineForm } from '@k8ordo/form';
import { text } from '@k8ordo/i18n';

export const talkForm = defineForm({
  fields: {
    title: field.string({
      required: true,
      messages: {
        valueMissing: () =>
          text({ ja: 'タイトルを入力してください', en: 'Enter a title' }),
      },
    }),
  },
});
```

## Built-in words

| Flag              | en                                                                                                 | ja                                                                                                               |
| ----------------- | -------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------- |
| `valueMissing`    | "Check this box." / "Choose a file." / "Choose an option." / "Fill in this field."                 | チェックを入れてください / ファイルを選んでください / 選んでください / 入力してください                          |
| `typeMismatch`    | "Enter an email address." / "Enter a URL." / "Choose one of the options." / "Enter a valid value." | メールアドレスを入力してください / URLを入力してください / 選択肢から選んでください / 正しい値を入力してください |
| `badInput`        | "Enter a date." / "Enter a time." / "Enter a date and time." / "Enter a number."                   | 日付を入力してください / 時刻を入力してください / 日時を入力してください / 数値を入力してください                |
| `patternMismatch` | "Match the requested format."                                                                      | 指定された形式で入力してください                                                                                 |
| `tooShort`        | "Use at least {minLength} characters."                                                             | {minLength}文字以上で入力してください                                                                            |
| `tooLong`         | "Use {maxLength} characters or fewer."                                                             | {maxLength}文字以内で入力してください                                                                            |
| `rangeUnderflow`  | "Choose {min} or later." / "Enter {min} or more."                                                  | {min}以降を選んでください / {min}以上の値を入力してください                                                      |
| `rangeOverflow`   | "Choose {max} or earlier." / "Enter {max} or less."                                                | {max}以前を選んでください / {max}以下の値を入力してください                                                      |
| `stepMismatch`    | "Enter a whole number." / "Enter a multiple of {step}."                                            | 整数を入力してください / {step}の倍数を入力してください                                                          |
| `tooFew`          | "Choose at least {min}." / "Add at least {min}."                                                   | {min}個以上選んでください / {min}件以上入力してください                                                          |
| `tooMany`         | "Choose no more than {max}." / "Add no more than {max}."                                           | {max}個以内で選んでください / {max}件以内にしてください                                                          |

An `integer` with no `min` or `max` of its own is still refused past the integers a JavaScript number holds exactly, and `{min}` and `{max}` are then `-9007199254740991` and `9007199254740991`. The input has no such attribute, so the refusal comes from the server.

## `registerMessages`

```ts
import { en, registerMessages } from '@k8ordo/form/i18n';

function registerMessages(locale: RegisteredLocale, messages: Messages): void;

type Messages = Record<Flag, (field: FieldData) => string>;
```

Registers the words for a locale. A registered dictionary wins over the built-in one, and the last registration for a locale wins.

### Behavior

- Register in a module the server loads before `prepareForm` and `parseForm` run, such as the one that calls `defineLocales`. The browser never reads the words.
- A locale outside `@k8ordo/i18n`'s registered set is a type error.
- To change a few words, spread the built-in dictionary: `registerMessages('en', { ...en, valueMissing: () => 'Required.' })`.

### Errors

A tag that is not BCP 47 throws `registerMessages: "en_US" is not a BCP 47 language tag` (`TypeError`).

## Under Next.js

Next.js gives a Server Action no root params, so run `parseForm` inside `locales.run(locale, …)` with the locale the page passed. See `@k8ordo/i18n`'s Next.js reference.

## Types

| Type       | What it is                          |
| ---------- | ----------------------------------- |
| `Messages` | A dictionary: words for every flag. |
| `en`, `ja` | The built-in dictionaries.          |
