import type {
  EitherData,
  EnumData,
  FieldData,
  Flag,
  ListData,
  NullableData,
  NumberData,
  ObjectData,
  OptionalData,
  RecordData,
  TextData,
  TimeData,
  TimeKind,
  UnionData,
  UnknownData,
} from './kinds';

export type Issue = {
  /** Keys and list indexes from the value read down to the one refused. */
  readonly path: ReadonlyArray<string | number>;
  readonly flag: Flag;
  /**
   * The declaration that refused it, for wording the refusal: the one inside,
   * for a wrapper, and an enum of the variants for the key of a union.
   */
  readonly field: Exclude<FieldData, NullableData | OptionalData>;
};

/**
 * What a reading produced: the value with every refused part replaced by
 * its fallback (a list or a record keeps only the items it accepted), and what was
 * refused. A place that salvages takes `value`; one that refuses looks at
 * `issues` first.
 */
export type Reading = {
  readonly value: unknown;
  readonly issues: readonly Issue[];
};

// HTML の valid e-mail address。type="email" の typeMismatch と同じ判定
export const EMAIL =
  /^[a-zA-Z0-9.!#$%&'*+/=?^_`{|}~-]+@[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?(?:\.[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?)*$/u;
// Number() は '0x10' も ' 1 ' も数にする。HTML の valid floating-point number
// だけを数として読む
const FLOAT = /^-?(?:\d+(?:\.\d+)?|\.\d+)(?:[eE][-+]?\d+)?$/u;
const DATE = /^(\d{4})-(\d{2})-(\d{2})$/u;
export const TIME = /^(?:[01]\d|2[0-3]):[0-5]\d(?::[0-5]\d(?:\.\d{1,3})?)?$/u;

type JsonType = 'string' | 'number' | 'boolean' | 'array' | 'object';

/** The JSON type every value of a declaration has. */
export const jsonTypeOf = (field: EitherData['branches'][number]): JsonType => {
  switch (field['~kind']) {
    case 'number':
    case 'integer':
      return 'number';
    case 'boolean':
      return 'boolean';
    case 'enum':
      return typeof field.values[0] === 'number' ? 'number' : 'string';
    case 'list':
      return 'array';
    case 'object':
    case 'record':
    case 'union':
      return 'object';
    default:
      return 'string';
  }
};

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
    case 'record':
      return {};
    case 'boolean':
      return false;
    default:
      return isText(field) ? '' : undefined;
  }
};

/**
 * What an absent value reads as: the `default`, else the kind's empty value
 * — `''` for text, `false` for a boolean, `[]` for a list, `{}` for a
 * record, each field's own for an object, `null` for a nullable — or `undefined` for a kind that has
 * none.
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
    case 'nullable':
      return null;
    case 'optional':
    case 'file':
    case 'union':
    case 'either':
    case 'unknown':
      return undefined;
    case 'record':
      return emptyOf(field);
    default:
      return field.default ?? emptyOf(field);
  }
};

/**
 * Where a value comes from. `json` is a value as JSON holds it, read by its
 * type; `stored` is one the application wrote earlier, whose absences are
 * filled in; `text` is the strings a URL, a form, an environment variable or a
 * route param holds, spelled into the kind before the same checks.
 */
type Source = 'json' | 'stored' | 'text';

const isAbsent = (field: FieldData, input: unknown, source: Source): boolean =>
  source === 'text'
    ? input === undefined ||
      (input === '' && !isText(field)) ||
      (input instanceof File && input.size === 0 && input.name === '')
    : input === undefined || input === null;

// 繰り返された param は 1 つ目を読む。JSON の配列は 1 つの値ではない
const firstOf = (field: FieldData, input: unknown, source: Source): unknown =>
  source === 'text' &&
  field['~kind'] !== 'list' &&
  field['~kind'] !== 'object' &&
  field['~kind'] !== 'record' &&
  field['~kind'] !== 'union' &&
  field['~kind'] !== 'either' &&
  Array.isArray(input)
    ? input[0]
    : input;

type Parsed = { readonly value: unknown } | Flag;

const choicesOf = ({ values }: EnumData): readonly unknown[] => values;

/** A string as the kind it spells, or the flag a browser control would raise. */
const fromText = (field: FieldData, input: unknown): Parsed => {
  switch (field['~kind']) {
    case 'number':
    case 'integer': {
      if (typeof input !== 'string' || !FLOAT.test(input)) return 'badInput';
      const number = Number(input);
      return Number.isFinite(number) ? { value: number } : 'badInput';
    }
    case 'boolean':
      return input === 'true'
        ? { value: true }
        : input === 'false'
          ? { value: false }
          : 'typeMismatch';
    case 'enum': {
      const value = choicesOf(field).find((each) => String(each) === input);
      return value === undefined ? 'typeMismatch' : { value };
    }
    default:
      return { value: input };
  }
};

/** Whether a number is a whole count of steps away from `from`. */
export const isOnStep = (value: number, step: number, from = 0): boolean => {
  const steps = (value - from) / step;
  // 2 進数に直すとき、引くとき、割るときの丸めは、合わせても両端の大きさの
  // 2 * EPSILON 倍を超えない。整数は丸めずに表せるので、許す誤差が無い
  const slack = [value, step, from].every(Number.isInteger)
    ? 0
    : (2 * Number.EPSILON * (Math.abs(value) + Math.abs(from))) / step;
  // 許す誤差が半歩に届く値と、桁があふれて NaN になる値は、倍数かどうかが数に
  // 残っていない。<= で比べると NaN を拒むので、外れていると言えるときだけ拒む
  return !(Math.abs(steps - Math.round(steps)) > slack);
};

/**
 * The range a number is read in. An integer without a bound of its own stops
 * at the safe ones: past them a double no longer holds the number that was
 * written, so two different ones would read as the same value.
 */
export const boundsOf = ({
  '~kind': kind,
  min,
  max,
}: NumberData): Pick<NumberData, 'min' | 'max'> =>
  kind === 'integer'
    ? {
        min: min ?? Number.MIN_SAFE_INTEGER,
        max: max ?? Number.MAX_SAFE_INTEGER,
      }
    : { min, max };

const checkNumber = (field: NumberData, input: unknown): Parsed => {
  if (typeof input !== 'number' || !Number.isFinite(input)) {
    return 'typeMismatch';
  }
  const { min: least, max: most } = boundsOf(field);
  if (least !== undefined && input < least) return 'rangeUnderflow';
  if (most !== undefined && input > most) return 'rangeOverflow';
  if (field['~kind'] === 'integer' && !Number.isInteger(input)) {
    return 'stepMismatch';
  }
  if (field.step !== undefined) {
    const { step, min = 0 } = field;
    // 0 から数えても同じなら引かない。引き算は桁を落とすことがある
    const from = isOnStep(min, step) ? 0 : min;
    if (!isOnStep(input, step, from)) return 'stepMismatch';
  }
  return { value: input };
};

const checkScalar = (
  field: Exclude<
    FieldData,
    | ListData
    | ObjectData
    | RecordData
    | UnionData
    | EitherData
    | UnknownData
    | NullableData
    | OptionalData
  >,
  input: unknown,
  wrapped: boolean,
): Parsed => {
  switch (field['~kind']) {
    case 'number':
    case 'integer':
      return checkNumber(field, input);
    case 'boolean':
      if (typeof input !== 'boolean') return 'typeMismatch';
      return !input && field.required === true
        ? 'valueMissing'
        : { value: input };
    case 'enum':
      return choicesOf(field).includes(input)
        ? { value: input }
        : 'typeMismatch';
    case 'date':
    case 'time':
    case 'datetime': {
      if (typeof input !== 'string') return 'typeMismatch';
      if (!isTimeText(field, input)) return 'badInput';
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
      // JSON ではキーの欠けが、包む種類では包む側が値なしを表すので、そこの ''
      // は値として制約にかける
      if (input === '' && field.required === true) return 'valueMissing';
      if (input === '' && !wrapped) return { value: input };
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

const isRecord = (input: unknown): input is Readonly<Record<string, unknown>> =>
  typeof input === 'object' && input !== null && !Array.isArray(input);

/** The key of a union, as the value it is read by. */
export const tagOf = (
  { variants }: UnionData,
  values: readonly string[] = Object.keys(variants),
): EnumData => ({ '~kind': 'enum', values, required: true });

/** The items a list or a record keeps, each with its index or key. */
const readItems = (
  item: ListData['item'],
  entries: Iterable<[number | string, unknown]>,
  source: Source,
  path: ReadonlyArray<string | number>,
  issues: Issue[],
): Array<[number | string, unknown]> => {
  const kept: Array<[number | string, unknown]> = [];
  for (const [key, each] of entries) {
    const at = [...path, key];
    if (
      source !== 'json' &&
      item['~kind'] !== 'object' &&
      item['~kind'] !== 'union' &&
      item['~kind'] !== 'nullable' &&
      item['~kind'] !== 'unknown' &&
      isAbsent(item, each, source)
    ) {
      // フォームと URL の空の欄は項目にしない。JSON の null は欄ではなく
      // 値なので、項目の種類に合わない値として拒む
      if (source === 'stored') {
        issues.push({ path: at, flag: 'typeMismatch', field: item });
      }
      continue;
    }
    const before = issues.length;
    const value = readAt(item, each, source, at, issues);
    if (issues.length === before) kept.push([key, value]);
  }
  return kept;
};

/** Whether an absent value reads as a default: a required one refuses it. */
export const hasDefault = (
  field: FieldData,
): field is Extract<FieldData, { readonly default?: unknown }> =>
  'default' in field &&
  field.default !== undefined &&
  !('required' in field && field.required === true);

type Wrapper = { readonly fallback: unknown };

/** What a missing key or a `null` of JSON reads as, or its refusal. */
const readMissing = (
  field: FieldData,
  input: null | undefined,
  path: ReadonlyArray<string | number>,
  issues: Issue[],
  wrapper?: Wrapper,
): unknown => {
  const kind = field['~kind'];
  if (kind === 'optional') {
    return input === undefined
      ? undefined
      : readMissing(field.inner, null, path, issues, { fallback: undefined });
  }
  if (kind === 'nullable' && input === undefined) {
    issues.push({ path, flag: 'valueMissing', field: field.inner });
    return null;
  }
  if (input === null && (kind === 'nullable' || kind === 'unknown'))
    return null;
  if (input === undefined && hasDefault(field)) return field.default;
  issues.push({
    path,
    flag: input === null ? 'typeMismatch' : 'valueMissing',
    field: field as Issue['field'],
  });
  return wrapper === undefined ? fallbackOf(field) : wrapper.fallback;
};

function readAt(
  field: FieldData,
  input: unknown,
  source: Source,
  path: ReadonlyArray<string | number>,
  issues: Issue[],
  wrapper?: Wrapper,
): unknown {
  if (source === 'json' && (input === undefined || input === null)) {
    return readMissing(field, input, path, issues, wrapper);
  }
  if (field['~kind'] === 'optional') {
    const { inner } = field;
    const held = inner['~kind'] === 'nullable' ? inner.inner : inner;
    // null は省略の別の書き方ではなくなる。値として読むのは nullable だけ
    if (
      input !== null &&
      isAbsent(held, firstOf(held, input, source), source)
    ) {
      return undefined;
    }
    if (inner['~kind'] === 'nullable') {
      return readAt(inner, input, source, path, issues);
    }
    if (input === null) {
      issues.push({ path, flag: 'typeMismatch', field: inner });
      return undefined;
    }
    return readAt(inner, input, source, path, issues, { fallback: undefined });
  }
  if (field['~kind'] === 'nullable') {
    const { inner } = field;
    if (input === null) return null;
    const fallback = fallbackOf(field);
    if (isAbsent(inner, firstOf(inner, input, source), source)) {
      issues.push({ path, flag: 'valueMissing', field: inner });
      return fallback;
    }
    return readAt(inner, input, source, path, issues, { fallback });
  }
  if (field['~kind'] === 'unknown') return input;
  const fallback = (): unknown =>
    wrapper === undefined ? fallbackOf(field) : wrapper.fallback;
  if (field['~kind'] === 'either') {
    if (isAbsent(field, input, source)) {
      issues.push({ path, flag: 'valueMissing', field });
      return fallback();
    }
    const type = Array.isArray(input) ? 'array' : typeof input;
    const branch = field.branches.find((each) => jsonTypeOf(each) === type);
    const found: Issue[] = [];
    const value =
      branch === undefined
        ? fallback()
        : readAt(branch, input, source, path, found, { fallback: fallback() });
    // 値そのものがどの宣言にも合わないときは、選んだ 1 つでなく全部を挙げる
    if (
      branch === undefined ||
      found.some(
        (issue) => issue.flag === 'typeMismatch' && issue.path === path,
      )
    ) {
      issues.push({ path, flag: 'typeMismatch', field });
    } else {
      issues.push(...found);
    }
    return value;
  }
  if (field['~kind'] === 'object' || field['~kind'] === 'union') {
    const record = isRecord(input) ? input : {};
    if (input !== undefined && input !== null && record !== input) {
      issues.push({ path, flag: 'typeMismatch', field });
      // どの変種か分からない値に、判別キーが無いとは重ねて言わない
      if (
        source === 'json' ||
        wrapper !== undefined ||
        field['~kind'] === 'union'
      ) {
        return fallback();
      }
    }
    if (field['~kind'] === 'union') {
      const { key, variants } = field;
      const tag = readAt(
        tagOf(field),
        record[key],
        source,
        [...path, key],
        issues,
      ) as string | undefined;
      const variant = tag === undefined ? undefined : variants[tag];
      if (variant === undefined) return fallback();
      return {
        [key]: tag,
        ...(readAt(variant, record, source, path, issues) as object),
      };
    }
    return Object.fromEntries(
      Object.entries(field.fields).map(([key, child]) => [
        key,
        readAt(child, record[key], source, [...path, key], issues),
      ]),
    );
  }
  if (field['~kind'] === 'list' || field['~kind'] === 'record') {
    const absent = isAbsent(field, input, source);
    if (absent && 'default' in field && field.default !== undefined) {
      return field.default;
    }
    const isList = field['~kind'] === 'list';
    if (!absent && !(isList ? Array.isArray(input) : isRecord(input))) {
      issues.push({ path, flag: 'typeMismatch', field });
      return fallback();
    }
    const kept = readItems(
      field.item,
      Array.isArray(input) ? input.entries() : Object.entries(input ?? {}),
      source,
      path,
      issues,
    );
    if (field.min !== undefined && kept.length < field.min) {
      issues.push({ path, flag: 'tooFew', field });
      return fallback();
    }
    if (field.max !== undefined && kept.length > field.max) {
      issues.push({ path, flag: 'tooMany', field });
      return fallback();
    }
    // 代入だと __proto__ のキーが値にならず、プロトタイプを差し替える
    return isList ? kept.map(([, value]) => value) : Object.fromEntries(kept);
  }
  const one = firstOf(field, input, source);
  if (isAbsent(field, one, source)) {
    if (field.required === true) {
      issues.push({ path, flag: 'valueMissing', field });
    }
    return fallback();
  }
  let parsed: Parsed = { value: one };
  if (source === 'text') parsed = fromText(field, one);
  if (typeof parsed !== 'string')
    parsed = checkScalar(
      field,
      parsed.value,
      source === 'json' || wrapper !== undefined,
    );
  if (typeof parsed === 'string') {
    issues.push({ path, flag: parsed, field });
    return fallback();
  }
  return parsed.value;
}

/**
 * Reads a value as JSON holds it — a request body, a tool's input — by the
 * declaration's types: a number is a `number` and a boolean `true` or
 * `false`, never a string spelling one. An absent value is refused, but for
 * an optional and a declaration with a `default`; `null` is refused, but for
 * a nullable and an unknown. `''`, `false`, `[]` and `{}` are values, held
 * to the constraints like any other. Never throws.
 */
export const read = (field: FieldData, input: unknown): Reading => {
  const issues: Issue[] = [];
  const value = readAt(field, input, 'json', [], issues);
  return { value, issues };
};

/** `salvage` with what it replaced. */
export const readStored = (field: FieldData, input: unknown): Reading => {
  const issues: Issue[] = [];
  const value = readAt(field, input, 'stored', [], issues);
  return { value, issues };
};

/**
 * Reads a value the application stored earlier, perhaps by an older
 * declaration: what is absent reads as its default or its empty value, and
 * what is refused as if it were absent. Never throws, and refuses nothing.
 */
export const salvage = (field: FieldData, input: unknown): unknown =>
  readStored(field, input).value;

/**
 * Reads the strings a place holds — a URL's search, a form's entries, an
 * environment variable, a route param — as the declaration's kinds: a
 * number as a number input spells it, a boolean as `'true'` or `'false'`.
 * Each scalar is a string or the strings of a repeated param (the first is
 * read), each list the strings of its items, each object a record of these;
 * a form's `File` stands as itself. `undefined`, and but for text `''`
 * and an empty `File`, are absent. The checks after that are `read`'s.
 * Never throws.
 */
export const readText = (field: FieldData, input: unknown): Reading => {
  const issues: Issue[] = [];
  const value = readAt(field, input, 'text', [], issues);
  return { value, issues };
};

const spell = (field: FieldData, value: unknown): string | null => {
  switch (field['~kind']) {
    case 'number':
    case 'integer':
      return typeof value === 'number' ? String(value) : null;
    case 'boolean':
      return typeof value === 'boolean' ? String(value) : null;
    case 'enum':
      return typeof value === typeof field.values[0] ? String(value) : null;
    case 'file':
    case 'list':
    case 'object':
    case 'record':
    case 'union':
    case 'either':
    case 'unknown':
    case 'nullable':
    case 'optional':
      return null;
    default:
      return typeof value === 'string' ? value : null;
  }
};

/**
 * The strings a value is written as where a place holds strings (a URL, a
 * form's echo): one per item of a list, and none for `undefined` or the
 * kind's empty value — `''`, `false`, `[]`, `{}` — which an absent value reads as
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
