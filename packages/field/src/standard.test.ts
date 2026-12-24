import { describe, expect, expectTypeOf, it } from 'vitest';

import { field } from './field';
import type { Field } from './kinds';
import { toStandardSchema } from './standard';

type Json = Record<string, unknown>;

const target = 'draft-2020-12';

const withoutDialect = (schema: Json): Json =>
  Object.fromEntries(
    Object.entries(schema).filter(([keyword]) => keyword !== '$schema'),
  );

const input = (declared: Field): Json =>
  withoutDialect(
    toStandardSchema(declared)['~standard'].jsonSchema.input({ target }),
  );

const output = (declared: Field): Json =>
  withoutDialect(
    toStandardSchema(declared)['~standard'].jsonSchema.output({ target }),
  );

const validate = (declared: Field, value: unknown) =>
  toStandardSchema(declared)['~standard'].validate(value);

const isRecord = (value: unknown): value is Json =>
  typeof value === 'object' && value !== null && !Array.isArray(value);

// 文字列で運ばれた JSON は undefined のキーを落とす。structuredClone は落とさない
const carried = (value: unknown): unknown => {
  const text = JSON.stringify(value);
  return JSON.parse(text);
};

const count = (value: string): number => Array.from(value).length;

// この入口が書くキーワードだけの、JSON Schema の意味どおりの検証。知らない
// キーワードは投げるので、書き足したのに確かめていないものが残らない
const KEYWORDS: Readonly<
  Record<string, (value: unknown, given: never, schema: Json) => boolean>
> = {
  type: (value, given: string) => {
    switch (given) {
      case 'array':
        return Array.isArray(value);
      case 'object':
        return isRecord(value);
      case 'integer':
        return Number.isInteger(value);
      case 'null':
        return value === null;
      default:
        return typeof value === given;
    }
  },
  const: (value, given: unknown) => value === given,
  enum: (value, given: readonly unknown[]) => given.includes(value),
  minLength: (value, given: number) =>
    typeof value !== 'string' || count(value) >= given,
  maxLength: (value, given: number) =>
    typeof value !== 'string' || count(value) <= given,
  pattern: (value, given: string) =>
    typeof value !== 'string' || new RegExp(given, 'u').test(value),
  minimum: (value, given: number) =>
    typeof value !== 'number' || value >= given,
  maximum: (value, given: number) =>
    typeof value !== 'number' || value <= given,
  multipleOf: (value, given: number) =>
    typeof value !== 'number' || Number.isInteger(value / given),
  minItems: (value, given: number) =>
    !Array.isArray(value) || value.length >= given,
  maxItems: (value, given: number) =>
    !Array.isArray(value) || value.length <= given,
  minProperties: (value, given: number) =>
    !isRecord(value) || Object.keys(value).length >= given,
  maxProperties: (value, given: number) =>
    !isRecord(value) || Object.keys(value).length <= given,
  additionalProperties: (value, given: Json, { properties = {} }) =>
    !isRecord(value) ||
    Object.entries(value).every(
      ([key, each]) =>
        Object.hasOwn(properties as Json, key) || accepts(given, each),
    ),
  items: (value, given: Json) =>
    !Array.isArray(value) || value.every((each) => accepts(given, each)),
  required: (value, given: readonly string[]) =>
    !isRecord(value) || given.every((key) => Object.hasOwn(value, key)),
  properties: (value, given: Readonly<Record<string, Json>>) =>
    !isRecord(value) ||
    Object.entries(given).every(
      ([key, child]) =>
        !Object.hasOwn(value, key) || accepts(child, value[key]),
    ),
  anyOf: (value, given: readonly Json[]) =>
    given.some((each) => accepts(each, value)),
  allOf: (value, given: readonly Json[]) =>
    given.every((each) => accepts(each, value)),
  // 注釈
  description: () => true,
  default: () => true,
  format: () => true,
};

function accepts(schema: Json, value: unknown): boolean {
  return Object.entries(schema).every(([keyword, given]) => {
    const check = KEYWORDS[keyword];
    if (check === undefined) throw new Error(`unchecked keyword ${keyword}`);
    return check(value, given as never, schema);
  });
}

describe('validate', () => {
  it('returns the value read, with defaults filled in', () => {
    const search = field.object({
      q: field.string(),
      page: field.integer({ min: 1, default: 1 }),
    });

    expect(validate(search, { q: 'a' })).toStrictEqual({
      value: { q: 'a', page: 1 },
    });
  });

  it('refuses with the words of explain at the path, and no salvaged value', () => {
    const search = field.object({
      page: field.integer({ min: 1, default: 1 }),
      tags: field.list(field.string({ maxLength: 2 })),
    });

    expect(validate(search, { page: 0, tags: ['ab', 'abc'] })).toStrictEqual({
      issues: [
        { message: 'is below 1', path: ['page'] },
        { message: 'is longer than 2 characters', path: ['tags', 1] },
      ],
    });
  });

  it('reads a JSON value by its type, never a string spelling one', () => {
    expect(validate(field.integer(), '2')).toStrictEqual({
      issues: [{ message: 'is not a number', path: [] }],
    });
  });

  it('takes a file, which only JSON Schema cannot describe', () => {
    const file = new File(['a'], 'a.txt');

    expect(validate(field.file({ required: true }), file)).toStrictEqual({
      value: file,
    });
  });
});

describe('the wrapper', () => {
  it('leaves the declaration as it was', () => {
    const page = field.integer({ min: 1 });
    toStandardSchema(page);

    expect(page).toStrictEqual({ '~kind': 'integer', min: 1 });
  });

  it('names the version of the standard and its vendor', () => {
    expect(toStandardSchema(field.string())['~standard']).toMatchObject({
      version: 1,
      vendor: '@k8ordo/field',
    });
  });
});

describe('the target', () => {
  it.each([
    ['draft-2020-12', 'https://json-schema.org/draft/2020-12/schema'],
    ['draft-07', 'http://json-schema.org/draft-07/schema#'],
  ])('%s names its dialect at the root alone', (each, dialect) => {
    const { jsonSchema } = toStandardSchema(
      field.object({ on: field.boolean() }),
    )['~standard'];

    expect(jsonSchema.input({ target: each })).toStrictEqual({
      $schema: dialect,
      type: 'object',
      properties: { on: { type: 'boolean' } },
    });
  });

  it('refuses a target it does not write', () => {
    const { jsonSchema } = toStandardSchema(field.string())['~standard'];

    expect(() => jsonSchema.output({ target: 'openapi-3.0' })).toThrow(
      new TypeError(
        'toStandardSchema: target "openapi-3.0" is not one of "draft-2020-12", "draft-07"',
      ),
    );
  });
});

describe('the JSON Schema of each kind', () => {
  it('requires text of a required one, and takes "" back from an optional one', () => {
    expect(input(field.string({ required: true }))).toStrictEqual({
      type: 'string',
      minLength: 1,
    });
    expect(input(field.string({ minLength: 3, maxLength: 9 }))).toStrictEqual({
      type: 'string',
      minLength: 3,
      maxLength: 9,
    });
    expect(output(field.string({ minLength: 3, maxLength: 9 }))).toStrictEqual({
      anyOf: [{ const: '' }, { type: 'string', minLength: 2, maxLength: 9 }],
    });
  });

  it('anchors a pattern, which JSON Schema looks for anywhere', () => {
    expect(input(field.string({ pattern: 'a|b' }))).toStrictEqual({
      type: 'string',
      pattern: '^(?:a|b)$',
    });
  });

  it.each([String.raw`[\p{L}--[a-z]]+`, '[!--b]', '[a&&b]'])(
    'describes the pattern %s, which the u flag refuses or reads otherwise',
    (pattern) => {
      expect(input(field.string({ pattern }))).toStrictEqual({
        type: 'string',
        description: `Matches the regular expression /^(?:${pattern})$/v.`,
      });
    },
  );

  it.each(['a--b&&c', String.raw`\[--`, String.raw`[&\-&]`])(
    'keeps the pattern %s, whose doubled signs are no operator of a class',
    (pattern) => {
      expect(input(field.string({ pattern }))).toStrictEqual({
        type: 'string',
        pattern: `^(?:${pattern})$`,
      });
    },
  );

  it('keeps both patterns of an email that declares its own', () => {
    expect(
      input(field.email({ pattern: String.raw`.+@example\.com` })),
    ).toStrictEqual({
      type: 'string',
      format: 'email',
      allOf: [
        { pattern: expect.stringContaining('@') as string },
        { pattern: String.raw`^(?:.+@example\.com)$` },
      ],
    });
  });

  it('describes a URL, and hints at its format to a caller alone', () => {
    expect(input(field.url())).toStrictEqual({
      type: 'string',
      format: 'uri',
      description: 'An absolute URL.',
    });
    expect(output(field.url())).toStrictEqual({
      type: 'string',
      description: 'An absolute URL.',
    });
  });

  it('compares min with the step at the scale of the two', () => {
    expect(input(field.number({ min: 1_000_000.2, step: 0.1 }))).toStrictEqual({
      type: 'number',
      minimum: 1_000_000.2,
      multipleOf: 0.1,
    });
    expect(input(field.integer({ min: 1, step: 1e10 }))).toStrictEqual({
      type: 'integer',
      minimum: 1,
      maximum: Number.MAX_SAFE_INTEGER,
      description: 'In steps of 10000000000 from 1.',
    });
  });

  it('writes a step as multipleOf only when both count from the same place', () => {
    expect(input(field.integer({ min: 10, max: 50, step: 5 }))).toStrictEqual({
      type: 'integer',
      minimum: 10,
      maximum: 50,
      multipleOf: 5,
    });
    expect(input(field.integer({ min: 1, step: 2 }))).toStrictEqual({
      type: 'integer',
      minimum: 1,
      maximum: Number.MAX_SAFE_INTEGER,
      description: 'In steps of 2 from 1.',
    });
    expect(input(field.number({ step: 0.1 }))).toStrictEqual({
      type: 'number',
      multipleOf: 0.1,
    });
    expect(output(field.number({ step: 0.1 }))).toStrictEqual({
      type: 'number',
      description: 'In steps of 0.1 from 0.',
    });
  });

  it('gives an integer the ends it stops at, on both sides', () => {
    const ends = {
      type: 'integer',
      minimum: -9_007_199_254_740_991,
      maximum: 9_007_199_254_740_991,
    };
    expect(input(field.integer())).toStrictEqual(ends);
    expect(output(field.integer())).toStrictEqual(ends);
    expect(input(field.integer({ min: 1, max: 9 }))).toStrictEqual({
      type: 'integer',
      minimum: 1,
      maximum: 9,
    });
  });

  it('takes true alone for a required boolean', () => {
    expect(input(field.boolean({ required: true }))).toStrictEqual({
      type: 'boolean',
      const: true,
    });
  });

  it('lists the values of an enum', () => {
    expect(input(field.enum(['new', 'old'], { default: 'new' }))).toStrictEqual(
      {
        type: 'string',
        enum: ['new', 'old'],
        default: 'new',
      },
    );
  });

  it('lists the numbers of an enum as numbers', () => {
    expect(input(field.enum([1, 2]))).toStrictEqual({
      type: 'number',
      enum: [1, 2],
    });
  });

  it('describes the bounds of a date', () => {
    expect(
      input(field.date({ min: '2026-01-01', max: '2026-12-31' })),
    ).toMatchObject({
      type: 'string',
      format: 'date',
      description: 'Not before 2026-01-01. Not after 2026-12-31.',
    });
  });

  it.each([field.time(), field.datetime()])(
    'gives no format to a $~kind, since the format of JSON Schema wants an offset',
    (declared) => {
      expect(input(declared)).not.toHaveProperty('format');
    },
  );

  it('counts the items of a list', () => {
    expect(
      input(field.list(field.number(), { min: 1, max: 3, default: [1] })),
    ).toStrictEqual({
      type: 'array',
      items: { type: 'number' },
      minItems: 1,
      maxItems: 3,
      default: [1],
    });
  });

  it.each(['draft-2020-12', 'draft-07'])(
    'describes the values of a record under any key in %s',
    (dialect) => {
      const { jsonSchema } = toStandardSchema(
        field.record(
          field.integer({ min: 0, max: 9, description: 'A count.' }),
          {
            min: 1,
            max: 5,
            description: 'Counts by name.',
          },
        ),
      )['~standard'];
      for (const schema of [
        jsonSchema.input({ target: dialect }),
        jsonSchema.output({ target: dialect }),
      ]) {
        expect(withoutDialect(schema)).toStrictEqual({
          type: 'object',
          additionalProperties: {
            type: 'integer',
            minimum: 0,
            maximum: 9,
            description: 'A count.',
          },
          minProperties: 1,
          maxProperties: 5,
          description: 'Counts by name.',
        });
      }
    },
  );

  it.each(['draft-2020-12', 'draft-07'])(
    'describes each variant of a union with the value its key has in %s',
    (dialect) => {
      const { jsonSchema } = toStandardSchema(
        field.union(
          'kind',
          {
            text: field.object(
              { quote: field.string({ required: true }) },
              { description: 'A passage.' },
            ),
            block: field.object({ at: field.integer({ min: 0, max: 9 }) }),
          },
          { description: 'What is commented on.' },
        ),
      )['~standard'];
      for (const schema of [
        jsonSchema.input({ target: dialect }),
        jsonSchema.output({ target: dialect }),
      ]) {
        expect(withoutDialect(schema)).toStrictEqual({
          anyOf: [
            {
              type: 'object',
              properties: {
                kind: { type: 'string', enum: ['text'] },
                quote: { type: 'string', minLength: 1 },
              },
              required: ['kind', 'quote'],
              description: 'A passage.',
            },
            {
              type: 'object',
              properties: {
                kind: { type: 'string', enum: ['block'] },
                at: { type: 'integer', minimum: 0, maximum: 9 },
              },
              required: ['kind'],
            },
          ],
          description: 'What is commented on.',
        });
      }
    },
  );

  it('requires the key of a union on both sides', () => {
    const declared = field.object({
      target: field.union('kind', { a: field.object({}) }),
    });
    expect(input(declared).required).toStrictEqual(['target']);
    expect(output(declared).required).toStrictEqual(['target']);
  });

  it('says nothing of an unknown but its description, and asks for a required one', () => {
    const declared = field.object({
      body: field.unknown({ description: 'What was sent.' }),
      id: field.unknown({ required: true }),
    });
    for (const schema of [input(declared), output(declared)]) {
      expect(schema).toStrictEqual({
        type: 'object',
        properties: { body: { description: 'What was sent.' }, id: {} },
        required: ['id'],
      });
    }
  });

  it('asks a caller for a record only when it has a min, and always returns one', () => {
    const declared = field.object({
      labels: field.record(field.string()),
      times: field.record(field.string(), { min: 1 }),
    });
    expect(input(declared).required).toStrictEqual(['times']);
    expect(output(declared).required).toStrictEqual(['labels', 'times']);
  });

  it('gives a nullable null beside the kind inside, which "" is no exception to', () => {
    const note = field.nullable(
      field.string({ minLength: 1, description: 'A note.' }),
    );
    const schema = {
      description: 'A note.',
      anyOf: [{ type: 'string', minLength: 1 }, { type: 'null' }],
    };
    expect(input(note)).toStrictEqual(schema);
    expect(output(note)).toStrictEqual(schema);
  });

  it('keeps a constraint in words on what a nullable holds, apart from null', () => {
    expect(
      input(field.nullable(field.url({ description: 'The page.' }))),
    ).toStrictEqual({
      description: 'The page.',
      anyOf: [
        { type: 'string', format: 'uri', description: 'An absolute URL.' },
        { type: 'null' },
      ],
    });
  });

  it('requires the key of a nullable on both sides', () => {
    const row = field.object({ at: field.nullable(field.string()) });
    expect(input(row).required).toStrictEqual(['at']);
    expect(output(row).required).toStrictEqual(['at']);
  });

  it('writes an optional as the kind inside, and leaves its key out of required', () => {
    const search = field.object({
      type: field.optional(
        field.string({ minLength: 1, description: 'A kind.' }),
      ),
    });
    const schema = {
      type: 'object',
      properties: {
        type: { type: 'string', minLength: 1, description: 'A kind.' },
      },
    };
    expect(input(search)).toStrictEqual(schema);
    expect(output(search)).toStrictEqual(schema);
  });

  it('writes an optional nullable as the nullable, its key left out of required', () => {
    const row = field.object({
      note: field.optional(
        field.nullable(field.string({ description: 'A note.' })),
      ),
    });
    expect(output(row)).toStrictEqual({
      type: 'object',
      properties: {
        note: {
          description: 'A note.',
          anyOf: [{ type: 'string' }, { type: 'null' }],
        },
      },
    });
  });

  it('writes an either as an anyOf of its declarations, each with its words', () => {
    const report = field.object({
      message: field.either(
        [
          field.string({ minLength: 1, description: 'One line.' }),
          field.list(field.string(), { description: 'Several.' }),
        ],
        { description: 'What to say.' },
      ),
      cols: field.optional(
        field.either([field.enum([1, 2]), field.enum(['auto'])]),
      ),
    });
    const schema = {
      type: 'object',
      properties: {
        message: {
          anyOf: [
            { type: 'string', minLength: 1, description: 'One line.' },
            {
              type: 'array',
              items: { type: 'string' },
              description: 'Several.',
            },
          ],
          description: 'What to say.',
        },
        cols: {
          anyOf: [
            { type: 'number', enum: [1, 2] },
            { type: 'string', enum: ['auto'] },
          ],
        },
      },
      required: ['message'],
    };
    expect(input(report)).toStrictEqual(schema);
    expect(output(report)).toStrictEqual(schema);
  });

  it('writes a present as the kind inside on both sides, its key required', () => {
    const report = field.object({
      type: field.present(field.string({ description: 'A kind.' })),
      tags: field.present(field.list(field.string())),
      body: field.present(field.record(field.unknown())),
    });
    const schema = {
      type: 'object',
      properties: {
        type: { type: 'string', description: 'A kind.' },
        tags: { type: 'array', items: { type: 'string' } },
        body: { type: 'object', additionalProperties: {} },
      },
      required: ['type', 'tags', 'body'],
    };
    expect(input(report)).toStrictEqual(schema);
    expect(output(report)).toStrictEqual(schema);
  });

  it('writes a nullable and an optional alike in both dialects', () => {
    const { jsonSchema } = toStandardSchema(
      field.object({
        note: field.nullable(field.string()),
        type: field.optional(field.string({ minLength: 1 })),
        id: field.optional(field.integer()),
      }),
    )['~standard'];
    const { $schema: _, ...draft07 } = jsonSchema.input({ target: 'draft-07' });

    expect(draft07).toStrictEqual({
      type: 'object',
      properties: {
        note: { anyOf: [{ type: 'string' }, { type: 'null' }] },
        type: { type: 'string', minLength: 1 },
        id: {
          type: 'integer',
          minimum: -9_007_199_254_740_991,
          maximum: 9_007_199_254_740_991,
        },
      },
      required: ['note'],
    });
    expect(
      withoutDialect(jsonSchema.input({ target: 'draft-2020-12' })),
    ).toStrictEqual(draft07);
  });

  it('requires of a caller what an absence is refused for, and of a value what is always there', () => {
    const declared = field.object({
      name: field.string({ required: true }),
      note: field.string(),
      size: field.integer(),
      page: field.integer({ default: 1 }),
      tags: field.list(field.string(), { min: 1 }),
      nested: field.object({ on: field.boolean({ required: true }) }),
      loose: field.object({ on: field.boolean() }),
    });

    expect(input(declared).required).toStrictEqual(['name', 'tags', 'nested']);
    expect(output(declared).required).toStrictEqual([
      'name',
      'note',
      'page',
      'tags',
      'nested',
      'loose',
    ]);
  });

  it('writes a default for a caller alone, and none that a required field never reads', () => {
    expect(input(field.number({ default: 1 }))).toStrictEqual({
      type: 'number',
      default: 1,
    });
    expect(output(field.number({ default: 1 }))).toStrictEqual({
      type: 'number',
    });
    expect(input(field.number({ default: 1, required: true }))).toStrictEqual({
      type: 'number',
    });
  });

  it('shares nothing with the declaration that a consumer could change', () => {
    const declared = field.list(field.string(), { default: ['a'] });
    (input(declared).default as string[]).push('b');

    expect(input(declared).default).toStrictEqual(['a']);
  });

  it('refuses a file by where it is', () => {
    expect(() => input(field.file())).toThrow(
      new TypeError('toStandardSchema: a file has no JSON Schema'),
    );
    expect(() =>
      output(field.object({ photos: field.list(field.file()) })),
    ).toThrow(
      new TypeError(
        'toStandardSchema: a file has no JSON Schema (at "photos.[]")',
      ),
    );
  });
});

describe('a description', () => {
  const words = { description: 'Which one.' };

  it.each<{ readonly kind: string; readonly declared: Field }>([
    { kind: 'string', declared: field.string(words) },
    { kind: 'email', declared: field.email(words) },
    { kind: 'tel', declared: field.tel(words) },
    { kind: 'password', declared: field.password(words) },
    { kind: 'number', declared: field.number(words) },
    { kind: 'integer', declared: field.integer(words) },
    { kind: 'boolean', declared: field.boolean(words) },
    { kind: 'enum', declared: field.enum(['a'], words) },
    { kind: 'date', declared: field.date(words) },
    { kind: 'time', declared: field.time(words) },
    { kind: 'datetime', declared: field.datetime(words) },
    { kind: 'list', declared: field.list(field.string(), words) },
    { kind: 'object', declared: field.object({}, words) },
  ])('of a $kind is written on both sides', ({ declared }) => {
    expect(input(declared).description).toBe('Which one.');
    expect(output(declared).description).toBe('Which one.');
  });

  it.each<{ readonly declared: Field; readonly description: string }>([
    {
      declared: field.url(words),
      description: 'Which one. An absolute URL.',
    },
    {
      declared: field.integer({ ...words, min: 1, step: 2 }),
      description: 'Which one. In steps of 2 from 1.',
    },
    {
      declared: field.date({ ...words, min: '2026-01-01', max: '2026-12-31' }),
      description: 'Which one. Not before 2026-01-01. Not after 2026-12-31.',
    },
    {
      declared: field.string({ ...words, required: true, pattern: '[!--b]' }),
      description: 'Which one. Matches the regular expression /^(?:[!--b])$/v.',
    },
  ])(
    'comes ahead of the constraints in words: $description',
    ({ declared, description }) => {
      expect(input(declared).description).toBe(description);
      expect(output(declared).description).toBe(description);
    },
  );

  it('is written once, around the "" an optional text may be', () => {
    expect(
      output(field.string({ ...words, minLength: 3, maxLength: 9 })),
    ).toStrictEqual({
      description: 'Which one.',
      anyOf: [{ const: '' }, { type: 'string', minLength: 2, maxLength: 9 }],
    });
  });

  it('leaves the constraint in words on the text it holds for, not on ""', () => {
    expect(output(field.url({ ...words, minLength: 3 }))).toStrictEqual({
      description: 'Which one.',
      anyOf: [
        { const: '' },
        { type: 'string', minLength: 2, description: 'An absolute URL.' },
      ],
    });
  });

  it('stays on the declaration it was written on, however deep', () => {
    const declared = field.object(
      {
        tags: field.list(field.string({ description: 'One tag.' }), {
          description: 'The tags.',
        }),
        range: field.object(
          { from: field.date({ description: 'The first day.' }) },
          { description: 'The days.' },
        ),
        plain: field.string(),
      },
      { description: 'A search.' },
    );
    const properties = {
      tags: {
        type: 'array',
        items: { type: 'string', description: 'One tag.' },
        description: 'The tags.',
      },
      range: {
        type: 'object',
        properties: {
          from: {
            type: 'string',
            format: 'date',
            pattern: expect.any(String) as string,
            description: 'The first day.',
          },
        },
        description: 'The days.',
      },
      plain: { type: 'string' },
    };

    expect(input(declared)).toStrictEqual({
      type: 'object',
      properties,
      description: 'A search.',
    });
    expect(output(declared)).toStrictEqual({
      type: 'object',
      properties,
      required: ['tags', 'range', 'plain'],
      description: 'A search.',
    });
  });

  it('that is empty is not written', () => {
    expect(input(field.string({ description: '' }))).toStrictEqual({
      type: 'string',
    });
    expect(input(field.url({ description: '' })).description).toBe(
      'An absolute URL.',
    );
  });

  it('changes nothing validate answers', () => {
    const page = field.integer({ ...words, min: 1 });

    expect(validate(page, 2)).toStrictEqual({ value: 2 });
    expect(validate(page, 0)).toStrictEqual({
      issues: [{ message: 'is below 1', path: [] }],
    });
  });
});

// input は validate が拒む値を通さず、output は validate が返した値を拒まない。
// 書ききれない差は、値を挙げて残す
describe('the JSON Schema and validate agree', () => {
  type Case = {
    readonly name: string;
    readonly declared: Field;
    readonly values: readonly unknown[];
    /** Values the input schema takes and `validate` refuses. */
    readonly wider?: readonly unknown[];
    /** Values the input schema refuses and `validate` takes. */
    readonly narrower?: readonly unknown[];
  };

  const DATES = [
    '2026-02-28',
    '2026-02-29',
    '2024-02-29',
    '1900-02-29',
    '2000-02-29',
    '0004-02-29',
    '0000-01-01',
    '0001-01-01',
    '2026-04-31',
    '2026-12-31',
    '2026-13-01',
    '2026-00-10',
    '2026-1-1',
    '',
  ];
  const TIMES = [
    '00:00',
    '23:59:59.999',
    '24:00',
    '12:30:60',
    '9:00',
    '12:30Z',
  ];
  const TEXTS = ['', 'a', 'ab', 'abc', 'abcd', 'xaby', 'a b', 1];
  const NUMBERS = [-1, 0, 0.5, 1, 1.5, 2, 3, 4, 10, 11, '2'];

  const CASES: readonly Case[] = [
    {
      name: 'string',
      declared: field.string(),
      values: [...TEXTS, null],
      narrower: [null],
    },
    {
      name: 'required string',
      declared: field.string({ required: true }),
      values: [...TEXTS, null],
    },
    {
      name: 'string with a pattern',
      declared: field.string({ pattern: 'ab|cd?' }),
      values: TEXTS,
      narrower: [''],
    },
    {
      name: 'string with a pattern of the v flag',
      declared: field.string({ pattern: '[!--b]' }),
      values: ['!', '-', '"'],
      wider: ['-', '"'],
    },
    {
      name: 'string counted in UTF-16 code units',
      declared: field.string({ minLength: 2, maxLength: 3 }),
      values: ['', 'a', 'ab', 'abcd', '😀', '😀😀'],
      wider: ['😀😀'],
      narrower: ['', '😀'],
    },
    {
      name: 'email',
      declared: field.email(),
      values: ['a@b', 'a..b@c.d', '"a b"@c', 'a@[127.0.0.1]', 'a', ''],
      narrower: [''],
    },
    {
      name: 'email with a pattern',
      declared: field.email({ required: true, pattern: 'a.*' }),
      values: ['a@b', 'b@b', 'a', ''],
    },
    {
      name: 'tel',
      declared: field.tel({ maxLength: 3 }),
      values: TEXTS,
    },
    {
      name: 'password',
      declared: field.password({ required: true, minLength: 3 }),
      values: TEXTS,
    },
    {
      name: 'url',
      declared: field.url(),
      values: ['https://a.b', 'https://例え.jp', ' http://a ', '/a', ''],
      wider: ['/a'],
    },
    {
      name: 'number',
      declared: field.number({ min: 0, max: 10 }),
      values: [...NUMBERS, null],
      narrower: [null],
    },
    {
      name: 'number with a step',
      declared: field.number({ step: 0.1 }),
      values: [0.1, 0.2, 0.25, 0.1 + 0.2],
      narrower: [0.1 + 0.2],
    },
    {
      name: 'integer',
      declared: field.integer(),
      values: [
        ...NUMBERS,
        Number.MIN_SAFE_INTEGER,
        Number.MAX_SAFE_INTEGER,
        2 ** 53,
        -(2 ** 53),
        1e300,
      ],
    },
    {
      name: 'integer with a step',
      declared: field.integer({ min: 2, step: 2 }),
      values: NUMBERS,
    },
    {
      name: 'integer with a large step',
      declared: field.integer({ step: 1e10 }),
      values: [0, 1, 1e10, 1e10 + 1, 1e23],
    },
    {
      name: 'integer with a step over the widest range',
      declared: field.integer({ min: -3, step: 3 }),
      values: [
        -3,
        Number.MAX_SAFE_INTEGER - 1,
        Number.MAX_SAFE_INTEGER,
        2 ** 53,
        1e23,
        1.5e300,
      ],
    },
    {
      name: 'integer with a step from elsewhere than 0',
      declared: field.integer({ min: 1, step: 2 }),
      values: NUMBERS,
      wider: [2, 4, 10],
    },
    {
      name: 'boolean',
      declared: field.boolean(),
      values: [true, false, 'true', 0],
    },
    {
      name: 'required boolean',
      declared: field.boolean({ required: true }),
      values: [true, false, null],
    },
    { name: 'enum', declared: field.enum(['a', 'b']), values: TEXTS },
    {
      name: 'enum of numbers',
      declared: field.object({ rating: field.nullable(field.enum([1, 2])) }),
      values: [
        { rating: 1 },
        { rating: 2 },
        { rating: 3 },
        { rating: '1' },
        { rating: null },
        {},
      ],
    },
    { name: 'date', declared: field.date(), values: DATES },
    {
      name: 'date with a min',
      declared: field.date({ min: '2026-03-01' }),
      values: ['2026-02-28', '2026-03-01'],
      wider: ['2026-02-28'],
    },
    { name: 'time', declared: field.time(), values: [...TIMES, ...DATES] },
    {
      name: 'datetime',
      declared: field.datetime(),
      values: [
        ...DATES.flatMap((date) => TIMES.map((time) => `${date}T${time}`)),
        '2026-01-01 00:00',
        '2026-01-01T00:00+09:00',
      ],
    },
    {
      name: 'list',
      declared: field.list(field.integer({ min: 0 }), { min: 1, max: 2 }),
      values: [[], [0], [0, 1], [0, 1, 2], [-1], [null], 'a', null],
    },
    {
      name: 'nullable string',
      declared: field.nullable(field.string({ minLength: 1 })),
      values: [...TEXTS, null],
    },
    {
      name: 'nullable email',
      declared: field.nullable(field.email()),
      values: ['a@b', '', 'a', null],
    },
    {
      name: 'nullable integer',
      declared: field.nullable(field.integer({ min: 0 })),
      values: [...NUMBERS, null],
    },
    {
      name: 'nullable enum',
      declared: field.nullable(field.enum(['a', 'b'])),
      values: [...TEXTS, null],
    },
    {
      name: 'object of nullables',
      declared: field.object({
        at: field.nullable(field.string()),
        last: field.nullable(
          field.object({ sent: field.number({ required: true }) }),
        ),
        ids: field.list(field.nullable(field.integer())),
      }),
      values: [
        { at: null, last: null, ids: [1, null] },
        { at: '', last: { sent: 1 }, ids: [] },
        { at: null, last: {}, ids: [] },
        { at: null, last: [], ids: [] },
        { at: null },
        { last: null },
        {},
      ],
    },
    {
      name: 'record',
      declared: field.object({
        times: field.record(field.string({ minLength: 2 }), { min: 1 }),
        counts: field.record(field.nullable(field.integer()), { max: 2 }),
      }),
      values: [
        { times: { a: 'ab' } },
        { times: { a: '' } },
        { times: { a: 'a' } },
        { times: { a: null } },
        { times: {} },
        { times: [] },
        {},
        { times: { a: 'ab' }, counts: { a: null, b: 1 } },
        { times: { a: 'ab' }, counts: { a: 1, b: 1, c: 1 } },
        { times: { a: 'ab' }, counts: { a: '1' } },
        { times: { a: 'ab' }, counts: null },
      ],
      narrower: [{ times: { a: '' } }, { times: { a: 'ab' }, counts: null }],
    },
    {
      name: 'union',
      declared: field.object({
        target: field.union('kind', {
          text: field.object({ quote: field.string({ required: true }) }),
          block: field.object({ label: field.string({ minLength: 2 }) }),
        }),
        rest: field.list(
          field.nullable(field.union('kind', { a: field.object({}) })),
        ),
      }),
      values: [
        { target: { kind: 'text', quote: 'a' } },
        { target: { kind: 'text' } },
        { target: { kind: 'text', label: 'ab' } },
        { target: { kind: 'block', label: 'ab', quote: 1 } },
        { target: { kind: 'block' } },
        { target: { kind: 'block', label: 'a' } },
        { target: { kind: 'image' } },
        { target: {} },
        { target: null },
        { target: [] },
        {},
        { target: { kind: 'block' }, rest: [null, { kind: 'a', b: 1 }] },
        { target: { kind: 'block' }, rest: [{ kind: 'b' }] },
      ],
    },
    {
      name: 'unknown',
      declared: field.object({
        body: field.record(field.unknown()),
        id: field.unknown({ required: true }),
        rest: field.list(field.unknown()),
      }),
      values: [
        { id: null },
        { id: 1, body: { a: null, b: [1] }, rest: [null, 'a'] },
        { body: {} },
        { id: 1, body: [] },
      ],
    },
    {
      name: 'optional string',
      declared: field.object({
        type: field.optional(field.string({ minLength: 1 })),
      }),
      values: [{}, { type: 'a' }, { type: '' }, { type: null }, { type: 1 }],
    },
    {
      name: 'object of eithers',
      declared: field.object({
        id: field.either([field.integer(), field.string({ minLength: 2 })]),
        cols: field.optional(
          field.either([field.enum([1, 2]), field.enum(['auto'])]),
        ),
        when: field.nullable(
          field.either([
            field.date(),
            field.object({ from: field.date({ required: true }) }),
          ]),
        ),
        lines: field.list(field.either([field.string(), field.boolean()])),
      }),
      values: [
        {},
        { id: 1, when: null },
        { id: 'ab', cols: 2, when: '2026-01-01', lines: ['', false] },
        { id: 'ab', cols: 'auto', when: { from: '2026-01-01' } },
        { id: 1.5, when: null },
        { id: '', when: null },
        { id: 'a', when: null },
        { id: true, when: null },
        { id: null, when: null },
        { id: 1, cols: 3, when: null },
        { id: 1, cols: 'none', when: null },
        { id: 1, cols: null, when: null },
        { id: 1, when: 'today' },
        { id: 1, when: {} },
        { id: 1, when: 1 },
        { id: 1, when: null, lines: [1] },
        { id: 1, when: null, lines: [null] },
      ],
    },
    {
      name: 'object of presents',
      declared: field.object({
        note: field.present(field.string({ pattern: 'a*' })),
        name: field.present(field.string({ minLength: 1 })),
        on: field.present(field.boolean()),
        tags: field.present(field.list(field.present(field.string()))),
        body: field.present(field.record(field.unknown())),
        range: field.present(field.object({ from: field.date() })),
      }),
      values: [
        {},
        { note: '', name: 'a', on: false, tags: [''], body: {}, range: {} },
        { note: '', name: '', on: false, tags: [], body: {}, range: {} },
        { note: 'b', name: 'a', on: false, tags: [], body: {}, range: {} },
        { note: null, name: 'a', on: false, tags: [], body: {}, range: {} },
        { note: '', name: 'a', on: null, tags: [], body: {}, range: {} },
        { note: '', name: 'a', on: false, tags: null, body: {}, range: {} },
        { note: '', name: 'a', on: false, tags: [null], body: {}, range: {} },
        { note: '', name: 'a', on: false, tags: [], body: null, range: {} },
        { note: '', name: 'a', on: false, tags: [], body: {}, range: null },
        { note: '', name: 'a', on: false, tags: [], body: {} },
      ],
    },
    {
      name: 'object of optionals',
      declared: field.object({
        email: field.optional(field.email()),
        note: field.optional(field.nullable(field.string({ minLength: 1 }))),
        range: field.optional(
          field.object({ from: field.date({ required: true }) }),
        ),
        tags: field.optional(field.list(field.string(), { min: 1 })),
      }),
      values: [
        {},
        { email: '' },
        { email: 'a@b', note: null },
        { note: '' },
        { range: {} },
        { range: null },
        { range: { from: '2026-01-01' }, tags: ['a'] },
        { tags: [] },
        { tags: null },
      ],
    },
    {
      name: 'object',
      declared: field.object({
        id: field.integer({ required: true }),
        email: field.email(),
        when: field.date(),
        nested: field.object({ on: field.boolean() }),
      }),
      values: [
        { id: 1 },
        {},
        { id: '1' },
        { id: 1, email: 'a@b', when: '2026-01-01', extra: 1 },
        { id: 1, nested: { on: 1 } },
        { id: 1, nested: null },
        [],
        null,
      ],
      narrower: [{ id: 1, nested: null }],
    },
  ];

  const takes = (declared: Field, value: unknown): boolean =>
    validate(declared, value).issues === undefined;

  it.each(CASES)(
    'on what a caller sends as $name',
    ({ declared, values, wider = [], narrower = [] }) => {
      const schema = input(declared);

      expect({
        wider: values.filter(
          (value) => accepts(schema, value) && !takes(declared, value),
        ),
        narrower: values.filter(
          (value) => !accepts(schema, value) && takes(declared, value),
        ),
      }).toStrictEqual({ wider, narrower });
    },
  );

  it.each(CASES)('on what is returned as $name', ({ declared, values }) => {
    const schema = output(declared);
    const returned = values
      .map((value) => validate(declared, value))
      .flatMap((result) => (result.issues === undefined ? [result.value] : []))
      // 値の無い種類は undefined を返し、JSON には載らない
      .filter((value) => value !== undefined)
      .map(carried);

    expect(returned.filter((value) => !accepts(schema, value))).toStrictEqual(
      [],
    );
  });
});

describe('the types', () => {
  type InputType<S> = S extends {
    readonly '~standard': {
      readonly types?: { readonly input: infer T } | undefined;
    };
  }
    ? T
    : never;
  type OutputType<S> = S extends {
    readonly '~standard': {
      readonly types?: { readonly output: infer T } | undefined;
    };
  }
    ? T
    : never;

  it('infers what a caller may leave out and what validate returns', () => {
    const search = toStandardSchema(
      field.object({
        q: field.string({ required: true }),
        page: field.integer({ default: 1 }),
        size: field.integer(),
        sort: field.enum(['new', 'old'], { required: true }),
        tags: field.list(field.enum(['a', 'b'])),
        nested: field.object({ on: field.boolean({ required: true }) }),
        loose: field.object({ on: field.boolean() }),
      }),
    );

    expectTypeOf<InputType<typeof search>>().branded.toEqualTypeOf<{
      q: string;
      sort: 'new' | 'old';
      nested: { on: boolean };
      page?: number | undefined;
      size?: number | undefined;
      tags?: Array<'a' | 'b'> | undefined;
      loose?: { on?: boolean | undefined } | undefined;
    }>();
    expectTypeOf<OutputType<typeof search>>().toEqualTypeOf<{
      q: string;
      page: number;
      size: number | undefined;
      sort: 'new' | 'old';
      tags: Array<'a' | 'b'>;
      nested: { on: boolean };
      loose: { on: boolean };
    }>();
  });

  it('lets a caller leave out an optional, and returns it as undefined', () => {
    const search = toStandardSchema(
      field.object({
        type: field.optional(field.string({ minLength: 1 })),
        note: field.optional(field.nullable(field.string())),
        range: field.optional(
          field.object({ from: field.date({ required: true }) }),
        ),
      }),
    );

    expectTypeOf<InputType<typeof search>>().branded.toEqualTypeOf<{
      type?: string | undefined;
      note?: string | null | undefined;
      range?: { from: string } | undefined;
    }>();
    expectTypeOf<OutputType<typeof search>>().toEqualTypeOf<{
      type: string | undefined;
      note: string | null | undefined;
      range: { from: string } | undefined;
    }>();
  });

  it('asks a caller for an either as each of its declarations does', () => {
    const report = toStandardSchema(
      field.object({
        target: field.either([
          field.string(),
          field.object({ from: field.date() }),
        ]),
        id: field.optional(field.either([field.integer(), field.string()])),
      }),
    );

    expectTypeOf<InputType<typeof report>>().branded.toEqualTypeOf<{
      target: string | { from?: string | undefined };
      id?: number | string | undefined;
    }>();
    expectTypeOf<OutputType<typeof report>>().toEqualTypeOf<{
      target: string | { from: string | undefined };
      id: number | string | undefined;
    }>();
  });

  it('asks a caller for a present, which may be empty', () => {
    const report = toStandardSchema(
      field.object({
        note: field.present(field.string()),
        tags: field.present(field.list(field.string())),
        range: field.present(field.object({ from: field.date() })),
      }),
    );

    expectTypeOf<InputType<typeof report>>().branded.toEqualTypeOf<{
      note: string;
      tags: string[];
      range: { from?: string | undefined };
    }>();
    expectTypeOf<OutputType<typeof report>>().toEqualTypeOf<{
      note: string;
      tags: string[];
      range: { from: string | undefined };
    }>();
  });

  it('asks a caller for a union, its key and what its variant requires', () => {
    const comment = toStandardSchema(
      field.object({
        target: field.union('kind', {
          text: field.object({
            quote: field.string({ required: true }),
            at: field.integer(),
          }),
          block: field.object({ label: field.string() }),
        }),
      }),
    );

    type Target = InputType<typeof comment>['target'];
    expectTypeOf<Extract<Target, { kind: 'text' }>>().branded.toEqualTypeOf<{
      kind: 'text';
      quote: string;
      at?: number | undefined;
    }>();
    expectTypeOf<Extract<Target, { kind: 'block' }>>().branded.toEqualTypeOf<{
      kind: 'block';
      label?: string | undefined;
    }>();
    expectTypeOf<OutputType<typeof comment>>().toEqualTypeOf<{
      target:
        | { kind: 'text'; quote: string; at: number | undefined }
        | { kind: 'block'; label: string };
    }>();
  });

  it('asks a caller for a required unknown alone', () => {
    const report = toStandardSchema(
      field.object({
        body: field.unknown(),
        id: field.unknown({ required: true }),
      }),
    );

    expectTypeOf<InputType<typeof report>>().branded.toEqualTypeOf<{
      id: unknown;
      body?: unknown;
    }>();
    expectTypeOf<OutputType<typeof report>>().toEqualTypeOf<{
      body: unknown;
      id: unknown;
    }>();
  });

  it('lets a caller leave out a record, and a key of the objects in it', () => {
    const list = toStandardSchema(
      field.object({
        browsers: field.record(
          field.object({
            name: field.string({ required: true }),
            note: field.string(),
          }),
        ),
      }),
    );

    type Input = InputType<typeof list>;
    const nothing: Input = {};
    expect(list['~standard'].validate(nothing)).toStrictEqual({
      value: { browsers: {} },
    });
    expectTypeOf<
      NonNullable<Input['browsers']>[string]
    >().branded.toEqualTypeOf<{
      name: string;
      note?: string | undefined;
    }>();
    expectTypeOf<OutputType<typeof list>>().toEqualTypeOf<{
      browsers: Record<string, { name: string; note: string }>;
    }>();
  });

  it('asks a caller for the key of a nullable, and takes null for it', () => {
    const row = toStandardSchema(
      field.object({
        note: field.nullable(field.string()),
        last: field.nullable(field.object({ at: field.date() })),
        ids: field.list(field.nullable(field.integer())),
      }),
    );

    expectTypeOf<InputType<typeof row>>().branded.toEqualTypeOf<{
      note: string | null;
      last: { at?: string | undefined } | null;
      ids?: Array<number | null> | undefined;
    }>();
    expectTypeOf<OutputType<typeof row>>().toEqualTypeOf<{
      note: string | null;
      last: { at: string | undefined } | null;
      ids: Array<number | null>;
    }>();
  });
});
