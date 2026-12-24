# Standard Schema

Handing a declaration to a library that takes any [Standard Schema](https://standardschema.dev): a tool's input for the MCP TypeScript SDK or the AI SDK, a validator of Hono. These exports come from `@k8ordo/field/standard`, which nothing else in the package loads.

## `toStandardSchema`

```ts
function toStandardSchema<const F extends Field>(
  field: F,
): StandardSchema<InputOf<F>, ValueOf<F>>;
```

Wraps a declaration as a Standard Schema V1 that is also a Standard JSON Schema V1. The declaration stays the plain data it was.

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
- `input` types and describes what a caller writes: a key is optional when leaving it out is accepted. `output` types and describes the value `validate` returns.
- `null` stands for an absent value, as it does to `read`. Neither the input type nor the input schema offers it: leave the key out. In a [`nullable`](lists-and-objects.md#fieldnullable) it is a value, which both offer, and the key is required. An [`optional`](lists-and-objects.md#fieldoptional) refuses it, as its schema does.
- A declaration's `description` is written in both schemas, at any depth: on the property of an object, the `items` of a list, the values of a record, a variant of a union, a declaration of an either, and the object, the list, the record, the union or the either itself.
- `field.file()` validates a `File`, but has no JSON Schema.

### Targets

`target` is `'draft-2020-12'`, which the MCP SDK asks for, or `'draft-07'`, which the AI SDK asks for. The two differ in `$schema` alone.

### Errors

| Message                                                                                             | When                                             |
| --------------------------------------------------------------------------------------------------- | ------------------------------------------------ |
| `toStandardSchema: target "openapi-3.0" is not one of "draft-2020-12", "draft-07"`                  | A JSON Schema is asked for in another target.    |
| `toStandardSchema: a file has no JSON Schema`, with ` (at "photos.[]")` for one inside another kind | A JSON Schema is asked for of a declared `file`. |

Both are a `TypeError`, thrown where the JSON Schema is asked for. The wrapping itself never throws.

### Example

```ts title="src/search-tool.ts"
import { field } from '@k8ordo/field';
import { toStandardSchema } from '@k8ordo/field/standard';

const search = field.object({
  q: field.string({
    required: true,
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
| `either`                    | `anyOf` of the schema of each declaration. Text is held to its constraints, `''` included.                                                                 |
| `unknown`                   | `{}`, which takes any value.                                                                                                                               |
| `optional`                  | The schema of what it wraps. Its key is not in `required`.                                                                                                 |
| `present`                   | The schema of what it wraps, held to its constraints alone: nothing is added against an empty value. Its key is in `required`.                             |
| `object`                    | `object` with `properties` and `required`. Other keys are allowed, as `read` ignores them.                                                                 |

- The input schema carries `default`, unless the field is `required` and never reads it.
- The input's `required` lists the keys whose absence is refused, a list with a `min` and no default, and a record with a `min`, included. The output's lists the keys that always hold a value: every key but one that can read as `undefined`.
- The output lets text that is not `required` be `''`, whatever its constraints, since that is what an absent one reads as. Text directly inside a `nullable`, an `optional`, a `present` or an `either` is held to them.

## Where the two differ

JSON Schema cannot say every constraint. The input schema leans towards refusing what `validate` would take, and the output schema towards taking everything `validate` returns.

A constraint with no keyword is written in `description`, in English, so a model or a person still reads it:

- a `min` or `max` of a date or a time (`Not before 2026-01-01.`)
- a `step` counted from a `min` that is not a multiple of it (`In steps of 2 from 1.`), and in the output any `step` of a `number`, which `read` checks with a tolerance and `multipleOf` without one
- a `pattern` that only the `v` flag reads as declared, such as `[\p{L}--[a-z]]`, since validators use the `u` flag
- that a `url` is one the URL Standard parses

The declaration's own `description` comes first, and the constraint after it: `The first day. Not before 2026-01-01.` In the output of text that may be `''`, the declaration's is on the outside of the `anyOf`, and the constraint stays with the text it holds for. A `nullable` is written the same way, with the description of what it wraps outside.

A value the input schema takes can still be refused by `validate`:

- one that breaks a constraint written in `description`
- text with characters outside the Basic Multilingual Plane, such as most emoji: `maxLength` counts UTF-16 code units and JSON Schema counts code points
- a URI the URL Standard does not parse, such as `http://`

A value the input schema refuses can be taken by `validate`:

- outside a `nullable`, an `optional`, a `present` and an `either`, `null`, and `''` for text that is not `required` but has constraints
- an e-mail or a URL that RFC 5321 or RFC 3986 refuses, such as `a..b@c.d` or `https://例え.jp`, where the validator checks `format`
- text whose `minLength` is met in UTF-16 code units alone. The output's `minLength` is halved for it
- a multiple of a fractional `step`, such as `0.3` for `0.1`, where the validator divides without a tolerance

## Types

| Type                            | What it is                                                                              |
| ------------------------------- | --------------------------------------------------------------------------------------- |
| `StandardSchema<Input, Output>` | What `toStandardSchema` returns. It fits `StandardSchemaV1` and `StandardJSONSchemaV1`. |
| `InputOf<F>`                    | What a caller writes for a declaration.                                                 |
| `InputsOf<Fields>`              | `InputOf` over a record of declarations.                                                |

`InputOf` leaves a list or a record optional even when it has a `min` and no default, which the type does not carry. The input schema and `validate` require it.
