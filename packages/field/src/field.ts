import type {
  BooleanData,
  EitherData,
  EnumData,
  Field,
  FieldData,
  FieldMessages,
  FileData,
  ListData,
  NullableData,
  NumberData,
  ObjectData,
  OptionalData,
  PresentData,
  RecordData,
  TextData,
  TextKind,
  TimeData,
  TimeKind,
  UnionData,
  UnionOf,
  UnknownData,
  ValueOf,
  ValuesOf,
} from './kinds';
import { isTimeText, jsonTypeOf, patternOf, read } from './read';

// 型には required と messages を、渡されたときだけ印として残す。種類の data
// 型のまま（required?: boolean）だと、宣言を受け取るパッケージが「required で
// ない」「messages を持たない」を型で求められない。Omit を別名にしないのは、
// 利用者の d.ts に公開していない型の名前が書かれないようにするため
type RequiredMark<Required> = [Required] extends [true]
  ? { readonly required: true }
  : unknown;

type MessagesMark<Messages> = [Messages] extends [undefined]
  ? unknown
  : { readonly messages: FieldMessages };

// 包む種類は中の default を読まないので、書いた宣言を型で拒めるように印を残す。
// 印に Default を書くと、object や list に渡した宣言の Default が、受け取る側の
// 型から推論されて、書いていない default があることになる。
// unknown だと default が「undefined かもしれない必須の値」になり、
// exactOptionalPropertyTypes のアプリで Field に代入できない
type DefaultMark<Default> = undefined extends Default
  ? unknown
  : { readonly default: string | number | object };

type Present<Value, Default, Required> = [Default] extends [undefined]
  ? [Required] extends [true]
    ? Value
    : Value | undefined
  : Value;

type TextBuilder<Kind extends TextKind> = <
  const Default extends string | undefined = undefined,
  const Required extends boolean = false,
  const Messages extends FieldMessages | undefined = undefined,
>(options?: {
  readonly default?: Default;
  readonly minLength?: number;
  readonly maxLength?: number;
  readonly pattern?: string;
  readonly required?: Required;
  readonly messages?: Messages;
  readonly description?: string;
}) => Field<
  string,
  Omit<TextData, 'required' | 'messages'> & {
    readonly '~kind': Kind;
  } & DefaultMark<Default> &
    RequiredMark<Required> &
    MessagesMark<Messages>
>;

type NumberBuilder<Kind extends 'number' | 'integer'> = <
  const Default extends number | undefined = undefined,
  const Required extends boolean = false,
  const Messages extends FieldMessages | undefined = undefined,
>(options?: {
  readonly default?: Default;
  readonly min?: number;
  readonly max?: number;
  readonly step?: number;
  readonly required?: Required;
  readonly messages?: Messages;
  readonly description?: string;
}) => Field<
  Present<number, Default, Required>,
  Omit<NumberData, 'required' | 'messages'> & {
    readonly '~kind': Kind;
  } & DefaultMark<Default> &
    RequiredMark<Required> &
    MessagesMark<Messages>
>;

// 既定の true も印にする。チェックの外れた箱は何も送らず既定に読まれるので、
// form は既定 true の boolean を型で拒む
type BooleanBuilder = <
  const Default extends boolean | undefined = undefined,
  const Required extends boolean = false,
  const Messages extends FieldMessages | undefined = undefined,
>(options?: {
  readonly default?: Default;
  readonly required?: Required;
  readonly messages?: Messages;
  readonly description?: string;
}) => Field<
  boolean,
  Omit<BooleanData, 'required' | 'messages' | 'default'> &
    ([Default] extends [true]
      ? { readonly default: true }
      : [Default] extends [false]
        ? { readonly default: false }
        : unknown) &
    RequiredMark<Required> &
    MessagesMark<Messages>
>;

type EnumBuilder = <
  const Values extends
    | readonly [string, ...string[]]
    | readonly [number, ...number[]],
  const Default extends Values[number] | undefined = undefined,
  const Required extends boolean = false,
  const Messages extends FieldMessages | undefined = undefined,
>(
  values: Values,
  options?: {
    readonly default?: Default;
    readonly required?: Required;
    readonly messages?: Messages;
    readonly description?: string;
  },
) => Field<
  Present<Values[number], Default, Required>,
  Omit<EnumData, 'required' | 'messages'> &
    DefaultMark<Default> &
    RequiredMark<Required> &
    MessagesMark<Messages>
>;

type TimeBuilder<Kind extends TimeKind> = <
  const Default extends string | undefined = undefined,
  const Required extends boolean = false,
  const Messages extends FieldMessages | undefined = undefined,
>(options?: {
  readonly default?: Default;
  readonly min?: string;
  readonly max?: string;
  readonly required?: Required;
  readonly messages?: Messages;
  readonly description?: string;
}) => Field<
  Present<string, Default, Required>,
  Omit<TimeData, 'required' | 'messages'> & {
    readonly '~kind': Kind;
  } & DefaultMark<Default> &
    RequiredMark<Required> &
    MessagesMark<Messages>
>;

type Item<F> = Exclude<ValueOf<F>, undefined>;

type ListBuilder = <
  const F extends Field<unknown, Exclude<FieldData, OptionalData>>,
  const Default extends ReadonlyArray<Item<F>> | undefined = undefined,
  const Messages extends FieldMessages | undefined = undefined,
>(
  item: F,
  options?: {
    readonly default?: Default;
    readonly min?: number;
    readonly max?: number;
    readonly messages?: Messages;
    readonly description?: string;
  },
) => Field<
  Array<Item<F>>,
  Omit<ListData, 'item' | 'messages'> & {
    readonly item: F;
  } & DefaultMark<Default> &
    MessagesMark<Messages>
>;

type ObjectBuilder = <const Fields extends Readonly<Record<string, Field>>>(
  fields: Fields,
  options?: { readonly description?: string },
) => Field<
  ValuesOf<Fields>,
  Omit<ObjectData, 'fields'> & { readonly fields: Fields }
>;

type RecordBuilder = <
  const F extends Field<unknown, Exclude<FieldData, OptionalData>>,
>(
  item: F,
  options?: {
    readonly min?: number;
    readonly max?: number;
    readonly description?: string;
  },
) => Field<
  Record<string, Item<F>>,
  Omit<RecordData, 'item'> & { readonly item: F }
>;

// 判別キーの値は variants のキーが決める。中でも宣言すると、決める所が2つになる
type Untagged<Key extends string, Variants> = {
  readonly [Tag in keyof Variants]: Variants[Tag] extends {
    readonly fields: Readonly<Record<Key, unknown>>;
  }
    ? 'a variant does not declare the key of its union, which its name is the value of'
    : unknown;
};

type UnionBuilder = <
  const Key extends string,
  const Variants extends Readonly<Record<string, Field<unknown, ObjectData>>>,
>(
  key: Key,
  variants: Variants & Untagged<Key, Variants>,
  options?: { readonly description?: string },
) => Field<
  UnionOf<Key, Variants>,
  Omit<UnionData, 'key' | 'variants'> & {
    readonly key: Key;
    readonly variants: Variants;
  }
>;

type UnknownBuilder = <const Required extends boolean = false>(options?: {
  readonly required?: Required;
  readonly description?: string;
}) => Field<unknown, Omit<UnknownData, 'required'> & RequiredMark<Required>>;

// 包んだ中の default は読まれず、required は包む側が決める
type Wrappable<F> = F extends { readonly default: unknown }
  ? 'a wrapped declaration takes no default, which it never reads'
  : F extends { readonly required: true }
    ? 'a wrapped declaration takes no required — the wrapper says what an absent value is'
    : unknown;

type NullableBuilder = <
  const F extends Field<
    unknown,
    Exclude<FieldData, UnknownData | NullableData | OptionalData | PresentData>
  >,
>(
  inner: F & Wrappable<F>,
) => Field<Item<F> | null, Omit<NullableData, 'inner'> & { readonly inner: F }>;

type OptionalBuilder = <
  const F extends Field<
    unknown,
    Exclude<FieldData, UnknownData | OptionalData | PresentData>
  >,
>(
  inner: F & Wrappable<F>,
) => Field<
  Item<F> | undefined,
  Omit<OptionalData, 'inner'> & { readonly inner: F }
>;

type PresentBuilder = <const F extends Field<unknown, PresentData['inner']>>(
  inner: F & Wrappable<F>,
) => Field<Item<F>, Omit<PresentData, 'inner'> & { readonly inner: F }>;

type JsonTypeOf<F> = F extends { readonly '~kind': 'list' }
  ? 'array'
  : F extends { readonly '~kind': 'object' | 'record' | 'union' }
    ? 'object'
    : Item<F> extends string
      ? 'string'
      : Item<F> extends number
        ? 'number'
        : 'boolean';

// 値の JSON の型が、どの宣言で読むかを決める
type Apart<Branches, Seen = never> = Branches extends readonly [
  infer F,
  ...infer Rest,
]
  ? readonly [
      JsonTypeOf<F> extends Seen
        ? 'an either tells its declarations apart by their JSON type, and one before has this one'
        : Wrappable<F>,
      ...Apart<Rest, Seen | JsonTypeOf<F>>,
    ]
  : readonly [];

type Branch = Field<unknown, EitherData['branches'][number]>;

type EitherBuilder = <
  const Branches extends readonly [Branch, Branch, ...Branch[]],
>(
  branches: Branches & Apart<Branches>,
  options?: { readonly description?: string },
) => Field<
  Item<Branches[number]>,
  Omit<EitherData, 'branches'> & { readonly branches: Branches }
>;

type FileBuilder = <
  const Required extends boolean = false,
  const Messages extends FieldMessages | undefined = undefined,
>(options?: {
  readonly accept?: string;
  readonly required?: Required;
  readonly messages?: Messages;
  readonly description?: string;
}) => Field<
  [Required] extends [true] ? File : File | undefined,
  Omit<FileData, 'required' | 'messages'> &
    RequiredMark<Required> &
    MessagesMark<Messages>
>;

/** The type of `field`: a builder per kind of value. */
export type Builders = {
  readonly string: TextBuilder<'string'>;
  readonly email: TextBuilder<'email'>;
  readonly url: TextBuilder<'url'>;
  readonly tel: TextBuilder<'tel'>;
  readonly password: TextBuilder<'password'>;
  readonly number: NumberBuilder<'number'>;
  readonly integer: NumberBuilder<'integer'>;
  readonly boolean: BooleanBuilder;
  readonly enum: EnumBuilder;
  readonly date: TimeBuilder<'date'>;
  readonly time: TimeBuilder<'time'>;
  readonly datetime: TimeBuilder<'datetime'>;
  readonly file: FileBuilder;
  readonly list: ListBuilder;
  readonly object: ObjectBuilder;
  readonly record: RecordBuilder;
  readonly union: UnionBuilder;
  readonly either: EitherBuilder;
  readonly unknown: UnknownBuilder;
  readonly nullable: NullableBuilder;
  readonly optional: OptionalBuilder;
  readonly present: PresentBuilder;
};

const COMMON = ['default', 'required', 'messages', 'description'];
const OPTIONS: Readonly<Record<FieldData['~kind'], readonly string[]>> = {
  string: [...COMMON, 'minLength', 'maxLength', 'pattern'],
  email: [...COMMON, 'minLength', 'maxLength', 'pattern'],
  url: [...COMMON, 'minLength', 'maxLength', 'pattern'],
  tel: [...COMMON, 'minLength', 'maxLength', 'pattern'],
  password: [...COMMON, 'minLength', 'maxLength', 'pattern'],
  number: [...COMMON, 'min', 'max', 'step'],
  integer: [...COMMON, 'min', 'max', 'step'],
  boolean: COMMON,
  enum: COMMON,
  date: [...COMMON, 'min', 'max'],
  time: [...COMMON, 'min', 'max'],
  datetime: [...COMMON, 'min', 'max'],
  file: ['required', 'messages', 'description', 'accept'],
  list: ['default', 'min', 'max', 'messages', 'description'],
  object: ['description'],
  record: ['min', 'max', 'description'],
  union: ['description'],
  either: ['description'],
  unknown: ['required', 'description'],
  nullable: [],
  optional: [],
  present: [],
};

const isCount = (value: number): boolean =>
  Number.isInteger(value) && value >= 0;

const refuseCounts = (
  counts: Readonly<Record<string, number | undefined>>,
  refuse: (problem: string) => never,
): void => {
  for (const [key, value] of Object.entries(counts)) {
    if (value !== undefined && !isCount(value)) {
      refuse(`${key} ${String(value)} is not a non-negative integer`);
    }
  }
};

// 置けない種類を型が除いていても、型の外から来た宣言は持っていることがある
const kindOf = (field: FieldData): FieldData['~kind'] => field['~kind'];

// 包む側が、無い値をどう読むかを決める
const SAYS = {
  nullable: 'nullable itself refuses an absent value',
  optional: 'optional reads an absent value as undefined',
  present: 'present itself refuses an absent value',
  either: 'either itself refuses an absent value',
} as const;

const refuseMarks = (
  kind: keyof typeof SAYS,
  inner: FieldData,
  refuse: (problem: string) => never,
): void => {
  if ('default' in inner && inner.default !== undefined) {
    refuse('takes no declaration with a default, which it would never read');
  }
  if ('required' in inner && inner.required === true) {
    refuse(`takes no required declaration — ${SAYS[kind]}`);
  }
};

const refuseUnread = (
  { '~kind': kind, inner }: NullableData | OptionalData,
  refuse: (problem: string) => never,
): void => {
  const wrapped = kindOf(inner);
  if (wrapped === kind) refuse(`takes no ${kind} declaration`);
  if (wrapped === 'optional') {
    refuse(
      'takes no optional declaration — write field.optional(field.nullable(…))',
    );
  }
  if (wrapped === 'present') {
    refuse(`takes no present declaration — ${SAYS[kind]}`);
  }
  if (wrapped === 'unknown') {
    refuse(
      kind === 'nullable'
        ? 'takes no unknown declaration, which takes null already'
        : 'takes no unknown declaration, which reads an absent value as undefined already',
    );
  }
  refuseMarks(kind, inner, refuse);
};

// 無いときに空の値と読む種類だけを包む。ほかは包まなくても無い値を断れる
const refuseUnfilled = (
  { inner }: PresentData,
  refuse: (problem: string) => never,
): void => {
  const wrapped = kindOf(inner);
  switch (wrapped) {
    case 'number':
    case 'integer':
    case 'enum':
    case 'date':
    case 'time':
    case 'datetime':
    case 'file':
    case 'unknown':
      refuse(
        `takes no ${wrapped} declaration, which refuses an absent value with required: true`,
      );
      break;
    case 'union':
    case 'either':
    case 'nullable':
      refuse(
        `takes no ${wrapped} declaration, which refuses an absent value already`,
      );
      break;
    case 'optional':
      refuse(
        'takes no optional declaration, which reads an absent value as undefined',
      );
      break;
    case 'present':
      refuse('takes no present declaration');
      break;
    default:
      refuseMarks('present', inner, refuse);
  }
};

const refuseChoices = (
  values: ReadonlyArray<string | number>,
  refuse: (problem: string) => never,
): void => {
  if (values.length === 0) refuse('needs at least one value');
  if (new Set(values.map((value) => typeof value)).size > 1) {
    refuse(`mixes strings and numbers: ${JSON.stringify(values)}`);
  }
  if (new Set(values).size !== values.length) {
    refuse(`lists a value twice: ${JSON.stringify(values)}`);
  }
  for (const value of values) {
    if (typeof value !== 'number') continue;
    if (!Number.isFinite(value)) {
      refuse(`value ${String(value)} is not a finite number`);
    }
    if (Number.isInteger(value) && !Number.isSafeInteger(value)) {
      refuse(`value ${String(value)} is not a safe integer`);
    }
  }
};

const refuseVariants = (
  { key, variants }: UnionData,
  refuse: (problem: string) => never,
): void => {
  const named = Object.entries(variants);
  if (named.length === 0) refuse('needs at least one variant');
  for (const [name, variant] of named) {
    const variantKind = kindOf(variant);
    if (variantKind !== 'object') {
      refuse(
        `variant ${JSON.stringify(name)} is field.${variantKind}(), and each is a field.object()`,
      );
    }
    if (Object.hasOwn(variant.fields, key)) {
      refuse(
        `variant ${JSON.stringify(name)} declares ${JSON.stringify(key)}, whose value is the variant's name`,
      );
    }
  }
};

const refuseBranches = (
  { branches }: EitherData,
  refuse: (problem: string) => never,
): void => {
  if (branches.length < 2) refuse('needs at least two declarations');
  const seen = new Map<string, string>();
  for (const branch of branches) {
    const kind = kindOf(branch);
    switch (kind) {
      case 'nullable':
      case 'optional':
        refuse(
          `takes no ${kind} declaration — write field.${kind}(field.either(…))`,
        );
        break;
      case 'present':
        refuse(`takes no present declaration — ${SAYS.either}`);
        break;
      case 'either':
        refuse(
          'takes no either declaration — list its declarations in this one',
        );
        break;
      case 'unknown':
        refuse(
          'takes no unknown declaration, which takes a value of every type',
        );
        break;
      case 'file':
        refuse('takes no file declaration, which JSON does not hold');
        break;
      default:
        refuseMarks('either', branch, refuse);
    }
    const type = jsonTypeOf(branch);
    const before = seen.get(type);
    if (before !== undefined) {
      refuse(
        `cannot tell field.${before}() from field.${kind}(), since JSON holds each as ${type === 'array' || type === 'object' ? 'an' : 'a'} ${type}`,
      );
    }
    seen.set(type, kind);
  }
};

const refuseBounds = (
  declared: FieldData,
  refuse: (problem: string) => never,
): void => {
  switch (declared['~kind']) {
    case 'number':
    case 'integer': {
      for (const key of ['min', 'max', 'step'] as const) {
        const value = declared[key];
        if (value === undefined) continue;
        if (!Number.isFinite(value)) {
          refuse(`${key} ${String(value)} is not a finite number`);
        }
        if (declared['~kind'] === 'integer' && !Number.isInteger(value)) {
          refuse(`${key} ${String(value)} is not an integer`);
        }
        if (declared['~kind'] === 'integer' && !Number.isSafeInteger(value)) {
          refuse(`${key} ${String(value)} is not a safe integer`);
        }
      }
      if (declared.step !== undefined && declared.step <= 0) {
        refuse(`step ${String(declared.step)} is not above 0`);
      }
      break;
    }
    case 'date':
    case 'time':
    case 'datetime':
      for (const key of ['min', 'max'] as const) {
        const value = declared[key];
        if (value !== undefined && !isTimeText(declared, value)) {
          refuse(
            `${key} ${JSON.stringify(value)} is not a ${declared['~kind']} the input submits`,
          );
        }
      }
      break;
    case 'string':
    case 'email':
    case 'url':
    case 'tel':
    case 'password': {
      const { minLength, maxLength } = declared;
      refuseCounts({ minLength, maxLength }, refuse);
      if (
        minLength !== undefined &&
        maxLength !== undefined &&
        minLength > maxLength
      ) {
        refuse(
          `minLength ${String(minLength)} is above maxLength ${String(maxLength)}`,
        );
      }
      break;
    }
    case 'list':
    case 'record': {
      if (kindOf(declared.item) === 'optional') {
        refuse(
          `takes no optional item — a ${declared['~kind']} has no absent one`,
        );
      }
      refuseCounts({ min: declared.min, max: declared.max }, refuse);
      break;
    }
    case 'enum':
      refuseChoices(declared.values, refuse);
      break;
    case 'union':
      refuseVariants(declared, refuse);
      break;
    case 'either':
      refuseBranches(declared, refuse);
      break;
    case 'boolean':
    case 'file':
    case 'object':
    case 'unknown':
      break;
    case 'nullable':
    case 'optional':
      refuseUnread(declared, refuse);
      break;
    case 'present':
      refuseUnfilled(declared, refuse);
      break;
    default: {
      const unexpected: never = declared;
      throw new TypeError(`field: unknown kind ${JSON.stringify(unexpected)}`);
    }
  }
};

const define = <Data extends FieldData>(
  options: Readonly<Record<string, unknown>> | undefined,
  data: Data,
): Data => {
  const api = `field.${data['~kind']}`;
  const refuse = (problem: string): never => {
    throw new TypeError(`${api}: ${problem}`);
  };
  const unknown = Object.keys(options ?? {}).filter(
    (key) => !OPTIONS[data['~kind']].includes(key),
  );
  if (unknown.length > 0) {
    refuse(`takes no ${unknown.map((key) => JSON.stringify(key)).join(', ')}`);
  }
  refuseBounds(data, refuse);
  const { min, max } = options ?? {};
  if (
    min !== undefined &&
    max !== undefined &&
    (min as number) > (max as number)
  ) {
    refuse(`min ${JSON.stringify(min)} is above max ${JSON.stringify(max)}`);
  }
  if ('pattern' in data && data.pattern !== undefined) {
    try {
      patternOf(data);
    } catch {
      refuse(
        `pattern ${JSON.stringify(data.pattern)} is not a regular expression the v flag accepts`,
      );
    }
  }
  if ('default' in data && data.default !== undefined) {
    const { issues } = read({ ...data, default: undefined }, data.default);
    if (issues[0] !== undefined) {
      refuse(
        `default ${JSON.stringify(data.default)} is refused by its own constraints (${issues[0].flag})`,
      );
    }
  }
  return Object.freeze(data);
};

const text =
  (kind: TextKind) =>
  (options?: Readonly<Record<string, unknown>>): TextData =>
    define(options, { ...options, '~kind': kind });

const number =
  (kind: 'number' | 'integer') =>
  (options?: Readonly<Record<string, unknown>>): NumberData =>
    define(options, { ...options, '~kind': kind });

const time =
  (kind: TimeKind) =>
  (options?: Readonly<Record<string, unknown>>): TimeData =>
    define(options, { ...options, '~kind': kind });

/**
 * Declares a value: its kind, its constraints, its default, and for a form
 * its words — `field.integer({ min: 1, default: 1 })`. The declaration is
 * plain, frozen data that any package reads, so one declared for a page
 * state's URL is also a GET form's fields. A package refuses, as it is
 * handed one, what its place cannot hold (a page state a `password`, a form
 * a `boolean` that defaults to `true`), by type where it can.
 */
export const field: Builders = {
  string: text('string'),
  email: text('email'),
  url: text('url'),
  tel: text('tel'),
  password: text('password'),
  number: number('number'),
  integer: number('integer'),
  boolean: (options?: Readonly<Record<string, unknown>>): BooleanData =>
    define(options, { ...options, '~kind': 'boolean' }),
  enum: (
    values: EnumData['values'],
    options?: Readonly<Record<string, unknown>>,
  ): EnumData =>
    define(options, {
      ...options,
      '~kind': 'enum',
      values: [...values] as EnumData['values'],
    }),
  date: time('date'),
  time: time('time'),
  datetime: time('datetime'),
  file: (options?: Readonly<Record<string, unknown>>): FileData =>
    define(options, { ...options, '~kind': 'file' }),
  list: (
    item: ListData['item'],
    options?: Readonly<Record<string, unknown>>,
  ): ListData => define(options, { ...options, '~kind': 'list', item }),
  object: (
    fields: Readonly<Record<string, FieldData>>,
    options?: Readonly<Record<string, unknown>>,
  ): ObjectData =>
    define(options, { ...options, '~kind': 'object', fields: { ...fields } }),
  record: (
    item: RecordData['item'],
    options?: Readonly<Record<string, unknown>>,
  ): RecordData => define(options, { ...options, '~kind': 'record', item }),
  union: (
    key: string,
    variants: UnionData['variants'],
    options?: Readonly<Record<string, unknown>>,
  ): UnionData =>
    define(options, {
      ...options,
      '~kind': 'union',
      key,
      variants: { ...variants },
    }),
  either: (
    branches: EitherData['branches'],
    options?: Readonly<Record<string, unknown>>,
  ): EitherData =>
    define(options, {
      ...options,
      '~kind': 'either',
      branches: [...branches],
    }),
  unknown: (options?: Readonly<Record<string, unknown>>): UnknownData =>
    define(options, { ...options, '~kind': 'unknown' }),
  nullable: (
    inner: NullableData['inner'],
    options?: Readonly<Record<string, unknown>>,
  ): NullableData => define(options, { '~kind': 'nullable', inner }),
  optional: (
    inner: OptionalData['inner'],
    options?: Readonly<Record<string, unknown>>,
  ): OptionalData => define(options, { '~kind': 'optional', inner }),
  present: (
    inner: PresentData['inner'],
    options?: Readonly<Record<string, unknown>>,
  ): PresentData => define(options, { '~kind': 'present', inner }),
} as Builders;
