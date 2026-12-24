import { describe, expect, expectTypeOf, it } from 'vite-plus/test';

import { field } from './field';
import type { Field, ScalarData, ValueOf } from './kinds';

describe('the value types builders declare', () => {
  it('types a value with a default, or required, without undefined', () => {
    const count = field.integer();
    expectTypeOf<ValueOf<typeof count>>().toEqualTypeOf<number | undefined>();
    const page = field.integer({ min: 1, default: 1 });
    expectTypeOf<ValueOf<typeof page>>().toEqualTypeOf<number>();
    const age = field.integer({ required: true });
    expectTypeOf<ValueOf<typeof age>>().toEqualTypeOf<number>();
    const from = field.date();
    expectTypeOf<ValueOf<typeof from>>().toEqualTypeOf<string | undefined>();
  });

  it('types text and a boolean by their empty value, never undefined', () => {
    const q = field.string();
    expectTypeOf<ValueOf<typeof q>>().toEqualTypeOf<string>();
    const open = field.boolean();
    expectTypeOf<ValueOf<typeof open>>().toEqualTypeOf<boolean>();
  });

  it('types an enum as its values', () => {
    const sort = field.enum(['new', 'old']);
    expectTypeOf<ValueOf<typeof sort>>().toEqualTypeOf<
      'new' | 'old' | undefined
    >();
    const tab = field.enum(['a', 'b'], { default: 'a' });
    expectTypeOf<ValueOf<typeof tab>>().toEqualTypeOf<'a' | 'b'>();
  });

  it('types an enum of numbers as those numbers', () => {
    const rating = field.enum([1, 2]);
    expectTypeOf<ValueOf<typeof rating>>().toEqualTypeOf<1 | 2 | undefined>();
    const size = field.enum([10, 20, 50], { default: 20 });
    expectTypeOf<ValueOf<typeof size>>().toEqualTypeOf<10 | 20 | 50>();
    const given = field.nullable(rating);
    expectTypeOf<ValueOf<typeof given>>().toEqualTypeOf<1 | 2 | null>();
  });

  it('types a list as its items, which are never undefined', () => {
    const tags = field.list(field.enum(['sale', 'new']));
    expectTypeOf<ValueOf<typeof tags>>().toEqualTypeOf<Array<'sale' | 'new'>>();
    const pages = field.list(field.integer());
    expectTypeOf<ValueOf<typeof pages>>().toEqualTypeOf<number[]>();
  });

  it('types a record as its items by any string, which are never undefined', () => {
    const times = field.record(field.string());
    expectTypeOf<ValueOf<typeof times>>().toEqualTypeOf<
      Record<string, string>
    >();
    const counts = field.record(field.integer());
    expectTypeOf<ValueOf<typeof counts>>().toEqualTypeOf<
      Record<string, number>
    >();
    const last = field.nullable(field.record(field.nullable(field.date())));
    expectTypeOf<ValueOf<typeof last>>().toEqualTypeOf<Record<
      string,
      string | null
    > | null>();
  });

  it('types a union as its variants, told apart by the key', () => {
    const target = field.union('kind', {
      text: field.object({ quote: field.string(), at: field.integer() }),
      block: field.object({ label: field.string() }),
    });
    type Target = ValueOf<typeof target>;
    expectTypeOf<Target>().toEqualTypeOf<
      | { kind: 'text'; quote: string; at: number | undefined }
      | { kind: 'block'; label: string }
    >();
    expectTypeOf<Extract<Target, { kind: 'block' }>>().toEqualTypeOf<{
      kind: 'block';
      label: string;
    }>();

    const held = field.object({
      one: field.nullable(target),
      all: field.list(target),
    });
    expectTypeOf<ValueOf<typeof held>>().toEqualTypeOf<{
      one: Target | null;
      all: Target[];
    }>();
  });

  it('types a union whose variants share an object by each name', () => {
    const text = field.object({ line: field.string() });
    const block = field.union('tag', {
      img: field.object({ alt: field.string() }),
      h1: text,
      p: text,
    });
    expectTypeOf<ValueOf<typeof block>>().toEqualTypeOf<
      | { tag: 'img'; alt: string }
      | { tag: 'h1'; line: string }
      | { tag: 'p'; line: string }
    >();
  });

  it('types an unknown as unknown, required or not', () => {
    const body = field.record(field.unknown());
    expectTypeOf<ValueOf<typeof body>>().toEqualTypeOf<
      Record<string, unknown>
    >();
    const payload = field.object({ data: field.unknown({ required: true }) });
    expectTypeOf<ValueOf<typeof payload>>().toEqualTypeOf<{ data: unknown }>();
  });

  it('types an object as the values of its fields', () => {
    const filter = field.object({
      q: field.string(),
      min: field.number({ min: 0 }),
      rows: field.list(field.object({ name: field.string() })),
    });
    expectTypeOf<ValueOf<typeof filter>>().toEqualTypeOf<{
      q: string;
      min: number | undefined;
      rows: Array<{ name: string }>;
    }>();
  });

  it('types a nullable as the value inside or null, never undefined', () => {
    const score = field.nullable(field.integer());
    expectTypeOf<ValueOf<typeof score>>().toEqualTypeOf<number | null>();
    const declared = field.object({
      note: field.nullable(field.string({ minLength: 1 })),
      sort: field.nullable(field.enum(['new', 'old'])),
      last: field.nullable(field.object({ at: field.date() })),
      size: field.integer(),
      ids: field.list(field.nullable(field.integer())),
    });
    expectTypeOf<ValueOf<typeof declared>>().toEqualTypeOf<{
      note: string | null;
      sort: 'new' | 'old' | null;
      last: { at: string | undefined } | null;
      size: number | undefined;
      ids: Array<number | null>;
    }>();
  });

  it('types an optional as the value inside or undefined, text included', () => {
    const type = field.optional(field.string({ minLength: 1 }));
    expectTypeOf<ValueOf<typeof type>>().toEqualTypeOf<string | undefined>();
    const declared = field.object({
      sort: field.optional(field.enum(['new', 'old'])),
      range: field.optional(field.object({ from: field.date() })),
      note: field.optional(field.nullable(field.string())),
      size: field.integer({ default: 10 }),
    });
    expectTypeOf<ValueOf<typeof declared>>().toEqualTypeOf<{
      sort: 'new' | 'old' | undefined;
      range: { from: string | undefined } | undefined;
      note: string | null | undefined;
      size: number;
    }>();
  });

  it('types a present as the value inside, which it leaves as it is', () => {
    const declared = field.object({
      note: field.present(field.string({ minLength: 1 })),
      on: field.present(field.boolean()),
      ids: field.present(field.list(field.integer())),
      labels: field.present(field.record(field.string())),
      range: field.present(field.object({ from: field.date() })),
    });
    expectTypeOf<ValueOf<typeof declared>>().toEqualTypeOf<{
      note: string;
      on: boolean;
      ids: number[];
      labels: Record<string, string>;
      range: { from: string | undefined };
    }>();
  });

  it('types an either as the value of whichever declaration reads it', () => {
    const declared = field.object({
      cols: field.either([field.enum([1, 2]), field.enum(['auto'])]),
      message: field.either([field.string(), field.list(field.string())]),
      size: field.optional(field.either([field.integer(), field.boolean()])),
      target: field.nullable(
        field.either([
          field.date(),
          field.union('kind', { a: field.object({}) }),
        ]),
      ),
    });
    expectTypeOf<ValueOf<typeof declared>>().toEqualTypeOf<{
      cols: 1 | 2 | 'auto';
      message: string | string[];
      size: number | boolean | undefined;
      target: string | { kind: 'a' } | null;
    }>();
  });

  it('types a file, and a required one without undefined', () => {
    const slides = field.file();
    expectTypeOf<ValueOf<typeof slides>>().toEqualTypeOf<File | undefined>();
    const avatar = field.file({ required: true });
    expectTypeOf<ValueOf<typeof avatar>>().toEqualTypeOf<File>();
  });

  it('keeps the types of a declaration held in a variable', () => {
    const declared = { sort: field.enum(['new', 'old'], { default: 'new' }) };
    expectTypeOf<ValueOf<typeof declared.sort>>().toEqualTypeOf<
      'new' | 'old'
    >();
  });
});

describe('a description', () => {
  const words = { description: 'Which one.' };

  it('is kept as data on every kind', () => {
    const declared: readonly Field[] = [
      field.string(words),
      field.email(words),
      field.url(words),
      field.tel(words),
      field.password(words),
      field.number(words),
      field.integer(words),
      field.boolean(words),
      field.enum(['a'], words),
      field.date(words),
      field.time(words),
      field.datetime(words),
      field.file(words),
      field.list(field.string(), words),
      field.object({}, words),
    ];

    for (const each of declared) {
      expect(each).toMatchObject(words);
      expect(Object.isFrozen(each)).toBe(true);
    }
  });

  it('is no mark in the type a builder returns', () => {
    const plain = {
      q: field.string({ required: true }),
      page: field.integer({ default: 1 }),
      on: field.boolean({ default: true }),
      sort: field.enum(['new', 'old']),
      day: field.date(),
      photo: field.file(),
      tags: field.list(field.string()),
      range: field.object({ min: field.number() }),
    };
    const described = {
      q: field.string({ ...words, required: true }),
      page: field.integer({ ...words, default: 1 }),
      on: field.boolean({ ...words, default: true }),
      sort: field.enum(['new', 'old'], words),
      day: field.date(words),
      photo: field.file(words),
      tags: field.list(field.string(words), words),
      range: field.object({ min: field.number(words) }, words),
    };
    expectTypeOf(described).toEqualTypeOf<typeof plain>();
    expect(Object.keys(described)).toStrictEqual(Object.keys(plain));
  });

  it('of an object is apart from a field named description', () => {
    expect(field.object({ description: field.string() }, words)).toStrictEqual({
      '~kind': 'object',
      fields: { description: { '~kind': 'string' } },
      description: 'Which one.',
    });
  });

  it('is text alone', () => {
    // @ts-expect-error a function is no plain data
    const worded = field.string({ description: () => 'Which one.' });
    expect(worded['~kind']).toBe('string');
  });

  it('is the only option of an object', () => {
    // @ts-expect-error an object is as required as its fields
    expect(() => field.object({}, { required: true })).toThrow(
      /^field\.object: takes no "required"$/u,
    );
  });
});

describe('what the types refuse', () => {
  it('refuses an option the kind does not take', () => {
    // @ts-expect-error a string has no min
    expect(() => field.string({ min: 1 })).toThrow(
      /^field\.string: takes no "min"$/u,
    );
  });

  it('refuses an enum default that is not one of its values', () => {
    // @ts-expect-error 'top' is not a value
    expect(() => field.enum(['new', 'old'], { default: 'top' })).toThrow(
      /^field\.enum: default "top" is refused by its own constraints \(typeMismatch\)$/u,
    );
    // @ts-expect-error 3 is not a value
    expect(() => field.enum([1, 2], { default: 3 })).toThrow(
      /^field\.enum: default 3 is refused by its own constraints \(typeMismatch\)$/u,
    );
  });

  it('types a written default as never undefined, which exactOptionalPropertyTypes asks of a Field', () => {
    expectTypeOf(
      field.string({ default: 'a' }).default,
    ).toEqualTypeOf<string>();
    expectTypeOf(field.integer({ default: 1 }).default).toEqualTypeOf<number>();
    expectTypeOf(
      field.enum(['a', 'b'], { default: 'a' }).default,
    ).toEqualTypeOf<string | number>();
    expectTypeOf(
      field.date({ default: '2026-01-01' }).default,
    ).toEqualTypeOf<string>();
  });

  it('marks required, messages and a true default in the type, for a package to refuse', () => {
    // 受け取る側の型と同じく、種類を持つ型で確かめる（全部が省略可能な型は弱い型の検査に当たる）
    type Unrequired = { readonly '~kind': string; readonly required?: never };
    type Unworded = { readonly '~kind': string; readonly messages?: never };
    type FalseByDefault = {
      readonly '~kind': string;
      readonly default?: false;
    };
    const plain: Unrequired & Unworded = field.string({ required: false });
    // @ts-expect-error a required value is marked
    const required: Unrequired = field.string({ required: true });
    // @ts-expect-error a field's own words are marked
    const worded: Unworded = field.integer({ messages: { badInput: 'No' } });
    // @ts-expect-error a list's own words are marked
    const list: Unworded = field.list(field.string(), {
      messages: { tooFew: 'Add one' },
    });
    const unchecked: FalseByDefault = field.boolean({ default: false });
    // @ts-expect-error a boolean that defaults to true is marked
    const checked: FalseByDefault = field.boolean({ default: true });
    expect([plain, required, worded, list, unchecked, checked]).toHaveLength(6);
  });

  it('refuses to wrap a default, a required or a nullable, which would mean nothing', () => {
    const page = field.integer({ min: 1, default: 1 });
    // @ts-expect-error the default would never be read
    expect(() => field.nullable(page)).toThrow(
      /^field\.nullable: takes no declaration with a default, which it would never read$/u,
    );
    // @ts-expect-error nor would a text's
    expect(() => field.nullable(field.string({ default: 'a' }))).toThrow(
      TypeError,
    );
    // @ts-expect-error nor a false
    expect(() => field.nullable(field.boolean({ default: false }))).toThrow(
      TypeError,
    );
    expect(() =>
      // @ts-expect-error nor a list's
      field.nullable(field.list(field.string(), { default: [] })),
    ).toThrow(TypeError);
    // @ts-expect-error nullable itself refuses an absent value
    expect(() => field.nullable(field.string({ required: true }))).toThrow(
      /^field\.nullable: takes no required declaration — nullable itself refuses an absent value$/u,
    );
    // @ts-expect-error null is null once
    expect(() => field.nullable(field.nullable(field.string()))).toThrow(
      /^field\.nullable: takes no nullable declaration$/u,
    );
  });

  it('refuses to make optional what an absent value could not reach', () => {
    // @ts-expect-error the default would never be read
    expect(() => field.optional(field.integer({ default: 1 }))).toThrow(
      /^field\.optional: takes no declaration with a default, which it would never read$/u,
    );
    // @ts-expect-error an absent value is accepted, so it is not required
    expect(() => field.optional(field.string({ required: true }))).toThrow(
      /^field\.optional: takes no required declaration — optional reads an absent value as undefined$/u,
    );
    // @ts-expect-error absent is absent once
    expect(() => field.optional(field.optional(field.string()))).toThrow(
      /^field\.optional: takes no optional declaration$/u,
    );
    // @ts-expect-error a nullable refuses an absent value, so this one never is
    expect(() => field.nullable(field.optional(field.string()))).toThrow(
      /^field\.nullable: takes no optional declaration — write field\.optional\(field\.nullable\(…\)\)$/u,
    );
    // @ts-expect-error an array of JSON has no absent item
    expect(() => field.list(field.optional(field.string()))).toThrow(
      /^field\.list: takes no optional item — a list has no absent one$/u,
    );
  });

  it('refuses to make present what says already what an absent value is', () => {
    // @ts-expect-error the default would never be read
    expect(() => field.present(field.string({ default: 'a' }))).toThrow(
      /^field\.present: takes no declaration with a default, which it would never read$/u,
    );
    // @ts-expect-error required refuses '' too, which present lets through
    expect(() => field.present(field.string({ required: true }))).toThrow(
      /^field\.present: takes no required declaration — present itself refuses an absent value$/u,
    );
    // @ts-expect-error it is there once
    expect(() => field.present(field.present(field.string()))).toThrow(
      /^field\.present: takes no present declaration$/u,
    );
    // @ts-expect-error a nullable refuses an absent value already
    expect(() => field.present(field.nullable(field.string()))).toThrow(
      /^field\.present: takes no nullable declaration, which refuses an absent value already$/u,
    );
    // @ts-expect-error an optional is for an absent value
    expect(() => field.present(field.optional(field.string()))).toThrow(
      /^field\.present: takes no optional declaration, which reads an absent value as undefined$/u,
    );
    // @ts-expect-error a nullable refuses an absent value itself
    expect(() => field.nullable(field.present(field.string()))).toThrow(
      /^field\.nullable: takes no present declaration — nullable itself refuses an absent value$/u,
    );
    // @ts-expect-error an optional reads the absent value this one refuses
    expect(() => field.optional(field.present(field.string()))).toThrow(
      /^field\.optional: takes no present declaration — optional reads an absent value as undefined$/u,
    );
    expect(() =>
      // @ts-expect-error a union refuses an absent value already
      field.present(field.union('kind', { a: field.object({}) })),
    ).toThrow(
      /^field\.present: takes no union declaration, which refuses an absent value already$/u,
    );
  });

  it.each([
    field.number(),
    field.integer(),
    field.enum(['a']),
    field.date(),
    field.time(),
    field.datetime(),
    field.file(),
    field.unknown(),
  ])(
    'refuses to make present a $~kind, which has no empty value to let through',
    (declared) => {
      // @ts-expect-error required: true says the same of it
      expect(() => field.present(declared)).toThrow(
        `field.present: takes no ${declared['~kind']} declaration, which refuses an absent value with required: true`,
      );
    },
  );

  it('refuses an either of two declarations one JSON type cannot tell apart', () => {
    // @ts-expect-error a number fits both
    expect(() => field.either([field.integer(), field.number()])).toThrow(
      /^field\.either: cannot tell field\.integer\(\) from field\.number\(\), since JSON holds each as a number$/u,
    );
    // @ts-expect-error a date is a string
    expect(() => field.either([field.string(), field.date()])).toThrow(
      /^field\.either: cannot tell field\.string\(\) from field\.date\(\), since JSON holds each as a string$/u,
    );
    expect(() =>
      // @ts-expect-error so is a choice of strings
      field.either([field.enum(['a']), field.boolean(), field.url()]),
    ).toThrow(
      /^field\.either: cannot tell field\.enum\(\) from field\.url\(\)/u,
    );
    expect(() =>
      // @ts-expect-error and a choice of numbers is a number
      field.either([field.enum([1]), field.integer()]),
    ).toThrow(
      /^field\.either: cannot tell field\.enum\(\) from field\.integer\(\)/u,
    );
    expect(() =>
      field.either([
        field.list(field.string()),
        // @ts-expect-error the items do not tell two lists apart
        field.list(field.number()),
      ]),
    ).toThrow(/since JSON holds each as an array$/u);
    const object = field.object({});
    expect(() =>
      // @ts-expect-error a record is an object
      field.either([object, field.record(field.string())]),
    ).toThrow(/since JSON holds each as an object$/u);
    expect(() =>
      // @ts-expect-error and so is a union
      field.either([object, field.union('kind', { a: object })]),
    ).toThrow(/since JSON holds each as an object$/u);
  });

  it('refuses in an either what says what an absent value is', () => {
    const flag = field.boolean();
    expect(() =>
      // @ts-expect-error the either refuses an absent value itself
      field.either([field.string({ required: true }), flag]),
    ).toThrow(
      /^field\.either: takes no required declaration — either itself refuses an absent value$/u,
    );
    expect(() =>
      // @ts-expect-error the default would never be read
      field.either([field.string({ default: 'a' }), flag]),
    ).toThrow(
      /^field\.either: takes no declaration with a default, which it would never read$/u,
    );
    expect(() =>
      // @ts-expect-error the either as a whole may be null
      field.either([field.nullable(field.string()), flag]),
    ).toThrow(
      /^field\.either: takes no nullable declaration — write field\.nullable\(field\.either\(…\)\)$/u,
    );
    expect(() =>
      // @ts-expect-error the either as a whole may be left out
      field.either([field.optional(field.string()), flag]),
    ).toThrow(
      /^field\.either: takes no optional declaration — write field\.optional\(field\.either\(…\)\)$/u,
    );
    expect(() =>
      // @ts-expect-error the either refuses an absent value itself
      field.either([field.present(field.string()), flag]),
    ).toThrow(
      /^field\.either: takes no present declaration — either itself refuses an absent value$/u,
    );
    const either = field.either([field.string(), flag]);
    // @ts-expect-error it is there already
    expect(() => field.present(either)).toThrow(
      /^field\.present: takes no either declaration, which refuses an absent value already$/u,
    );
  });

  it('refuses in an either what no JSON type stands for, and fewer than two', () => {
    const text = field.string();
    // @ts-expect-error every value fits an unknown
    expect(() => field.either([text, field.unknown()])).toThrow(
      /^field\.either: takes no unknown declaration, which takes a value of every type$/u,
    );
    // @ts-expect-error JSON holds no file
    expect(() => field.either([text, field.file()])).toThrow(
      /^field\.either: takes no file declaration, which JSON does not hold$/u,
    );
    expect(() =>
      // @ts-expect-error one either says it once
      field.either([text, field.either([field.integer(), field.boolean()])]),
    ).toThrow(
      /^field\.either: takes no either declaration — list its declarations in this one$/u,
    );
    // @ts-expect-error one declaration says it alone
    expect(() => field.either([text])).toThrow(
      /^field\.either: needs at least two declarations$/u,
    );
    expect(() =>
      // @ts-expect-error an either is refused when absent, required or not
      field.either([text, field.boolean()], { required: true }),
    ).toThrow(/^field\.either: takes no "required"$/u);
  });

  it('refuses an optional item of a record, whose absent one is no key', () => {
    expect(() =>
      // @ts-expect-error a key that is not there has no item
      field.record(field.optional(field.string())),
    ).toThrow(
      /^field\.record: takes no optional item — a record has no absent one$/u,
    );
  });

  it('refuses a default and required of a record, which is empty when absent', () => {
    expect(() =>
      // @ts-expect-error a record takes no default
      field.record(field.string(), { default: {} }),
    ).toThrow(/^field\.record: takes no "default"$/u);
    expect(() =>
      // @ts-expect-error min: 1 asks for a key
      field.record(field.string(), { required: true }),
    ).toThrow(/^field\.record: takes no "required"$/u);
  });

  it('refuses a variant that is not an object, or declares the key itself', () => {
    expect(() =>
      // @ts-expect-error a string has no key to be told apart by
      field.union('kind', { a: field.string() }),
    ).toThrow(
      /^field\.union: variant "a" is field\.string\(\), and each is a field\.object\(\)$/u,
    );
    expect(() =>
      field.union('kind', {
        // @ts-expect-error the name of the variant is the value of kind
        a: field.object({ kind: field.enum(['a']) }),
      }),
    ).toThrow(
      /^field\.union: variant "a" declares "kind", whose value is the variant's name$/u,
    );
  });

  it('refuses a union of nothing, and options a union does not take', () => {
    expect(() => field.union('kind', {})).toThrow(
      /^field\.union: needs at least one variant$/u,
    );
    expect(() =>
      // @ts-expect-error a union is refused when absent, required or not
      field.union('kind', { a: field.object({}) }, { required: true }),
    ).toThrow(/^field\.union: takes no "required"$/u);
  });

  it('refuses to wrap an unknown, which takes null and an absent value already', () => {
    // @ts-expect-error null is an unknown value
    expect(() => field.nullable(field.unknown())).toThrow(
      /^field\.nullable: takes no unknown declaration, which takes null already$/u,
    );
    // @ts-expect-error so is an absent one
    expect(() => field.optional(field.unknown())).toThrow(
      /^field\.optional: takes no unknown declaration, which reads an absent value as undefined already$/u,
    );
  });

  it('refuses a default of an unknown, whose value it could not check', () => {
    // @ts-expect-error an unknown takes no default
    expect(() => field.unknown({ default: 1 })).toThrow(
      /^field\.unknown: takes no "default"$/u,
    );
  });

  it('refuses options of a nullable, whose words belong inside', () => {
    expect(() =>
      // @ts-expect-error the description is the inner declaration's
      field.nullable(field.string(), { description: 'A note.' }),
    ).toThrow(/^field\.nullable: takes no "description"$/u);
  });

  it('leaves a nullable out of what a URL or a variable can spell', () => {
    // @ts-expect-error no string is null
    const note: ScalarData = field.nullable(field.string());
    expect(note).toStrictEqual({
      '~kind': 'nullable',
      inner: { '~kind': 'string' },
    });
  });

  it('leaves a record out of what a URL or a variable can spell', () => {
    // @ts-expect-error no string spells the keys of a record
    const scalar: Field<unknown, ScalarData> = field.record(field.string());
    expect(scalar).toBeDefined();
  });

  it('leaves a union out of what a URL or a variable can spell', () => {
    // @ts-expect-error no string spells an object
    const scalar: Field<unknown, ScalarData> = field.union('kind', {
      a: field.object({}),
    });
    expect(scalar).toBeDefined();
  });

  it('leaves an unknown out of what a URL or a variable can spell', () => {
    // @ts-expect-error a string is not any value
    const scalar: Field<unknown, ScalarData> = field.unknown();
    expect(scalar).toBeDefined();
  });

  it('leaves an either out of what a URL or a variable can spell', () => {
    // @ts-expect-error a string has one JSON type
    const type: ScalarData = field.either([field.string(), field.integer()]);
    expect(type['~kind']).toBe('either');
  });

  it('leaves a present out of what a URL or a variable can spell', () => {
    // @ts-expect-error a string is there or is absent
    const type: ScalarData = field.present(field.string());
    expect(type).toStrictEqual({
      '~kind': 'present',
      inner: { '~kind': 'string' },
    });
  });

  it('leaves an optional out of what a URL or a variable can spell', () => {
    // @ts-expect-error a place that holds strings has an empty value for it
    const type: ScalarData = field.optional(field.string());
    expect(type).toStrictEqual({
      '~kind': 'optional',
      inner: { '~kind': 'string' },
    });
  });

  it('leaves a password out of what a URL or a variable can spell', () => {
    const scalar: ScalarData = field.tel();
    // @ts-expect-error a password is a form's control, never one string a URL shows
    const password: ScalarData = field.password();
    // @ts-expect-error a file is a form's control
    const file: ScalarData = field.file();
    expect([scalar, password, file]).toHaveLength(3);
  });

  it('refuses a hand-written declaration where a builder is expected', () => {
    const kindOf = (declared: Field): string => declared['~kind'];
    // @ts-expect-error a declaration comes from a builder
    expect(kindOf({ type: 'string' })).toBeUndefined();
  });
});

describe('what a builder refuses as it is called', () => {
  it('refuses min above max', () => {
    expect(() => field.integer({ min: 2, max: 1 })).toThrow(
      /^field\.integer: min 2 is above max 1$/u,
    );
  });

  it('refuses a date, time or datetime bound the input could not submit', () => {
    expect(() => field.date({ min: 'tomorrow' })).toThrow(
      /^field\.date: min "tomorrow" is not a date the input submits$/u,
    );
    expect(() => field.time({ max: '25:00' })).toThrow(
      /^field\.time: max "25:00" is not a time the input submits$/u,
    );
    expect(() => field.datetime({ min: '2026-12-10' })).toThrow(
      /^field\.datetime: min "2026-12-10" is not a datetime the input submits$/u,
    );
  });

  it('refuses a number bound or step that is not finite', () => {
    expect(() => field.number({ min: Number.POSITIVE_INFINITY })).toThrow(
      /^field\.number: min Infinity is not a finite number$/u,
    );
    expect(() => field.number({ step: Number.NaN })).toThrow(
      /^field\.number: step NaN is not a finite number$/u,
    );
  });

  it('refuses a step that is not above 0', () => {
    expect(() => field.number({ step: 0 })).toThrow(
      /^field\.number: step 0 is not above 0$/u,
    );
  });

  it('refuses an integer bound or step that is not whole', () => {
    expect(() => field.integer({ min: 1.5 })).toThrow(
      /^field\.integer: min 1\.5 is not an integer$/u,
    );
    expect(() => field.integer({ step: 0.5 })).toThrow(
      /^field\.integer: step 0\.5 is not an integer$/u,
    );
  });

  it('refuses an integer bound, step or default a number cannot hold exactly', () => {
    expect(() => field.integer({ max: 2 ** 53 })).toThrow(
      /^field\.integer: max 9007199254740992 is not a safe integer$/u,
    );
    expect(() => field.integer({ step: 1e20 })).toThrow(
      /^field\.integer: step 100000000000000000000 is not a safe integer$/u,
    );
    expect(() => field.integer({ default: 2 ** 53 })).toThrow(
      /^field\.integer: default 9007199254740992 is refused by its own constraints \(rangeOverflow\)$/u,
    );
  });

  it('refuses a length or a count that is not a whole number from 0', () => {
    expect(() => field.record(field.string(), { min: -1 })).toThrow(
      /^field\.record: min -1 is not a non-negative integer$/u,
    );
    expect(() => field.string({ minLength: -1 })).toThrow(
      /^field\.string: minLength -1 is not a non-negative integer$/u,
    );
    expect(() => field.string({ maxLength: 2.5 })).toThrow(
      /^field\.string: maxLength 2\.5 is not a non-negative integer$/u,
    );
    expect(() => field.list(field.string(), { min: -1 })).toThrow(
      /^field\.list: min -1 is not a non-negative integer$/u,
    );
  });

  it('refuses minLength above maxLength', () => {
    expect(() => field.string({ minLength: 5, maxLength: 3 })).toThrow(
      /^field\.string: minLength 5 is above maxLength 3$/u,
    );
  });

  it('refuses an enum with no values or a value listed twice', () => {
    // @ts-expect-error an enum has a value
    expect(() => field.enum([])).toThrow(/needs at least one value/u);
    expect(() => field.enum(['a', 'a'])).toThrow(/lists a value twice/u);
    expect(() => field.enum([1, 1])).toThrow(/lists a value twice/u);
  });

  it('refuses an enum of strings and numbers, which one string could spell twice', () => {
    // @ts-expect-error the values are all strings or all numbers
    expect(() => field.enum([1, '1'])).toThrow(
      /^field\.enum: mixes strings and numbers: \[1,"1"\]$/u,
    );
  });

  it('refuses a number in an enum that no JSON value equals exactly', () => {
    expect(() => field.enum([1, Number.NaN])).toThrow(
      /^field\.enum: value NaN is not a finite number$/u,
    );
    expect(() => field.enum([2 ** 53])).toThrow(
      /^field\.enum: value 9007199254740992 is not a safe integer$/u,
    );
  });

  it('refuses a pattern the v flag does not accept', () => {
    expect(() => field.string({ pattern: '(' })).toThrow(
      /^field\.string: pattern "\(" is not a regular expression the v flag accepts$/u,
    );
  });

  it('refuses a default its own constraints refuse', () => {
    expect(() => field.integer({ min: 1, default: 0 })).toThrow(
      /^field\.integer: default 0 is refused by its own constraints \(rangeUnderflow\)$/u,
    );
    expect(() => field.date({ default: '2026-02-30' })).toThrow(/badInput/u);
    expect(() =>
      field.list(field.integer({ min: 1 }), { default: [0] }),
    ).toThrow(/^field\.list: default \[0\] is refused/u);
  });

  it('returns plain data that cannot be changed afterwards', () => {
    const page = field.integer({ min: 1, default: 1 });
    expect(page).toStrictEqual({ '~kind': 'integer', min: 1, default: 1 });
    expect(Object.isFrozen(page)).toBe(true);
  });
});
