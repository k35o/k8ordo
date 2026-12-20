import type {
  FieldData,
  Flag,
  ListData,
  ObjectData,
  ScalarData,
  TextData,
  TimeData,
  TimeKind,
} from './kinds';

export type Issue = {
  /** Keys and list indexes from the value read down to the one refused. */
  readonly path: ReadonlyArray<string | number>;
  readonly flag: Flag;
  /** The declaration that refused it, for wording the refusal. */
  readonly field: FieldData;
};

/**
 * What a reading produced: the value with every refused part replaced by
 * its fallback (a list keeps only the items it accepted), and what was
 * refused. A place that salvages takes `value`; one that refuses looks at
 * `issues` first.
 */
export type Reading = {
  readonly value: unknown;
  readonly issues: readonly Issue[];
};

// HTML の valid e-mail address。type="email" の typeMismatch と同じ判定
const EMAIL =
  /^[a-zA-Z0-9.!#$%&'*+/=?^_`{|}~-]+@[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?(?:\.[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?)*$/u;
// Number() は '0x10' も ' 1 ' も数にする。HTML の valid floating-point number
// だけを数として読む
const FLOAT = /^-?(?:\d+(?:\.\d+)?|\.\d+)(?:[eE][-+]?\d+)?$/u;
const DATE = /^(\d{4})-(\d{2})-(\d{2})$/u;
const TIME = /^(?:[01]\d|2[0-3]):[0-5]\d(?::[0-5]\d(?:\.\d{1,3})?)?$/u;

const isText = (field: FieldData): field is TextData =>
  field['~kind'] === 'string' ||
  field['~kind'] === 'email' ||
  field['~kind'] === 'url' ||
  field['~kind'] === 'tel' ||
  field['~kind'] === 'password';

const isDate = (text: string): boolean => {
  const match = DATE.exec(text);
  if (match === null) return false;
  const [year, month, day] = match.slice(1).map(Number) as [
    number,
    number,
    number,
  ];
  // Temporal は HTML が認めない 0 年を受け付け、0 月と 0 日では投げるので先に除く
  if (year < 1 || month < 1 || month > 12 || day < 1) return false;
  return day <= Temporal.PlainYearMonth.from({ year, month }).daysInMonth;
};

export const isTimeText = (field: TimeData, text: string): boolean => {
  if (field['~kind'] === 'date') return isDate(text);
  if (field['~kind'] === 'time') return TIME.test(text);
  const [date = '', time = '', ...rest] = text.split('T');
  return rest.length === 0 && isDate(date) && TIME.test(time);
};

const compareTimes = (kind: TimeKind, a: string, b: string): number => {
  switch (kind) {
    case 'date':
      return Temporal.PlainDate.compare(a, b);
    case 'time':
      return Temporal.PlainTime.compare(a, b);
    case 'datetime':
      return Temporal.PlainDateTime.compare(a, b);
    default: {
      const unexpected: never = kind;
      throw new TypeError(`read: unknown kind ${JSON.stringify(unexpected)}`);
    }
  }
};

const patterns = new WeakMap<TextData, RegExp>();

/** The `pattern` as the attribute applies it: the whole value, with the `v` flag. */
export const patternOf = (field: TextData): RegExp | undefined => {
  const { pattern } = field;
  if (pattern === undefined) return undefined;
  return patterns.getOrInsertComputed(
    field,
    () => new RegExp(`^(?:${pattern})$`, 'v'),
  );
};

/** Structural equality over what a reading produces. */
export const equal = (a: unknown, b: unknown): boolean => {
  if (Object.is(a, b)) return true;
  if (Array.isArray(a) && Array.isArray(b)) {
    return (
      a.length === b.length && a.every((each, index) => equal(each, b[index]))
    );
  }
  if (
    typeof a === 'object' &&
    a !== null &&
    typeof b === 'object' &&
    b !== null &&
    Object.getPrototypeOf(a) === Object.prototype &&
    Object.getPrototypeOf(b) === Object.prototype
  ) {
    const aKeys = Object.keys(a);
    return (
      aKeys.length === Object.keys(b).length &&
      aKeys.every(
        (key) =>
          key in b &&
          equal(
            (a as Record<string, unknown>)[key],
            (b as Record<string, unknown>)[key],
          ),
      )
    );
  }
  return false;
};

const emptyOf = (field: FieldData): unknown => {
  switch (field['~kind']) {
    case 'list':
      return [];
    case 'boolean':
      return false;
    default:
      return isText(field) ? '' : undefined;
  }
};

/**
 * What an absent value reads as: the `default`, else the kind's empty value
 * — `''` for text, `false` for a boolean, `[]` for a list, each field's own
 * for an object — or `undefined` for a kind that has none.
 */
export const fallbackOf = (field: FieldData): unknown => {
  switch (field['~kind']) {
    case 'object':
      return Object.fromEntries(
        Object.entries(field.fields).map(([key, child]) => [
          key,
          fallbackOf(child),
        ]),
      );
    case 'file':
      return undefined;
    default:
      return field.default ?? emptyOf(field);
  }
};

const isAbsent = (field: FieldData, input: unknown): boolean =>
  input === undefined ||
  input === null ||
  (input === '' && !isText(field)) ||
  (input instanceof File && input.size === 0 && input.name === '');

type Parsed = { readonly value: unknown } | Flag;

const parseNumber = (
  field: ScalarData & { readonly '~kind': 'number' | 'integer' },
  input: unknown,
): Parsed => {
  let number: number;
  if (typeof input === 'number') number = input;
  else if (typeof input === 'string' && FLOAT.test(input)) {
    number = Number(input);
  } else return 'badInput';
  if (!Number.isFinite(number)) return 'badInput';
  if (field.min !== undefined && number < field.min) return 'rangeUnderflow';
  if (field.max !== undefined && number > field.max) return 'rangeOverflow';
  if (field['~kind'] === 'integer' && !Number.isInteger(number)) {
    return 'stepMismatch';
  }
  if (field.step !== undefined) {
    const steps = (number - (field.min ?? 0)) / field.step;
    if (Math.abs(steps - Math.round(steps)) > 1e-9) return 'stepMismatch';
  }
  return { value: number };
};

const parseScalar = (
  field: Exclude<FieldData, ListData | ObjectData>,
  input: unknown,
): Parsed => {
  switch (field['~kind']) {
    case 'number':
    case 'integer':
      return parseNumber(field, input);
    case 'boolean': {
      const value =
        input === true || input === 'true'
          ? true
          : input === false || input === 'false'
            ? false
            : undefined;
      if (value === undefined) return 'typeMismatch';
      return !value && field.required === true ? 'valueMissing' : { value };
    }
    case 'enum':
      return typeof input === 'string' && field.values.includes(input)
        ? { value: input }
        : 'typeMismatch';
    case 'date':
    case 'time':
    case 'datetime': {
      if (typeof input !== 'string' || !isTimeText(field, input)) {
        return 'badInput';
      }
      const kind = field['~kind'];
      if (field.min !== undefined && compareTimes(kind, input, field.min) < 0) {
        return 'rangeUnderflow';
      }
      if (field.max !== undefined && compareTimes(kind, input, field.max) > 0) {
        return 'rangeOverflow';
      }
      return { value: input };
    }
    case 'file':
      return input instanceof File ? { value: input } : 'typeMismatch';
    default: {
      if (typeof input !== 'string') return 'typeMismatch';
      if (input === '') {
        return field.required === true ? 'valueMissing' : { value: input };
      }
      if (field['~kind'] === 'email' && !EMAIL.test(input)) {
        return 'typeMismatch';
      }
      if (field['~kind'] === 'url' && !URL.canParse(input)) {
        return 'typeMismatch';
      }
      if (field.minLength !== undefined && input.length < field.minLength) {
        return 'tooShort';
      }
      if (field.maxLength !== undefined && input.length > field.maxLength) {
        return 'tooLong';
      }
      if (patternOf(field)?.test(input) === false) return 'patternMismatch';
      return { value: input };
    }
  }
};

const readAt = (
  field: FieldData,
  input: unknown,
  path: ReadonlyArray<string | number>,
  issues: Issue[],
): unknown => {
  if (field['~kind'] === 'object') {
    const source =
      typeof input === 'object' && input !== null && !Array.isArray(input)
        ? (input as Readonly<Record<string, unknown>>)
        : {};
    if (input !== undefined && input !== null && source !== input) {
      issues.push({ path, flag: 'typeMismatch', field });
    }
    return Object.fromEntries(
      Object.entries(field.fields).map(([key, child]) => [
        key,
        readAt(child, source[key], [...path, key], issues),
      ]),
    );
  }
  if (field['~kind'] === 'list') {
    if (isAbsent(field, input) && field.default !== undefined) {
      return field.default;
    }
    if (!Array.isArray(input) && !isAbsent(field, input)) {
      issues.push({ path, flag: 'typeMismatch', field });
      return fallbackOf(field);
    }
    const items: readonly unknown[] = Array.isArray(input) ? input : [];
    const kept: unknown[] = [];
    for (const [index, each] of items.entries()) {
      if (field.item['~kind'] !== 'object' && isAbsent(field.item, each)) {
        continue;
      }
      const before = issues.length;
      const value = readAt(field.item, each, [...path, index], issues);
      if (issues.length === before) kept.push(value);
    }
    if (field.min !== undefined && kept.length < field.min) {
      issues.push({ path, flag: 'tooFew', field });
      return fallbackOf(field);
    }
    if (field.max !== undefined && kept.length > field.max) {
      issues.push({ path, flag: 'tooMany', field });
      return fallbackOf(field);
    }
    return kept;
  }
  const one: unknown = Array.isArray(input) ? input[0] : input;
  if (isAbsent(field, one)) {
    if (field.required === true) {
      issues.push({ path, flag: 'valueMissing', field });
    }
    return fallbackOf(field);
  }
  const parsed = parseScalar(field, one);
  if (typeof parsed === 'string') {
    issues.push({ path, flag: parsed, field });
    return fallbackOf(field);
  }
  return parsed.value;
};

/**
 * Reads a value the way the declaration says, from what a place holds: a
 * string or the strings of a repeated param (a URL, a form, an environment
 * variable), or the value itself (JSON, a history entry). A scalar handed
 * several strings reads the first.
 */
export const read = (field: FieldData, input: unknown): Reading => {
  const issues: Issue[] = [];
  const value = readAt(field, input, [], issues);
  return { value, issues };
};

const spell = (field: FieldData, value: unknown): string | null => {
  switch (field['~kind']) {
    case 'number':
    case 'integer':
      return typeof value === 'number' ? String(value) : null;
    case 'boolean':
      return typeof value === 'boolean' ? String(value) : null;
    case 'file':
    case 'list':
    case 'object':
      return null;
    default:
      return typeof value === 'string' ? value : null;
  }
};

/**
 * The strings a value is written as where a place holds strings (a URL, a
 * form's echo): one per item of a list, and none for `undefined` or the
 * kind's empty value — `''`, `false`, `[]` — which an absent value reads as
 * without a default. A value equal to the default is written: whether to
 * leave it out is the place's. `null` when the value is not one the
 * declaration can spell — a value of another kind, or a kind no string
 * holds.
 */
export const write = (
  field: FieldData,
  value: unknown,
): readonly string[] | null => {
  if (value === undefined || equal(value, emptyOf(field))) return [];
  if (field['~kind'] === 'list') {
    if (!Array.isArray(value)) return null;
    const spelled: string[] = [];
    for (const each of value) {
      const one = spell(field.item, each);
      if (one === null) return null;
      spelled.push(one);
    }
    return spelled;
  }
  const one = spell(field, value);
  return one === null ? null : [one];
};

/**
 * Reads the strings a place holds — a URL's search, a form's entries, an
 * environment variable, a route param — as the declaration's kinds. Never
 * throws.
 */
export const readText = (field: FieldData, input: unknown): Reading =>
  read(field, input);
