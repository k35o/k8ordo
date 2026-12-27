# @k8ordo/field

The vocabulary the `@k8ordo/*` packages declare a value in: its kind, its constraints, its default and the words a form shows. A declaration is written once with `field`, and every package that takes one reads it by the same rules, so a URL, a form and a route param agree on what `?page=abc` means. The same declaration validates JSON, as a [Standard Schema](https://standardschema.dev) too, and is what `@k8ordo/ui/catalog` declares its props in.

## Install

```bash
pnpm add @k8ordo/field
```

It is a required peer of `@k8ordo/state`, `@k8ordo/form`, `@k8ordo/framework`, `@k8ordo/router`, `@k8ordo/i18n` and `@k8ordo/color-scheme`, and is installed beside them. It has no dependencies and needs no setup.

## Quick start

```ts title="src/filter.ts"
import { field } from '@k8ordo/field';
import type { ValuesOf } from '@k8ordo/field';

export const filter = {
  q: field.string({ maxLength: 100 }),
  page: field.integer({ min: 1, default: 1 }),
  sort: field.enum(['new', 'old'], { default: 'new' }),
};

export type Filter = ValuesOf<typeof filter>;
// { q: string; page: number; sort: 'new' | 'old' }
```

```ts title="src/state.ts"
import { defineForm } from '@k8ordo/form';
import { definePageState } from '@k8ordo/state';

import { filter } from './filter';

export const listState = definePageState('list', { url: filter });
export const filterForm = defineForm({ fields: listState.url });
```

On `?page=abc`, the state reads `page` as its default, `1`. The GET form built from the same declaration renders `<input type="number" min="1" step="1">` and reports the same input as `badInput`.

## Who reads a declaration

| Package                | Reads it as                                           | Refuses                                                                                                                      |
| ---------------------- | ----------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------- |
| `@k8ordo/state`        | values in the URL, a history entry, storage, a cookie | `password`, `file`, `record`, `union`, `either`, `unknown`, `nullable`, `optional`, `required`, and `messages` outside `url` |
| `@k8ordo/form`         | a form's fields                                       | a `boolean` whose default is `true`, `record`, `union`, `either`, `unknown`, `nullable` and `optional`                       |
| `@k8ordo/framework`    | route `params` and `src/env.ts`                       | `password`, `file`, `record`, `union`, `either`, `unknown`, `nullable`, `optional` and `messages`                            |
| `@k8ordo/i18n`         | the `[locale]` param it builds                        | —                                                                                                                            |
| `@k8ordo/color-scheme` | the stored preference it declares                     | —                                                                                                                            |

A library outside the family that takes a [Standard Schema](https://standardschema.dev), such as the MCP TypeScript SDK, the AI SDK or Hono's validator, is handed `toStandardSchema(declaration)` from `@k8ordo/field/standard`.

To check a JSON value in your own code, such as a request body, call `parse(declaration, value)` of the same entry. It returns the typed value or the refusals.

## Rules

- Import `field` from `@k8ordo/field` alone. No other package exports one.
- A declaration is frozen plain data made by a builder. Never write one by hand.
- A value is read by where it comes from, and each place has a reader:
  - `read` reads a value as JSON holds it — an API's body, a tool's input — by type: `2` is a number and `'2'` is not.
  - `readText` reads the strings a URL, a form, an environment variable or a route param holds, spelling `'2'` into a number as a number input does.
  - `salvage` reads a value the application stored earlier, perhaps by an older declaration.
- What an absent value is depends on the reader too. `read` refuses it, unless the declaration is an `optional` or has a `default`, and refuses `null`, unless it is a `nullable` or an `unknown`. `readText` and `salvage` read an absent value as the default, or as the kind's empty value: `''` for text, `false` for a boolean, `[]` for a list, `{}` for a record, `undefined` for the rest.
- Input from outside is never thrown on. `read` and `readText` return the value with every refused part replaced by its fallback, and the list of what was refused. A place that salvages takes the value; a place that refuses looks at the issues.
- A mistake in a declaration throws by name where the builder is called: `field.integer: min 2 is above max 1`.
- There are no transforms. A value is read as its kind and nothing more, so a date stays a `'YYYY-MM-DD'` string.

## What it does not own

- Where a value lives: `@k8ordo/state`, `@k8ordo/form`, `@k8ordo/framework`.
- Showing a refusal to a visitor, and built-in words in the visitor's language: `@k8ordo/form`, with `@k8ordo/i18n`.
- Checks across fields, such as a confirmation that must match: `@k8ordo/form`'s rules.
- Asynchronous checks, such as whether a name is taken: the application's server code.

## Reference

- [Declaring values](references/declaring.md): `field`, the shared options, absence and the errors a builder throws
- [Text and numbers](references/text-and-numbers.md): `string`, `email`, `url`, `tel`, `password`, `number`, `integer`
- [Choices and dates](references/choices-and-dates.md): `boolean`, `enum`, `date`, `time`, `datetime`
- [Lists, objects and files](references/lists-and-objects.md): `list`, `object`, `record`, `union`, `either`, `unknown`, `nullable`, `optional`, `file`
- [Reading](references/reading.md): `read`, `readText`, `salvage`, `write`, `explain` and the flags
- [Standard Schema](references/standard-schema.md): `parse`, `toStandardSchema`, and the JSON Schema of each kind
- [Types](references/types.md): `Field`, `ValueOf`, `ValuesOf` and the data types
