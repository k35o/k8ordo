import { describe, expect, it } from 'vite-plus/test';

import { explain } from './explain';
import { field } from './field';
import type { Field } from './kinds';
import { fallbackOf, read, readText, salvage, write } from './read';

const flags = (reading: ReturnType<typeof read>): string[] =>
  reading.issues.map(
    (issue) => `${issue.path.join('.') || '(root)'}:${issue.flag}`,
  );

describe('an absent value', () => {
  const kinds: readonly Field[] = [
    field.string(),
    field.email(),
    field.integer(),
    field.boolean(),
    field.enum(['a', 'b']),
    field.date(),
    field.file(),
    field.list(field.string()),
    field.list(field.string(), { min: 1 }),
    field.object({}),
    field.object({ on: field.optional(field.boolean()) }),
    field.object({ from: field.date(), on: field.boolean() }),
    field.record(field.string()),
    field.union('kind', { a: field.object({}) }),
    field.either([field.string(), field.boolean()]),
  ];

  it.each(kinds)('is refused once for a $~kind, and so is null', (declared) => {
    const row = field.object({ a: declared });
    for (const input of [{}, { a: undefined }]) {
      expect(read(row, input).issues).toStrictEqual([
        { path: ['a'], flag: 'valueMissing', field: declared },
      ]);
    }
    expect(read(row, { a: null }).issues).toStrictEqual([
      { path: ['a'], flag: 'typeMismatch', field: declared },
    ]);
  });

  it('reads as the default, which null does not', () => {
    const page = field.integer({ default: 3 });
    expect(read(page, undefined)).toStrictEqual({ value: 3, issues: [] });
    expect(flags(read(page, null))).toStrictEqual(['(root):typeMismatch']);
    expect(
      read(field.enum(['a', 'b'], { default: 'b' }), undefined).value,
    ).toBe('b');
  });

  it('is refused where a default stands beside required', () => {
    const page = field.integer({ default: 1, required: true });
    expect(flags(read(page, undefined))).toStrictEqual(['(root):valueMissing']);
  });

  it('is told from an empty value, which is read as it is', () => {
    for (const [declared, empty] of [
      [field.string(), ''],
      [field.boolean(), false],
      [field.list(field.string()), []],
      [field.record(field.string()), {}],
    ] as const) {
      expect(read(declared, empty)).toStrictEqual({ value: empty, issues: [] });
    }
  });

  it('is said of an empty text and of false too where they are required', () => {
    expect(flags(read(field.string({ required: true }), ''))).toStrictEqual([
      '(root):valueMissing',
    ]);
    expect(flags(read(field.boolean({ required: true }), false))).toStrictEqual(
      ['(root):valueMissing'],
    );
  });

  it('is not an empty string, which only text accepts', () => {
    expect(read(field.string({ default: 'x' }), '').value).toBe('');
    expect(flags(read(field.integer({ default: 1 }), ''))).toStrictEqual([
      '(root):typeMismatch',
    ]);
    expect(read(field.enum(['', 'new']), '').value).toBe('');
  });
});

describe('text', () => {
  it('checks length and pattern as the attributes do, an empty value included', () => {
    const code = field.string({
      minLength: 2,
      maxLength: 3,
      pattern: '[a-z]+',
    });
    expect(read(code, 'abc').value).toBe('abc');
    expect(flags(read(code, 'a'))).toStrictEqual(['(root):tooShort']);
    expect(flags(read(code, 'abcd'))).toStrictEqual(['(root):tooLong']);
    expect(flags(read(code, 'ab1'))).toStrictEqual(['(root):patternMismatch']);
    expect(flags(read(code, ''))).toStrictEqual(['(root):tooShort']);
    for (const [declared, flag] of [
      [field.string({ pattern: 'a+' }), 'patternMismatch'],
      [field.email(), 'typeMismatch'],
      [field.url(), 'typeMismatch'],
      [field.optional(field.string({ minLength: 1 })), 'tooShort'],
    ] as const) {
      expect(flags(read(declared, ''))).toStrictEqual([`(root):${flag}`]);
    }
  });

  it('checks an email address and a URL as their input types do', () => {
    expect(flags(read(field.email(), 'a@example.com'))).toStrictEqual([]);
    expect(flags(read(field.email(), 'a@'))).toStrictEqual([
      '(root):typeMismatch',
    ]);
    expect(flags(read(field.url(), 'https://example.com/x'))).toStrictEqual([]);
    expect(flags(read(field.url(), '/relative'))).toStrictEqual([
      '(root):typeMismatch',
    ]);
  });
});

describe('a number', () => {
  it('reads a finite number only, never a string spelling one', () => {
    const page = field.integer({ default: 1 });
    expect(read(page, 7).value).toBe(7);
    for (const other of ['2', true, Number.POSITIVE_INFINITY, Number.NaN]) {
      expect(flags(read(page, other))).toStrictEqual(['(root):typeMismatch']);
    }
  });

  it('checks the range and the step', () => {
    const amount = field.number({ min: 0.5, max: 10, step: 0.5 });
    expect(read(amount, 1.5).value).toBe(1.5);
    expect(flags(read(amount, 0))).toStrictEqual(['(root):rangeUnderflow']);
    expect(flags(read(amount, 11))).toStrictEqual(['(root):rangeOverflow']);
    expect(flags(read(amount, 1.2))).toStrictEqual(['(root):stepMismatch']);
    expect(flags(read(field.integer(), 1.5))).toStrictEqual([
      '(root):stepMismatch',
    ]);
  });
});

describe('an integer without a bound of its own', () => {
  it('stops where a number no longer holds each integer', () => {
    const id = field.integer();
    for (const edge of [Number.MIN_SAFE_INTEGER, Number.MAX_SAFE_INTEGER]) {
      expect(read(id, edge)).toStrictEqual({ value: edge, issues: [] });
    }
    for (const above of [2 ** 53, 1e300]) {
      expect(flags(read(id, above))).toStrictEqual(['(root):rangeOverflow']);
    }
    expect(flags(read(id, -(2 ** 53)))).toStrictEqual([
      '(root):rangeUnderflow',
    ]);
  });

  it('stops there from text too, where digits past it are lost as it is read', () => {
    const id = field.integer();
    expect(readText(id, '9007199254740991').value).toBe(9_007_199_254_740_991);
    for (const above of ['9007199254740993', '1e300']) {
      expect(flags(readText(id, above))).toStrictEqual([
        '(root):rangeOverflow',
      ]);
    }
  });

  it('keeps the end it does not bound', () => {
    expect(flags(read(field.integer({ min: 1 }), 2 ** 53))).toStrictEqual([
      '(root):rangeOverflow',
    ]);
    expect(flags(read(field.integer({ max: 1 }), -(2 ** 53)))).toStrictEqual([
      '(root):rangeUnderflow',
    ]);
  });

  it('is told from a fraction, and from a number, which has no such end', () => {
    expect(flags(read(field.integer(), 1.5))).toStrictEqual([
      '(root):stepMismatch',
    ]);
    expect(read(field.number(), 1e300)).toStrictEqual({
      value: 1e300,
      issues: [],
    });
  });
});

describe('a step', () => {
  const takes = (declared: Field, value: number): boolean => {
    const json = read(declared, value).issues.length === 0;
    const text = readText(declared, String(value)).issues.length === 0;
    expect(text).toBe(json);
    return json;
  };

  it.each([
    [{ step: 0.1 }, [0.3, 1.1, -0.7, 1_000_000.2, -1_000_000.2, 123_456_789.1]],
    [{ step: 0.01 }, [0.07, 1.15, -4.35, 9_999_999.99, 1_234_567_890.12]],
    [{ step: 1e-7 }, [3e-7, 0.1234567, -12.3456789]],
    [{ step: 1e10 }, [0, 1e10, -3e10, 1e20]],
    [{ min: -0.3, step: 0.1 }, [-0.3, 0, 0.4, 1_000_000.2]],
    [{ min: 0.05, step: 0.1 }, [0.05, 0.35, 1_000_000.25]],
    [{ min: -1_000_000.05, step: 0.1 }, [-1_000_000.05, 0.05, 0.15]],
  ])('%o takes its multiples, however large', (options, values) => {
    const amount = field.number(options);
    expect(values.filter((value) => !takes(amount, value))).toStrictEqual([]);
  });

  it.each([
    [{ step: 0.1 }, [0.25, -0.05, 1_000_000.25, 0.10000000001]],
    [{ step: 0.01 }, [0.075, 9_999_999.995, 0.010000000001]],
    [{ step: 1e-7 }, [1.5e-7, 0.12345675, 1e-17]],
    [{ step: 1e10 }, [1, -1, 1e10 + 1]],
    [{ min: -0.3, step: 0.1 }, [-0.25, 1_000_000.25]],
    [{ min: 0.05, step: 0.1 }, [0.1, 1_000_000.2]],
    [{ min: 1, step: 1e10 }, [2, 1e10]],
  ])('%o refuses what lies between, however near', (options, values) => {
    const amount = field.number(options);
    expect(values.filter((value) => takes(amount, value))).toStrictEqual([]);
  });

  it('takes a multiple that arithmetic left a rounding away', () => {
    expect(takes(field.number({ step: 0.1 }), 0.1 + 0.2)).toBe(true);
    expect(takes(field.number({ step: 0.01 }), 1.1 * 3)).toBe(true);
  });

  it('tells whole numbers apart as far as a number holds each', () => {
    const even = field.integer({ step: 2 });
    expect(takes(even, Number.MAX_SAFE_INTEGER - 1)).toBe(true);
    expect(takes(even, Number.MAX_SAFE_INTEGER)).toBe(false);
    const odd = field.integer({ min: 1, step: 2 });
    expect(takes(odd, Number.MAX_SAFE_INTEGER)).toBe(true);
    expect(takes(odd, Number.MAX_SAFE_INTEGER - 1)).toBe(false);
  });

  it('counts from 0 where min is a multiple, so a wide range loses no digit', () => {
    const third = field.integer({ min: -3, step: 3 });
    expect(takes(third, Number.MAX_SAFE_INTEGER - 1)).toBe(true);
    expect(takes(third, Number.MAX_SAFE_INTEGER)).toBe(false);
  });

  it('takes a value too large for its rounding to tell the multiples apart', () => {
    // 1e16 の隣の数は 2 離れていて、0.3 の倍数かどうかは数に残っていない
    expect(takes(field.number({ step: 0.3 }), 1e16)).toBe(true);
    expect(takes(field.number({ step: 0.3 }), 1e16 + 2)).toBe(true);
    // 割った結果や差が数の範囲を超える
    expect(takes(field.number({ step: 1e-7 }), 1e308)).toBe(true);
    expect(takes(field.number({ min: -1.5e308, step: 0.7 }), 1.5e308)).toBe(
      true,
    );
  });
});

describe('a boolean, an enum and a time', () => {
  it('reads a boolean as true and false only', () => {
    expect(read(field.boolean(), true).value).toBe(true);
    expect(read(field.boolean({ default: true }), false).value).toBe(false);
    for (const other of ['true', 1, 'yes']) {
      expect(flags(read(field.boolean(), other))).toStrictEqual([
        '(root):typeMismatch',
      ]);
    }
  });

  it('reads an enum as one of its values', () => {
    const sort = field.enum(['', 'new']);
    expect(read(sort, 'new').value).toBe('new');
    expect(flags(read(sort, 'old'))).toStrictEqual(['(root):typeMismatch']);
  });

  it('reads an enum of numbers by type, never from a string spelling one', () => {
    const rating = field.enum([1, 2]);
    expect(read(rating, 1)).toStrictEqual({ value: 1, issues: [] });
    expect(
      [3, 1.5, '1'].map((value) => flags(read(rating, value))),
    ).toStrictEqual([
      ['(root):typeMismatch'],
      ['(root):typeMismatch'],
      ['(root):typeMismatch'],
    ]);
  });

  it('reads a date, a time and a local date and time inside their range', () => {
    expect(read(field.date({ min: '2026-01-01' }), '2026-02-28').value).toBe(
      '2026-02-28',
    );
    expect(flags(read(field.date(), '2026-02-30'))).toStrictEqual([
      '(root):badInput',
    ]);
    expect(flags(read(field.date(), 20_260_228))).toStrictEqual([
      '(root):typeMismatch',
    ]);
    expect(
      flags(read(field.date({ min: '2026-01-01' }), '2025-12-31')),
    ).toStrictEqual(['(root):rangeUnderflow']);
    expect(flags(read(field.time({ max: '09:00' }), '09:00:00'))).toStrictEqual(
      [],
    );
    expect(flags(read(field.time({ max: '09:00' }), '09:00:01'))).toStrictEqual(
      ['(root):rangeOverflow'],
    );
    expect(read(field.datetime(), '2026-01-01T09:30').value).toBe(
      '2026-01-01T09:30',
    );
    expect(flags(read(field.datetime(), '2026-01-01 09:30'))).toStrictEqual([
      '(root):badInput',
    ]);
  });

  it('reads a date in the years 0 to 99 as the input submits it', () => {
    expect(read(field.date(), '0050-06-01').value).toBe('0050-06-01');
    expect(read(field.datetime(), '0050-06-01T09:30').value).toBe(
      '0050-06-01T09:30',
    );
    expect(
      flags(read(field.date({ min: '0050-01-01' }), '0049-12-31')),
    ).toStrictEqual(['(root):rangeUnderflow']);
    expect(flags(read(field.date(), '0000-01-01'))).toStrictEqual([
      '(root):badInput',
    ]);
    expect(flags(read(field.date(), '2026-00-01'))).toStrictEqual([
      '(root):badInput',
    ]);
    expect(flags(read(field.date(), '2024-02-29'))).toStrictEqual([]);
  });

  it('compares a local date and time with and without seconds', () => {
    const lunch = field.datetime({ max: '2026-01-01T12:00' });
    expect(flags(read(lunch, '2026-01-01T12:00:00'))).toStrictEqual([]);
    expect(flags(read(lunch, '2026-01-01T12:00:00.001'))).toStrictEqual([
      '(root):rangeOverflow',
    ]);
  });
});

describe('a list', () => {
  it('reads an array, keeping only the items it accepts', () => {
    const tags = field.list(field.enum(['sale', 'new']));
    const reading = read(tags, ['sale', 'old', 'new']);
    expect(reading.value).toStrictEqual(['sale', 'new']);
    expect(flags(reading)).toStrictEqual(['1:typeMismatch']);
  });

  it('refuses a value that is not a list, reading it as the fallback', () => {
    const reading = read(field.list(field.string()), 'a');
    expect(reading.value).toStrictEqual([]);
    expect(flags(reading)).toStrictEqual(['(root):typeMismatch']);
  });

  it('refuses a null item rather than skipping it', () => {
    const reading = read(field.list(field.integer()), [1, null, 2]);
    expect(reading.value).toStrictEqual([1, 2]);
    expect(flags(reading)).toStrictEqual(['1:typeMismatch']);
  });

  it('reads an array handed to a scalar as a value of another kind', () => {
    expect(flags(read(field.string(), ['a']))).toStrictEqual([
      '(root):typeMismatch',
    ]);
  });

  it('counts its items against min and max, reading a count it refuses as the fallback', () => {
    const picks = field.list(field.string(), {
      min: 1,
      max: 2,
      default: ['a'],
    });
    const few = read(picks, []);
    expect(flags(few)).toStrictEqual(['(root):tooFew']);
    expect(few.value).toStrictEqual(['a']);
    const many = read(picks, ['a', 'b', 'c']);
    expect(flags(many)).toStrictEqual(['(root):tooMany']);
    expect(many.value).toStrictEqual(['a']);
  });

  it('reads as its default when absent', () => {
    const recent = field.list(field.string(), { default: ['home'] });
    expect(read(recent, undefined).value).toStrictEqual(['home']);
    expect(read(recent, []).value).toStrictEqual([]);
  });
});

describe('an object', () => {
  const prefs = field.object({
    view: field.enum(['grid', 'table'], { default: 'grid' }),
    filter: field.object({ min: field.number({ min: 0 }) }),
    rows: field.list(field.object({ name: field.string({ required: true }) })),
  });

  it('reads each field, salvaging a refused one to its fallback', () => {
    const reading = read(prefs, {
      view: 'list',
      filter: { min: -1 },
      rows: [{ name: 'a' }, { name: '' }],
      extra: true,
    });
    expect(reading.value).toStrictEqual({
      view: 'grid',
      filter: { min: undefined },
      rows: [{ name: 'a' }],
    });
    expect(flags(reading)).toStrictEqual([
      'view:typeMismatch',
      'filter.min:rangeUnderflow',
      'rows.1.name:valueMissing',
    ]);
  });

  it('reads what is not an object as nothing, saying so', () => {
    const reading = read(prefs, 'garbage');
    expect(reading.value).toStrictEqual(fallbackOf(prefs));
    expect(flags(reading)).toStrictEqual(['(root):typeMismatch']);
  });

  it('reads only the keys it declares', () => {
    const asked: PropertyKey[] = [];
    const source = new Proxy(
      {},
      {
        get: (_, key) => {
          asked.push(key);
          return undefined;
        },
      },
    );
    read(field.object({ PORT: field.integer({ default: 3000 }) }), source);
    expect(asked).toStrictEqual(['PORT']);
  });
});

describe('a record', () => {
  const releases = field.record(
    field.object({ status: field.string({ required: true }) }),
  );

  it('reads whatever keys there are, each value by the one declaration', () => {
    expect(
      read(releases, {
        '18': { status: 'current' },
        '19 beta': { status: 'x' },
      }),
    ).toStrictEqual({
      value: { '18': { status: 'current' }, '19 beta': { status: 'x' } },
      issues: [],
    });
  });

  it('leaves out a value it refuses, saying at which key', () => {
    const reading = read(field.object({ releases }), {
      releases: { '18': { status: 'current' }, '19': { status: 1 } },
    });
    expect(reading.value).toStrictEqual({
      releases: { '18': { status: 'current' } },
    });
    expect(reading.issues.map(({ path, flag }) => [path, flag])).toStrictEqual([
      [['releases', '19', 'status'], 'typeMismatch'],
    ]);
  });

  it('refuses a null value rather than skipping its key, unless one may be null', () => {
    expect(
      flags(read(field.record(field.string()), { a: null })),
    ).toStrictEqual(['a:typeMismatch']);
    expect(
      read(field.record(field.nullable(field.string())), { a: null }).value,
    ).toStrictEqual({ a: null });
  });

  it('refuses what is not an object, reading it as empty', () => {
    for (const value of [[], 'a', 1]) {
      expect(read(releases, value).value).toStrictEqual({});
      expect(flags(read(releases, value))).toStrictEqual([
        '(root):typeMismatch',
      ]);
    }
  });

  it('counts the keys it keeps against min and max', () => {
    const one = field.record(field.integer(), { min: 1, max: 2 });
    expect(flags(read(one, {}))).toStrictEqual(['(root):tooFew']);
    expect(read(one, { a: 1, b: 2 }).issues).toStrictEqual([]);
    expect(flags(read(one, { a: 1, b: 2, c: 3 }))).toStrictEqual([
      '(root):tooMany',
    ]);
  });

  it('keeps a key that names a member of every object as a key like any other', () => {
    const input: unknown = JSON.parse(
      '{"__proto__":"a","constructor":"b","toString":"c"}',
    );
    const { value, issues } = read(field.record(field.string()), input);
    expect(issues).toStrictEqual([]);
    expect(Object.entries(value as object)).toStrictEqual([
      ['__proto__', 'a'],
      ['constructor', 'b'],
      ['toString', 'c'],
    ]);
    expect(Object.getPrototypeOf(value)).toBe(Object.prototype);
  });

  it('does not let a __proto__ key reach the prototype through a nested value', () => {
    const input: unknown = JSON.parse('{"__proto__":{"status":"polluted"}}');
    const { value } = read(releases, input);
    expect(Object.keys(value as object)).toStrictEqual(['__proto__']);
    expect((value as Record<string, unknown>).status).toBeUndefined();
    expect(({} as Record<string, unknown>).status).toBeUndefined();
  });

  it('may be left out or null as a whole', () => {
    const labels = field.object({
      a: field.optional(field.record(field.string(), { min: 1 })),
      b: field.nullable(field.record(field.string())),
    });
    expect(read(labels, { b: null })).toStrictEqual({
      value: { a: undefined, b: null },
      issues: [],
    });
    expect(flags(read(labels, { a: {}, b: [] }))).toStrictEqual([
      'a:tooFew',
      'b:typeMismatch',
    ]);
  });
});

describe('a union', () => {
  const target = field.union('kind', {
    text: field.object({ quote: field.string({ required: true }) }),
    block: field.object({ label: field.string({ maxLength: 3 }) }),
  });

  it('reads the object its key names, and no key of another', () => {
    expect(
      read(target, { kind: 'text', quote: 'a', label: 'too long' }),
    ).toStrictEqual({ value: { kind: 'text', quote: 'a' }, issues: [] });
    expect(read(target, { kind: 'block', label: 'b' }).value).toStrictEqual({
      kind: 'block',
      label: 'b',
    });
  });

  it('refuses at the key a value that has none or names no variant', () => {
    const held = field.object({ target });
    expect(read(held, { target: {} })).toMatchObject({
      value: { target: undefined },
      issues: [{ path: ['target', 'kind'], flag: 'valueMissing' }],
    });
    for (const kind of ['image', '', null, 1, 'constructor', '__proto__']) {
      expect(read(held, { target: { kind, quote: 'a' } })).toMatchObject({
        value: { target: undefined },
        issues: [{ path: ['target', 'kind'], flag: 'typeMismatch' }],
      });
    }
  });

  it('refuses what is not an object as a whole', () => {
    for (const value of [[], 'text', 1]) {
      expect(flags(read(target, value))).toStrictEqual(['(root):typeMismatch']);
    }
  });

  it('refuses inside the variant at the path it would have alone', () => {
    const reading = read(field.object({ target }), {
      target: { kind: 'block', label: 'long' },
    });
    expect(flags(reading)).toStrictEqual(['target.label:tooLong']);
    expect(reading.value).toStrictEqual({
      target: { kind: 'block', label: '' },
    });
  });

  it('is an item of a list and a record, which leave out one they refuse', () => {
    expect(
      read(field.list(target), [
        { kind: 'text', quote: 'a' },
        { kind: 'image' },
        null,
        { kind: 'text' },
      ]),
    ).toMatchObject({
      value: [{ kind: 'text', quote: 'a' }],
      issues: [
        { path: [1, 'kind'], flag: 'typeMismatch' },
        { path: [2], flag: 'typeMismatch' },
        { path: [3, 'quote'], flag: 'valueMissing' },
      ],
    });
    expect(
      read(field.record(target), { a: { kind: 'block', label: 'b' } }).value,
    ).toStrictEqual({ a: { kind: 'block', label: 'b' } });
  });

  it('may be null or left out as a whole, and holds another union', () => {
    const tree = field.object({
      last: field.nullable(target),
      next: field.optional(target),
      item: field.union('type', { leaf: field.object({ target }) }),
    });
    const item = { type: 'leaf', target: { kind: 'block', label: 'b' } };
    expect(read(tree, { last: null, item })).toStrictEqual({
      value: { last: null, next: undefined, item },
      issues: [],
    });
    expect(
      flags(read(tree, { last: { kind: 'x' }, next: [], item })),
    ).toStrictEqual(['last.kind:typeMismatch', 'next:typeMismatch']);
  });

  it('lists the variants in words, and has no string to be written as', () => {
    expect(read(target, { kind: 'image' }).issues.map(explain)).toStrictEqual([
      'is not one of "text", "block"',
    ]);
    expect(write(target, { kind: 'text', quote: 'a' })).toBeNull();
  });
});

describe('an unknown', () => {
  it('returns any value as it is, null and "" included', () => {
    const nested = { a: [1, { b: null }] };
    for (const value of [nested, [], 'a', '', 0, false, null]) {
      expect(read(field.unknown(), value)).toStrictEqual({ value, issues: [] });
    }
    expect(read(field.unknown(), nested).value).toBe(nested);
  });

  it('refuses an absent value, unless it is optional', () => {
    const report = field.object({
      body: field.optional(field.unknown()),
      id: field.unknown(),
    });
    expect(read(report, { id: null })).toStrictEqual({
      value: { body: undefined, id: null },
      issues: [],
    });
    expect(read(report, { id: 1, body: null }).value).toStrictEqual({
      body: null,
      id: 1,
    });
    expect(flags(read(report, {}))).toStrictEqual(['id:valueMissing']);
    expect(
      flags(read(field.record(field.unknown()), { a: undefined })),
    ).toStrictEqual(['a:valueMissing']);
  });

  it('keeps every value of a list and a record, null included', () => {
    expect(
      read(field.list(field.unknown(), { min: 3 }), [1, null, '']),
    ).toStrictEqual({ value: [1, null, ''], issues: [] });
    expect(
      read(field.record(field.unknown()), { a: null, b: { c: 1 } }),
    ).toStrictEqual({ value: { a: null, b: { c: 1 } }, issues: [] });
  });

  it('is not spelled as a string, which only a value of some kind is', () => {
    expect(readText(field.unknown(), '')).toStrictEqual({
      value: '',
      issues: [],
    });
    expect(write(field.unknown(), 'a')).toBeNull();
  });
});

describe('a nullable', () => {
  it('reads null as null, and anything else as the declaration inside', () => {
    const score = field.nullable(field.integer({ min: 0 }));
    expect(read(score, null)).toStrictEqual({ value: null, issues: [] });
    expect(read(score, 3)).toStrictEqual({ value: 3, issues: [] });
    expect(flags(read(score, '3'))).toStrictEqual(['(root):typeMismatch']);
    expect(flags(read(score, -1))).toStrictEqual(['(root):rangeUnderflow']);
  });

  it('refuses an absent value rather than filling it in with null', () => {
    const row = field.object({ note: field.nullable(field.string()) });
    expect(flags(read(row, {}))).toStrictEqual(['note:valueMissing']);
    expect(read(row, { note: null })).toStrictEqual({
      value: { note: null },
      issues: [],
    });
  });

  it('checks "" as a value, which the constraints of text then hold for', () => {
    expect(read(field.nullable(field.string()), '')).toStrictEqual({
      value: '',
      issues: [],
    });
    for (const [declared, flag] of [
      [field.string({ minLength: 1 }), 'tooShort'],
      [field.string({ pattern: 'a+' }), 'patternMismatch'],
      [field.email(), 'typeMismatch'],
      [field.url(), 'typeMismatch'],
    ] as const) {
      expect(flags(read(field.nullable(declared), ''))).toStrictEqual([
        `(root):${flag}`,
      ]);
    }
  });

  it('salvages a refused value to null', () => {
    for (const declared of [
      field.nullable(field.string({ minLength: 1 })),
      field.nullable(field.list(field.integer(), { min: 1 })),
      field.nullable(field.object({ on: field.boolean() })),
    ]) {
      expect(read(declared, '')).toMatchObject({
        value: null,
        issues: [{ path: [] }],
      });
      expect(read(declared, undefined).value).toBeNull();
    }
    expect(
      read(field.nullable(field.list(field.integer(), { min: 1 })), []),
    ).toMatchObject({ value: null, issues: [{ flag: 'tooFew' }] });
  });

  it('reads the object inside field by field, as it would alone', () => {
    const last = field.nullable(
      field.object({
        at: field.string({ minLength: 1 }),
        count: field.integer({ min: 0, default: 0 }),
      }),
    );
    expect(read(last, { at: 'a', count: -1 })).toMatchObject({
      value: { at: 'a', count: 0 },
      issues: [{ path: ['count'], flag: 'rangeUnderflow' }],
    });
    expect(flags(read(last, []))).toStrictEqual(['(root):typeMismatch']);
  });

  it('is an item of a list that may be null', () => {
    const scores = field.list(field.nullable(field.integer()));
    expect(read(scores, [1, null, 2])).toStrictEqual({
      value: [1, null, 2],
      issues: [],
    });
    expect(read(scores, [1, 'a', undefined])).toMatchObject({
      value: [1],
      issues: [
        { path: [1], flag: 'typeMismatch' },
        { path: [2], flag: 'valueMissing' },
      ],
    });
  });

  it('is never null from strings, and has none to be written as', () => {
    const score = field.nullable(field.integer());
    expect(readText(score, '3')).toStrictEqual({ value: 3, issues: [] });
    expect(readText(score, ['3', '4']).value).toBe(3);
    for (const absent of [undefined, '', [], ['']]) {
      expect(flags(readText(score, absent))).toStrictEqual([
        '(root):valueMissing',
      ]);
    }
    expect(write(score, 3)).toBeNull();
    expect(write(score, null)).toBeNull();
  });

  it('names the declaration inside as what refused, for its words', () => {
    const score = field.nullable(field.integer({ min: 1 }));
    expect(
      [undefined, 0, 'a'].flatMap((value) =>
        read(score, value).issues.map(explain),
      ),
    ).toStrictEqual(['is missing', 'is below 1', 'is not a number']);
  });
});

describe('an optional', () => {
  it('reads an absent value as undefined, and a present one as the declaration inside', () => {
    const search = field.object({
      type: field.optional(field.string({ minLength: 1 })),
    });
    for (const input of [{}, { type: undefined }]) {
      expect(read(search, input)).toStrictEqual({
        value: { type: undefined },
        issues: [],
      });
    }
    expect(read(search, { type: 'csp' }).value).toStrictEqual({ type: 'csp' });
    expect(flags(read(search, { type: '' }))).toStrictEqual(['type:tooShort']);
    expect(flags(read(search, { type: 1 }))).toStrictEqual([
      'type:typeMismatch',
    ]);
  });

  it('tells "" from an absent text', () => {
    const note = field.optional(field.string());
    expect(read(note, '')).toStrictEqual({ value: '', issues: [] });
    expect(read(note, undefined)).toStrictEqual({
      value: undefined,
      issues: [],
    });
  });

  it('refuses null, which only a nullable inside takes', () => {
    for (const declared of [
      field.string(),
      field.integer(),
      field.list(field.string()),
      field.object({ on: field.boolean() }),
    ]) {
      expect(read(field.optional(declared), null)).toStrictEqual({
        value: undefined,
        issues: [{ path: [], flag: 'typeMismatch', field: declared }],
      });
    }
    const note = field.optional(field.nullable(field.string({ minLength: 1 })));
    expect(read(note, null)).toStrictEqual({ value: null, issues: [] });
    expect(read(note, undefined)).toStrictEqual({
      value: undefined,
      issues: [],
    });
    expect(flags(read(note, ''))).toStrictEqual(['(root):tooShort']);
  });

  it('leaves out an object or a list as a whole, with what they require', () => {
    const range = field.optional(
      field.object({ from: field.date({ required: true }) }),
    );
    expect(read(range, undefined)).toStrictEqual({
      value: undefined,
      issues: [],
    });
    expect(flags(read(range, {}))).toStrictEqual(['from:valueMissing']);
    const tags = field.optional(field.list(field.string(), { min: 1 }));
    expect(read(tags, undefined)).toStrictEqual({
      value: undefined,
      issues: [],
    });
    expect(read(tags, [])).toMatchObject({
      value: undefined,
      issues: [{ flag: 'tooFew' }],
    });
  });

  it('is absent from strings where the kind inside is, and has none to be written as', () => {
    const size = field.optional(field.integer());
    expect(readText(size, '3')).toStrictEqual({ value: 3, issues: [] });
    for (const absent of [undefined, '', [], ['']]) {
      expect(readText(size, absent)).toStrictEqual({
        value: undefined,
        issues: [],
      });
    }
    expect(readText(field.optional(field.string()), '').value).toBe('');
    const ids = field.optional(field.nullable(field.list(field.integer())));
    expect(readText(ids, ['1', '2']).value).toStrictEqual([1, 2]);
    expect(write(size, 3)).toBeNull();
    expect(write(size, undefined)).toStrictEqual([]);
  });
});

describe('an either', () => {
  const cols = field.either([
    field.enum([1, 2, 3]),
    field.enum(['auto-fill', 'auto-fit']),
  ]);
  const message = field.either([
    field.string({ maxLength: 3 }),
    field.list(field.string({ maxLength: 3 }), { min: 1 }),
  ]);

  it.each([
    { declared: cols, value: 2 },
    { declared: cols, value: 'auto-fit' },
    { declared: message, value: '' },
    { declared: message, value: 'a' },
    { declared: message, value: ['a', ''] },
    { declared: field.either([field.boolean(), field.date()]), value: false },
  ])('reads $value by the declaration of its type', ({ declared, value }) => {
    expect(read(declared, value)).toStrictEqual({ value, issues: [] });
  });

  it('names every declaration in refusing a value that fits none', () => {
    for (const given of [4, 'auto', true, [1], {}, Number.NaN]) {
      const { value, issues } = read(cols, given);
      expect(value).toBeUndefined();
      expect(issues).toStrictEqual([
        { path: [], flag: 'typeMismatch', field: cols },
      ]);
      expect(issues.map(explain)).toStrictEqual([
        'is not one of 1, 2, 3 or one of "auto-fill", "auto-fit"',
      ]);
    }
    expect(read(message, 1).issues.map(explain)).toStrictEqual([
      'is not text or a list',
    ]);
  });

  it('refuses a value of a type it takes as the declaration of that type does', () => {
    expect(flags(read(message, 'abcd'))).toStrictEqual(['(root):tooLong']);
    expect(flags(read(message, []))).toStrictEqual(['(root):tooFew']);
    expect(read(message, ['a', 1, 'abcd'])).toMatchObject({
      value: ['a'],
      issues: [
        { path: [1], flag: 'typeMismatch' },
        { path: [2], flag: 'tooLong' },
      ],
    });
    const target = field.either([
      field.string({ pattern: 'a+' }),
      field.union('kind', { a: field.object({ on: field.boolean() }) }),
    ]);
    expect(flags(read(target, ''))).toStrictEqual(['(root):patternMismatch']);
    expect(flags(read(target, { kind: 'b' }))).toStrictEqual([
      'kind:typeMismatch',
    ]);
    expect(flags(read(target, { kind: 'a', on: 1 }))).toStrictEqual([
      'on:typeMismatch',
    ]);
  });

  it('refuses an absent value, but where it is wrapped', () => {
    const row = field.object({ message });
    for (const [input, flag] of [
      [{}, 'valueMissing'],
      [{ message: null }, 'typeMismatch'],
    ] as const) {
      expect(read(row, input)).toStrictEqual({
        value: { message: undefined },
        issues: [{ path: ['message'], flag, field: message }],
      });
    }
    expect(read(field.optional(message), undefined)).toStrictEqual({
      value: undefined,
      issues: [],
    });
    const nullable = field.nullable(message);
    expect(read(nullable, null)).toStrictEqual({ value: null, issues: [] });
    expect(read(nullable, 1)).toMatchObject({
      value: null,
      issues: [{ path: [], flag: 'typeMismatch' }],
    });
    expect(read(nullable, 'abcd')).toMatchObject({
      value: null,
      issues: [{ path: [], flag: 'tooLong' }],
    });
  });

  it('is the item of a list or a record, which leaves out one it refuses', () => {
    const id = field.either([field.integer(), field.string()]);
    expect(read(field.list(id), [1, 'a', null, true, ''])).toMatchObject({
      value: [1, 'a', ''],
      issues: [
        { path: [2], flag: 'typeMismatch', field: id },
        { path: [3], flag: 'typeMismatch', field: id },
      ],
    });
    expect(read(field.record(id), { a: 1, b: 'c', d: 1.5 })).toMatchObject({
      value: { a: 1, b: 'c' },
      issues: [{ path: ['d'], flag: 'stepMismatch' }],
    });
  });

  it('has no string to be written as', () => {
    expect(write(message, 'a')).toBeNull();
  });
});

describe('salvage', () => {
  it('reads what is absent or null as the default, or the kind’s empty value', () => {
    for (const absent of [undefined, null]) {
      expect(salvage(field.string(), absent)).toBe('');
      expect(salvage(field.string({ required: true }), absent)).toBe('');
      expect(salvage(field.boolean(), absent)).toBe(false);
      expect(salvage(field.list(field.string()), absent)).toStrictEqual([]);
      expect(salvage(field.record(field.string()), absent)).toStrictEqual({});
      expect(salvage(field.integer(), absent)).toBeUndefined();
      expect(salvage(field.integer({ default: 3 }), absent)).toBe(3);
      expect(
        salvage(
          field.object({
            a: field.boolean(),
            b: field.integer({ default: 1 }),
          }),
          absent,
        ),
      ).toStrictEqual({ a: false, b: 1 });
    }
  });

  it('fills in the keys an older declaration did not have', () => {
    const prefs = field.object({
      view: field.enum(['grid', 'table'], { default: 'grid' }),
      note: field.string(),
      filter: field.object({ min: field.number({ min: 0 }) }),
      recent: field.list(field.string(), { default: ['home'] }),
    });
    expect(salvage(prefs, { view: 'table' })).toStrictEqual({
      view: 'table',
      note: '',
      filter: { min: undefined },
      recent: ['home'],
    });
  });

  it('replaces what the declaration refuses, and leaves the rest', () => {
    const prefs = field.object({
      page: field.integer({ min: 1, default: 1 }),
      tags: field.list(field.string({ maxLength: 2 })),
      rows: field.list(field.object({ id: field.integer() })),
    });
    expect(
      salvage(prefs, {
        page: '2',
        tags: ['ab', null, 'abc', 'c'],
        rows: [{ id: 1 }, {}, null, 'x'],
      }),
    ).toStrictEqual({
      page: 1,
      tags: ['ab', 'c'],
      rows: [{ id: 1 }, { id: undefined }, { id: undefined }],
    });
    expect(salvage(prefs, 'garbage')).toStrictEqual({
      page: 1,
      tags: [],
      rows: [],
    });
  });

  it('keeps a stored "" whatever the constraints of its text', () => {
    expect(salvage(field.string({ minLength: 3, default: 'abc' }), '')).toBe(
      '',
    );
    expect(salvage(field.email(), '')).toBe('');
  });
});

describe('readText', () => {
  it('reads a number only as a number input submits it', () => {
    const page = field.integer({ default: 1 });
    expect(readText(page, '2e1').value).toBe(20);
    for (const spelled of ['0x10', ' 2', 'Infinity', '1e999', 'two']) {
      expect(flags(readText(page, spelled))).toStrictEqual(['(root):badInput']);
    }
  });

  it('checks what it spelled as read does', () => {
    const amount = field.number({ min: 0.5, max: 10, step: 0.5 });
    expect(readText(amount, '1.5').value).toBe(1.5);
    expect(flags(readText(amount, '0'))).toStrictEqual([
      '(root):rangeUnderflow',
    ]);
    expect(flags(readText(amount, '1.2'))).toStrictEqual([
      '(root):stepMismatch',
    ]);
    expect(flags(readText(field.integer(), '1.5'))).toStrictEqual([
      '(root):stepMismatch',
    ]);
  });

  it('reads a boolean as the strings true and false only', () => {
    expect(readText(field.boolean(), 'true').value).toBe(true);
    expect(readText(field.boolean({ default: true }), 'false').value).toBe(
      false,
    );
    expect(flags(readText(field.boolean(), 'yes'))).toStrictEqual([
      '(root):typeMismatch',
    ]);
    expect(flags(readText(field.boolean(), true))).toStrictEqual([
      '(root):typeMismatch',
    ]);
    expect(
      flags(readText(field.boolean({ required: true }), 'false')),
    ).toStrictEqual(['(root):valueMissing']);
  });

  it('reads an enum of numbers from the string each is written as', () => {
    const size = field.enum([10, 0.5]);
    expect(readText(size, '10')).toStrictEqual({ value: 10, issues: [] });
    expect(readText(size, '0.5').value).toBe(0.5);
    expect(
      ['1e1', '10.0', ' 10', '20'].map((text) => flags(readText(size, text))),
    ).toStrictEqual([
      ['(root):typeMismatch'],
      ['(root):typeMismatch'],
      ['(root):typeMismatch'],
      ['(root):typeMismatch'],
    ]);
    expect(readText(size, '')).toStrictEqual({ value: undefined, issues: [] });
  });

  it('reads an empty string as absent for every kind but text', () => {
    expect(readText(field.integer({ default: 1 }), '').value).toBe(1);
    expect(readText(field.date(), '').value).toBeUndefined();
    expect(readText(field.enum(['', 'new']), '').value).toBeUndefined();
    expect(readText(field.string({ default: 'x' }), '').value).toBe('');
  });

  it('reads an empty file as absent', () => {
    expect(
      flags(readText(field.file({ required: true }), new File([], ''))),
    ).toStrictEqual(['(root):valueMissing']);
  });

  it('reads the first of repeated strings for a scalar', () => {
    expect(readText(field.integer(), ['3', '4']).value).toBe(3);
  });

  it('skips the empty items of a kind with no empty value', () => {
    expect(
      readText(field.list(field.integer()), ['1', '', '2']).value,
    ).toStrictEqual([1, 2]);
  });

  it('reads each field of an object from its strings', () => {
    const env = field.object({
      PORT: field.integer({ default: 3000 }),
      DEBUG: field.boolean(),
    });
    expect(readText(env, { PORT: '8080', DEBUG: 'true' }).value).toStrictEqual({
      PORT: 8080,
      DEBUG: true,
    });
  });
});

describe('write', () => {
  it('writes a string per item, a value equal to the default included', () => {
    expect(write(field.integer({ default: 1 }), 2)).toStrictEqual(['2']);
    expect(write(field.integer({ default: 1 }), 1)).toStrictEqual(['1']);
    expect(
      write(field.enum(['new', 'old'], { default: 'new' }), 'new'),
    ).toStrictEqual(['new']);
    expect(write(field.boolean(), true)).toStrictEqual(['true']);
    expect(write(field.enum([10, 20]), 10)).toStrictEqual(['10']);
    expect(write(field.list(field.string()), ['a', 'b'])).toStrictEqual([
      'a',
      'b',
    ]);
    expect(
      write(field.list(field.string(), { default: ['a'] }), ['a']),
    ).toStrictEqual(['a']);
  });

  it('writes nothing for what an absent value reads as without a default, whatever the default', () => {
    expect(write(field.string(), '')).toStrictEqual([]);
    expect(write(field.string({ default: 'x' }), '')).toStrictEqual([]);
    expect(write(field.boolean({ default: true }), false)).toStrictEqual([]);
    expect(
      write(field.list(field.string(), { default: ['a'] }), []),
    ).toStrictEqual([]);
    expect(write(field.integer({ default: 1 }), undefined)).toStrictEqual([]);
    expect(write(field.string(), undefined)).toStrictEqual([]);
  });

  it('writes an item equal to its kind’s empty value, which a list keeps', () => {
    expect(write(field.list(field.string()), [''])).toStrictEqual(['']);
    expect(write(field.list(field.boolean()), [false])).toStrictEqual([
      'false',
    ]);
  });

  it('says null for a value of another kind or a kind no string holds', () => {
    expect(write(field.integer(), '2')).toBeNull();
    expect(write(field.enum([1, 2]), '1')).toBeNull();
    expect(write(field.enum(['1', '2']), 1)).toBeNull();
    expect(write(field.list(field.integer()), ['2'])).toBeNull();
    expect(write(field.object({ a: field.string() }), { a: 'x' })).toBeNull();
    expect(write(field.record(field.string()), { a: 'x' })).toBeNull();
  });
});

describe('explain', () => {
  it('words a refusal without the value refused', () => {
    const port = read(field.integer({ min: 1 }), 0).issues.map(explain);
    expect(port).toStrictEqual(['is below 1']);
    const url = read(field.url({ required: true }), undefined).issues;
    expect(url.map(explain)).toStrictEqual(['is missing']);
  });

  it('names the numbers of an enum as they are written', () => {
    const rating = read(field.enum([1, 2]), 3).issues;
    expect(rating.map(explain)).toStrictEqual(['is not one of 1, 2']);
  });

  it('names the end an integer stops at without a bound', () => {
    const words = [2 ** 53, -(2 ** 53)].flatMap((value) =>
      read(field.integer(), value).issues.map(explain),
    );
    expect(words).toStrictEqual([
      'is above 9007199254740991',
      'is below -9007199254740991',
    ]);
  });

  it('names a list as what a value that is not an array should have been', () => {
    const tags = read(field.list(field.string()), { tag: 'sale' }).issues;
    expect(tags.map(explain)).toStrictEqual(['is not a list']);
  });
});
