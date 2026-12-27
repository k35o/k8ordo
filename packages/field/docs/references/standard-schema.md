# Standard Schema

Checking a JSON value against a declaration, with `parse` in your own code, and with `toStandardSchema` in a library that takes any [Standard Schema](https://standardschema.dev): a tool's input for the MCP TypeScript SDK or the AI SDK, a validator of Hono. These exports come from `@k8ordo/field/standard`, which nothing else in the package loads.

## `parse`

```ts
function parse<const F extends Field>(
  field: F,
  input: unknown,
): Parsed<OutputOf<F>>;
```

Reads a value as JSON holds it — a request body, a response of another service — and returns either the value, typed, or why it was refused.

### Parameters

| Name    | Type      | Description               |
| ------- | --------- | ------------------------- |
| `field` | `Field`   | A declaration.            |
| `input` | `unknown` | A value as JSON holds it. |

### Returns

```ts
type Parsed<Value> =
  | { success: true; value: Value }
  | {
      success: false;
      issues: readonly {
        message: string;
        path: readonly (string | number)[];
      }[];
    };
```

### Behavior

- It accepts and refuses exactly what the `validate` of [`toStandardSchema`](#tostandardschema) does, with the same value and the same issues, and answers without a promise.
- It does not throw for a refused value. What a refusal becomes — a 400, `null`, an error of your own — is the caller's.
- To show a fallback beside the refusal, or to tell refusals apart by `flag`, use [`read`](reading.md#read).

### Errors

`parse: default "" is refused as a JSON value (tooShort) (at "note")`, a `TypeError`, for a `default` its own declaration refuses in JSON, whatever the input. `(at …)` is there for one inside another kind.

### Example

```ts
import { field } from '@k8ordo/field';
import { parse } from '@k8ordo/field/standard';

const order = field.object({
  id: field.integer({ min: 1 }),
  note: field.optional(field.string({ maxLength: 200 })),
});

const parsed = parse(order, await request.json());
if (!parsed.success) return Response.json(parsed.issues, { status: 400 });
await ship(parsed.value); // { id: number; note: string | undefined }
```

## `toStandardSchema`

```ts
function toStandardSchema<const F extends Field>(
  field: F,
): StandardSchema<InputOf<F>, OutputOf<F>>;
```

Wraps a declaration as a Standard Schema V1 that is also a Standard JSON Schema V1, to hand to a library. To check a value yourself, use [`parse`](#parse). The declaration stays the plain data it was.

### Parameters

| Name    | Type    | Description    |
| ------- | ------- | -------------- |
| `field` | `Field` | A declaration. |

### Returns

An object with one key, `~standard`, which the library reads:

| Key          | What it is                                                                                 |
| ------------ | ------------------------------------------------------------------------------------------ |
| `version`    | `1`.                                                                                       |
| `vendor`     | `'@k8ordo/field'`.                                                                         |
| `validate`   | Reads a value as [`read`](reading.md#read) does, and answers without a promise.            |
| `jsonSchema` | `input` and `output`, each taking `{ target }` and returning a JSON Schema.                |
| `types`      | Never set at run time. It carries the input and output types, which the library infers by. |

### Behavior

- `validate` gives `{ value }` when nothing was refused, and `{ issues }` otherwise. A value salvaged to its fallback is never returned as a success.
- An issue's `message` is [`explain`](reading.md#explain)'s and its `path` is `read`'s. A declaration's `messages` are a form's, and are not used here.
- A key has to be sent unless its declaration is an [`optional`](lists-and-objects.md#fieldoptional) or has a `default`, and `null` is refused unless it is a [`nullable`](lists-and-objects.md#fieldnullable) or an `unknown`. `''`, `false`, `[]` and `{}` are values. The types and the schemas say the same.
- `input` types and describes what a caller writes: a key with a `default` may be left out. `output` types and describes the value `validate` returns, where that key is always there.
- A declaration's `description` is written in both schemas, at any depth: on the property of an object, the `items` of a list, the values of a record, a variant of a union, a declaration of an either, and the object, the list, the record, the union or the either itself.
- `field.file()` validates a `File`, but has no JSON Schema.

### Targets

`target` is `'draft-2020-12'`, which the MCP SDK asks for, or `'draft-07'`, which the AI SDK asks for. The two differ in `$schema` alone.

### Errors

| Message                                                                                             | When                                                                                        |
| --------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------- |
| `toStandardSchema: target "openapi-3.0" is not one of "draft-2020-12", "draft-07"`                  | A JSON Schema is asked for in another target.                                               |
| `toStandardSchema: a file has no JSON Schema`, with ` (at "photos.[]")` for one inside another kind | A JSON Schema is asked for of a declared `file`.                                            |
| `toStandardSchema: default "" is refused as a JSON value (tooShort)`, with where it is as above     | A `default` its own declaration refuses in JSON: `''` for text with a constraint it breaks. |

The last is thrown where the declaration is wrapped, and the others where the JSON Schema is asked for. Each is a `TypeError`.

### Example

```ts title="src/search-tool.ts"
import { field } from '@k8ordo/field';
import { toStandardSchema } from '@k8ordo/field/standard';

const search = field.object({
  q: field.string({
    minLength: 1,
    maxLength: 100,
    description: 'Words to look for in the title.',
  }),
  page: field.integer({ min: 1, default: 1 }),
});

server.registerTool(
  'search',
  { inputSchema: toStandardSchema(search) },
  async ({ q, page }) => ({
    // q: string, page: number
    content: [{ type: 'text', text: await find(q, page) }],
  }),
);
```

The input schema it advertises:

```json
{
  "$schema": "https://json-schema.org/draft/2020-12/schema",
  "type": "object",
  "properties": {
    "q": {
      "type": "string",
      "minLength": 1,
      "maxLength": 100,
      "description": "Words to look for in the title."
    },
    "page": {
      "type": "integer",
      "minimum": 1,
      "maximum": 9007199254740991,
      "default": 1
    }
  },
  "required": ["q"]
}
```

## The JSON Schema of each kind

| Kind                        | JSON Schema                                                                                                                                                |
| --------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `string`, `tel`, `password` | `string`, with `minLength`, `maxLength` and `pattern`. `required` gives a `minLength` of 1.                                                                |
| `email`                     | The same, with the `pattern` of HTML's e-mail definition. The input adds `format: 'email'`.                                                                |
| `url`                       | The same, with a `description`. The input adds `format: 'uri'`.                                                                                            |
| `number`, `integer`         | `number` or `integer`, with `minimum`, `maximum` and, where it means the same, `multipleOf`. An `integer` always has both bounds.                          |
| `boolean`                   | `boolean`. `required` gives `const: true`, since `false` is refused.                                                                                       |
| `enum`                      | `string`, or `number` for numbers, with `enum`.                                                                                                            |
| `date`                      | `string` with `format: 'date'` and a `pattern` of the calendar, leap years included.                                                                       |
| `time`, `datetime`          | `string` with a `pattern`. No `format`: JSON Schema's `time` and `date-time` want an offset.                                                               |
| `list`                      | `array` with `items`, `minItems` and `maxItems`.                                                                                                           |
| `record`                    | `object` with the schema of its values as `additionalProperties`, `minProperties` and `maxProperties`.                                                     |
| `nullable`                  | `anyOf` of the schema of what it wraps and `{ type: 'null' }`.                                                                                             |
| `union`                     | `anyOf` of the `object` of each variant, whose key is an `enum` of its one name. There is no `type` beside the `anyOf`: the MCP SDK adds the one it needs. |
| `either`                    | `anyOf` of the schema of each declaration.                                                                                                                 |
| `unknown`                   | `{}`, which takes any value.                                                                                                                               |
| `optional`                  | The schema of what it wraps. Its key is not in `required`.                                                                                                 |
| `object`                    | `object` with `properties` and `required`. Other keys are allowed, as `read` ignores them.                                                                 |

- The input schema carries `default`, unless the field is `required` and never reads it.
- The input's `required` lists every key but an `optional` and one with a `default`. The output's lists every key but an `optional`.

## Where the two differ

JSON Schema cannot say every constraint. The input schema leans towards refusing what `validate` would take, and the output schema towards taking everything `validate` returns.

A constraint with no keyword is written in `description`, in English, so a model or a person still reads it:

- a `min` or `max` of a date or a time (`Not before 2026-01-01.`)
- a `step` counted from a `min` that is not a multiple of it (`In steps of 2 from 1.`), and in the output any `step` of a `number`, which `read` checks with a tolerance and `multipleOf` without one
- a `pattern` that only the `v` flag reads as declared, such as `[\p{L}--[a-z]]`, since validators use the `u` flag
- that a `url` is one the URL Standard parses

The declaration's own `description` comes first, and the constraint after it: `The first day. Not before 2026-01-01.` In a `nullable`, the declaration's is on the outside of the `anyOf`, and the constraint stays with what it holds for.

A value the input schema takes can still be refused by `validate`:

- one that breaks a constraint written in `description`
- text with characters outside the Basic Multilingual Plane, such as most emoji: `maxLength` counts UTF-16 code units and JSON Schema counts code points
- a URI the URL Standard does not parse, such as `http://`

A value the input schema refuses can be taken by `validate`:

- an e-mail or a URL that RFC 5321 or RFC 3986 refuses, such as `a..b@c.d` or `https://例え.jp`, where the validator checks `format`
- text whose `minLength` is met in UTF-16 code units alone. The output's `minLength` is halved for it
- a multiple of a fractional `step`, such as `0.3` for `0.1`, where the validator divides without a tolerance

## Types

| Type                            | What it is                                                                              |
| ------------------------------- | --------------------------------------------------------------------------------------- |
| `StandardSchema<Input, Output>` | What `toStandardSchema` returns. It fits `StandardSchemaV1` and `StandardJSONSchemaV1`. |
| `Parsed<Value>`                 | What `parse` returns.                                                                   |
| `InputOf<F>`                    | What a caller writes for a declaration.                                                 |
| `InputsOf<Fields>`              | `InputOf` over a record of declarations.                                                |
| `OutputOf<F>`                   | What `parse` and `validate` return: `undefined` only where an `optional` stands.        |

[`ValueOf`](types.md#valueof-and-valuesof) is the value a form, a state or a route param gives, where a control left empty reads as `undefined`. A type annotation such as `Field<number, NumberData>` drops the mark of a `default`, and `InputOf` then asks for the key.
