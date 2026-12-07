# @k8ordo/field — Design Guide

`@k8ordo/field` declares a value once — its kind, its constraints, its
default, and the words a form shows when it refuses one — as plain data.
`field.integer({ min: 1, default: 1 })` returns
`{ '~kind': 'integer', min: 1, default: 1 }`, frozen, and every package that
takes a declaration reads that data for its own place: `@k8ordo/state` a URL
param, a history entry, Web Storage or a cookie; `@k8ordo/form` a form's
fields; `@k8ordo/framework` a route's params and the environment. One
declaration can serve two of them: a page state's url declaration is also a
GET form's fields.

Like every k8ordo package it uses only what has reached Baseline newly
available and ships no polyfills or legacy fallbacks. It imports nothing,
React included.

## What it does not own

- **Where a value lives.** A declaration says what a value is, never where it
  is kept. That is the package you hand it to: `@k8ordo/state` for the URL and
  storage, `@k8ordo/form` for a form, `@k8ordo/framework` for params and the
  environment.
- **What a place can hold.** Each of those packages refuses, as it is handed a
  declaration, what its place cannot hold — by type where it can, by name
  otherwise — and its own guide lists what it takes. The vocabulary is one;
  the places differ.
- **Transforms.** A declaration reads a value as what the place already holds
  — a string from a URL, JSON from storage — into its kind, and nothing more:
  no upper-casing, no `Date`, no union, no function that checks. A date stays
  its `'YYYY-MM-DD'` string, which is what an `<input type="date">` submits
  and what JSON keeps.
- **Asynchronous checks.** Whether a handle is taken is a question for the
  server; `@k8ordo/form` asks it.

## Declaring

```ts
import { field } from '@k8ordo/field';

const page = field.integer({ min: 1, default: 1 }); // number
const sort = field.enum(['new', 'old']); // 'new' | 'old' | undefined
const q = field.string({ maxLength: 100 }); // string
const tags = field.list(field.enum(['sale', 'new'])); // ('sale' | 'new')[]
const email = field.email({
  required: true,
  messages: { valueMissing: 'Enter your email address' },
}); // string
```

There is one builder per kind: `string`, `email`, `url`, `tel`, `password`,
`number`, `integer`, `boolean`, `enum`, `date`, `time`, `datetime`, `file`,
`list` and `object`. Each takes its own options, and an option the kind does
not take is a type error at that key — a `string` has no `min`. No `as const`
is needed: an enum's values and a default are read as literals.
[references/kinds.md](references/kinds.md) lists every builder, its options
and the value it reads as.

Two options mean the same on every kind:

- `required: true` refuses an absent value — `''` for text, an unchecked
  `boolean`, a file nobody chose — and takes `undefined` out of the value's
  type.
- `messages` gives a refusal the words to show, by flag, ahead of the ones a
  form has built in: `{ tooShort: 'At least 8 characters' }`. A word may be a
  function, called where it is shown, so a `() => text({ … })` of
  `@k8ordo/i18n` follows the current locale.

A builder refuses, by name, what it cannot make sense of: an option the kind
does not take (in a file that was never type-checked), `min` above `max`, an
enum with no values or one listed twice, a `pattern` the `v` flag does not
accept, and a `default` its own constraints refuse
(`field.integer: default 0 is refused by its own constraints (rangeUnderflow)`).

## Absence and the default

`undefined`, `null`, `''` (for every kind but text) and an empty `File` are
absent. An absent value reads as the `default`, else as the kind's empty value
— `''` for text, `false` for a boolean, `[]` for a list, each field's own for
an object — or `undefined` for a kind that has none. The value type says the
same: `field.integer()` is `number | undefined`, `field.integer({ default: 1 })`
and `field.integer({ required: true })` are `number`, and `field.string()` is
`string`.

## Naming the types

```ts
import { field } from '@k8ordo/field';
import type { ValueOf, ValuesOf } from '@k8ordo/field';

const filter = {
  q: field.string(),
  page: field.integer({ min: 1, default: 1 }),
};

type Page = ValueOf<typeof filter.page>; // number
type Filter = ValuesOf<typeof filter>; // { q: string; page: number }
```

A declaration's type is `Field<Value, Data>`: the value it reads as, and the
data it is. The data type keeps `required: true`, `messages` and a `boolean`'s
`default: true` as given, which is how a package refuses one by type — a page
state takes no required value, a form no `boolean` that defaults to `true`.
Every type a declaration's type is written with is exported, so a module that
exports a declaration has a `.d.ts` that names it.

## Reading a value yourself

The packages above read declarations for you. Where a value crosses a
boundary none of them owns — a JSON body, a message from another tab — `read`
parses it with the same rules:

```ts
import { explain, field, read } from '@k8ordo/field';

const body = field.object({
  title: field.string({ required: true, maxLength: 80 }),
  tags: field.list(field.string()),
});

const { value, issues } = read(body, await request.json());
if (issues.length > 0) {
  throw new Error(issues.map((issue) => explain(issue)).join('; '));
}
```

`read` never throws: it returns the value with every refused part replaced by
its fallback, and the issues, each with its path and its flag. A place that
salvages takes the value; one that refuses reads the issues first.
[references/reading.md](references/reading.md) has `read`, `write` and
`explain`, and every flag.

## What it guarantees

- A declaration is plain, frozen data. Any package reads one another package
  built, and nothing compares identities across copies.
- A refusal is named as the browser names it: the `ValidityState` flag HTML
  sets for the same mistake, so a form shows one message on both sides.
- `read` checks a value the way the browser checks the control a form derives
  from the declaration: a number in HTML's valid floating-point spelling, an
  email address by HTML's own pattern, a URL by `URL.canParse`, a `pattern`
  against the whole value with the `v` flag, a length in UTF-16 code units.
- `explain` never repeats the value it worded, so a refused secret never
  reaches a log.
