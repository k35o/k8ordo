import { explain } from './explain';
import type {
  Field,
  FieldData,
  NumberData,
  ObjectData,
  TextData,
  TimeData,
  ValueOf,
} from './kinds';
import {
  boundsOf,
  EMAIL,
  hasDefault,
  isOnStep,
  read,
  tagOf,
  TIME,
} from './read';

type JsonSchema = Record<string, unknown>;

/**
 * A schema as Standard Schema V1 and Standard JSON Schema V1 define one, for
 * a library that takes either. `validate` answers without a promise.
 */
export type StandardSchema<Input = unknown, Output = Input> = {
  readonly '~standard': {
    readonly version: 1;
    readonly vendor: string;
    readonly validate: (value: unknown) =>
      | { readonly value: Output; readonly issues?: undefined }
      | {
          readonly issues: ReadonlyArray<{
            readonly message: string;
            readonly path: ReadonlyArray<string | number>;
          }>;
        };
    readonly jsonSchema: {
      readonly input: (options: { readonly target: string }) => JsonSchema;
      readonly output: (options: { readonly target: string }) => JsonSchema;
    };
    readonly types?:
      | { readonly input: Input; readonly output: Output }
      | undefined;
  };
};

/**
 * What a caller writes for a declaration: its value, with every key that may
 * be left out optional.
 */
export type InputOf<F> = F extends {
  readonly '~kind': 'object';
  readonly fields: infer Fields;
}
  ? InputsOf<Fields>
  : F extends { readonly '~kind': 'list'; readonly item: infer Item }
    ? Array<InputOf<Item>>
    : F extends { readonly '~kind': 'record'; readonly item: infer Item }
      ? { [key: string]: InputOf<Item> }
      : F extends {
            readonly '~kind': 'union';
            readonly key: infer Key extends string;
            readonly variants: infer Variants;
          }
        ? {
            [Tag in keyof Variants & (string | number)]: Record<Key, `${Tag}`> &
              InputOf<Variants[Tag]>;
          }[keyof Variants & (string | number)]
        : F extends {
              readonly '~kind': 'nullable';
              readonly inner: infer Inner;
            }
          ? InputOf<Inner> | null
          : F extends {
                readonly '~kind': 'optional';
                readonly inner: infer Inner;
              }
            ? InputOf<Inner> | undefined
            : F extends {
                  readonly '~kind': 'either';
                  readonly branches: infer Branches extends readonly unknown[];
                }
              ? InputOf<Branches[number]>
              : Exclude<ValueOf<F>, undefined>;

// 省けるのは optional と default だけ
type IsRequired<F> = F extends { readonly '~kind': 'optional' }
  ? false
  : F extends { readonly required: true }
    ? true
    : F extends { readonly default: unknown }
      ? false
      : true;

/**
 * What a declaration reads as from JSON: `ValueOf` without the `undefined`
 * of a value that is refused when absent.
 */
export type OutputOf<F> = F extends {
  readonly '~kind': 'object';
  readonly fields: infer Fields;
}
  ? { -readonly [Key in keyof Fields]: OutputOf<Fields[Key]> }
  : F extends { readonly '~kind': 'list'; readonly item: infer Item }
    ? Array<OutputOf<Item>>
    : F extends { readonly '~kind': 'record'; readonly item: infer Item }
      ? { [key: string]: OutputOf<Item> }
      : F extends {
            readonly '~kind': 'union';
            readonly key: infer Key extends string;
            readonly variants: infer Variants;
          }
        ? {
            [Tag in keyof Variants & (string | number)]: {
              [
                Name in Key | keyof OutputOf<Variants[Tag]>
              ]: Name extends keyof OutputOf<Variants[Tag]>
                ? OutputOf<Variants[Tag]>[Name]
                : `${Tag}`;
            };
          }[keyof Variants & (string | number)]
        : F extends {
              readonly '~kind': 'nullable';
              readonly inner: infer Inner;
            }
          ? OutputOf<Inner> | null
          : F extends {
                readonly '~kind': 'optional';
                readonly inner: infer Inner;
              }
            ? OutputOf<Inner> | undefined
            : F extends {
                  readonly '~kind': 'either';
                  readonly branches: infer Branches extends readonly unknown[];
                }
              ? OutputOf<Branches[number]>
              : Exclude<ValueOf<F>, undefined>;

/** `InputOf` over a record of declarations. */
export type InputsOf<Fields> = {
  -readonly [
    Key in keyof Fields as IsRequired<Fields[Key]> extends true ? Key : never
  ]: InputOf<Fields[Key]>;
} & {
  -readonly [
    Key in keyof Fields as IsRequired<Fields[Key]> extends true ? never : Key
  ]?: InputOf<Fields[Key]> | undefined;
};

/**
 * `input` is what a caller may send, so it accepts nothing `validate`
 * refuses; `output` is what `validate` returns, so it refuses nothing
 * `validate` returned. Where JSON Schema cannot say a constraint exactly, the
 * two sides give way in opposite directions.
 */
type Side = 'input' | 'output';

const DIALECTS: Readonly<Record<string, string>> = {
  'draft-2020-12': 'https://json-schema.org/draft/2020-12/schema',
  'draft-07': 'http://json-schema.org/draft-07/schema#',
};

// format の date は注釈としてしか扱われないことがあり、datetime と time には
// 意味の合う format が無い（date-time と time はオフセットを求める）。暦ごと
// パターンで書く
const LEAP = '(?:0[48]|[2468][048]|[13579][26])';
const DATE = [
  String.raw`(?:(?:\d{3}[1-9]|\d{2}[1-9]\d|\d[1-9]\d{2}|[1-9]\d{3})-`,
  String.raw`(?:(?:0[13578]|1[02])-(?:0[1-9]|[12]\d|3[01])`,
  String.raw`|(?:0[469]|11)-(?:0[1-9]|[12]\d|30)`,
  String.raw`|02-(?:0[1-9]|1\d|2[0-8]))`,
  String.raw`|(?:\d{2}${LEAP}|${LEAP}00)-02-29)`,
].join('');
const TIME_PATTERNS = {
  date: `^${DATE}$`,
  time: TIME.source,
  datetime: `^${DATE}T${TIME.source.slice(1)}`,
} as const satisfies Record<TimeData['~kind'], string>;

// JSON Schema の検証器は pattern を u フラグで読む。v だけの書き方は構文エラーに
// なるか、クラスの中の && と -- のように別の意味で通ってしまう
const ESCAPE = /\\./gsu;
// 入れ子のクラスは u では閉じ括弧が余って構文エラーになるので、[ をまたいで探さない
const V_OPERATOR = /\[[^[\]]*(?:&&|--)/u;
const meansTheSameWithU = (pattern: string): boolean => {
  if (V_OPERATOR.test(pattern.replaceAll(ESCAPE, '_'))) return false;
  try {
    return new RegExp(pattern, 'u').unicode;
  } catch {
    return false;
  }
};

const described = (notes: readonly unknown[]): JsonSchema => {
  const description = notes.filter(Boolean).join(' ');
  return description === '' ? {} : { description };
};

const textSchema = (field: TextData, side: Side): JsonSchema => {
  const { '~kind': kind, maxLength, pattern } = field;
  const required = field.required === true;
  const least = Math.max(field.minLength ?? 0, required ? 1 : 0);
  // read は UTF-16 の単位で、JSON Schema は code point で数える。絵文字は 2 単位で
  // 1 code point なので、読めた値の code point は minLength の半分まで減りうる
  const minLength = side === 'output' ? Math.ceil(least / 2) : least;
  const patterns: string[] = [];
  const notes: string[] = [];
  if (kind === 'url') notes.push('An absolute URL.');
  if (kind === 'email') patterns.push(EMAIL.source);
  if (pattern !== undefined) {
    const whole = `^(?:${pattern})$`;
    if (meansTheSameWithU(pattern)) patterns.push(whole);
    else notes.push(`Matches the regular expression /${whole}/v.`);
  }
  return {
    type: 'string',
    ...(minLength > 0 && { minLength }),
    ...(maxLength !== undefined && { maxLength }),
    // どちらの format も read が受け付ける値の一部を拒むので、送る側にだけ書く
    ...(side === 'input' && kind === 'email' && { format: 'email' }),
    ...(side === 'input' && kind === 'url' && { format: 'uri' }),
    ...(patterns.length === 1 && { pattern: patterns[0] }),
    ...(patterns.length > 1 && {
      allOf: patterns.map((each) => ({ pattern: each })),
    }),
    ...described(notes),
  };
};

const numberSchema = (field: NumberData, side: Side): JsonSchema => {
  const { '~kind': kind, min, step } = field;
  const { min: minimum, max: maximum } = boundsOf(field);
  // step は min から、multipleOf は 0 から数えるので、min が step の倍数の
  // ときだけ同じ。小数の step は read が誤差を許すので、返す側には書けない
  return {
    type: kind,
    ...(minimum !== undefined && { minimum }),
    ...(maximum !== undefined && { maximum }),
    ...(step !== undefined &&
      (isOnStep(min ?? 0, step) && (side === 'input' || kind === 'integer')
        ? { multipleOf: step }
        : described([
            `In steps of ${String(step)} from ${String(min ?? 0)}.`,
          ]))),
  };
};

const timeSchema = (field: TimeData): JsonSchema => {
  const { '~kind': kind, min, max } = field;
  return {
    type: 'string',
    ...(kind === 'date' && { format: 'date' }),
    pattern: TIME_PATTERNS[kind],
    ...described([
      ...(min === undefined ? [] : [`Not before ${min}.`]),
      ...(max === undefined ? [] : [`Not after ${max}.`]),
    ]),
  };
};

const objectSchema = (
  field: ObjectData,
  side: Side,
  path: readonly string[],
): JsonSchema => {
  const fields = Object.entries(field.fields);
  const required = fields.flatMap(([key, child]) => {
    const absent = read(child, undefined);
    const present =
      absent.issues.length > 0 ||
      (side === 'output' && absent.value !== undefined);
    return present ? [key] : [];
  });
  return {
    type: 'object',
    properties: Object.fromEntries(
      fields.map(([key, child]) => [
        key,
        schemaOf(child, side, [...path, key]),
      ]),
    ),
    ...(required.length > 0 && { required }),
  };
};

const placeOf = (path: readonly string[]): string =>
  path.length > 0 ? ` (at ${JSON.stringify(path.join('.'))})` : '';

const constraintsOf = (
  field: FieldData,
  side: Side,
  path: readonly string[],
): JsonSchema => {
  switch (field['~kind']) {
    case 'string':
    case 'email':
    case 'url':
    case 'tel':
    case 'password':
      return textSchema(field, side);
    case 'number':
    case 'integer':
      return numberSchema(field, side);
    case 'boolean':
      return {
        type: 'boolean',
        ...(field.required === true && { const: true }),
      };
    case 'enum':
      return { type: typeof field.values[0], enum: [...field.values] };
    case 'date':
    case 'time':
    case 'datetime':
      return timeSchema(field);
    case 'list':
      return {
        type: 'array',
        items: schemaOf(field.item, side, [...path, '[]']),
        ...(field.min !== undefined && { minItems: field.min }),
        ...(field.max !== undefined && { maxItems: field.max }),
      };
    case 'object':
      return objectSchema(field, side, path);
    case 'record':
      return {
        type: 'object',
        additionalProperties: schemaOf(field.item, side, [...path, '{}']),
        ...(field.min !== undefined && { minProperties: field.min }),
        ...(field.max !== undefined && { maxProperties: field.max }),
      };
    // type: 'object' を外側に書くと、AI SDK がそこに additionalProperties: false を
    // 足し、どの値も通らなくなる
    case 'union':
      return {
        anyOf: Object.entries(field.variants).map(([name, variant]) =>
          schemaOf(
            {
              ...variant,
              fields: { [field.key]: tagOf(field, [name]), ...variant.fields },
            },
            side,
            path,
          ),
        ),
      };
    case 'either':
      return {
        anyOf: field.branches.map((each) => schemaOf(each, side, path)),
      };
    case 'unknown':
      return {};
    case 'nullable':
      return {
        anyOf: [constraintsOf(field.inner, side, path), { type: 'null' }],
      };
    case 'optional':
      return constraintsOf(field.inner, side, path);
    case 'file':
      throw new TypeError(
        `toStandardSchema: a file has no JSON Schema${placeOf(path)}`,
      );
    default: {
      const unexpected: never = field;
      throw new TypeError(
        `toStandardSchema: unknown kind ${JSON.stringify(unexpected)}`,
      );
    }
  }
};

const descriptionOf = (field: FieldData): string | undefined =>
  field['~kind'] === 'nullable' || field['~kind'] === 'optional'
    ? descriptionOf(field.inner)
    : field.description;

function schemaOf(
  field: FieldData,
  side: Side,
  path: readonly string[],
): JsonSchema {
  const constraints = constraintsOf(field, side, path);
  const schema = {
    ...constraints,
    ...described([descriptionOf(field), constraints.description]),
  };
  // 受け取った側が書き換えても、宣言の default に届かないように写す
  return side === 'input' && hasDefault(field)
    ? { ...schema, default: structuredClone(field.default) }
    : schema;
}

const childrenOf = (field: FieldData): ReadonlyArray<[string, FieldData]> => {
  switch (field['~kind']) {
    case 'object':
      return Object.entries(field.fields);
    case 'union':
      return Object.values(field.variants).flatMap((variant) =>
        Object.entries(variant.fields),
      );
    case 'list':
      return [['[]', field.item]];
    case 'record':
      return [['{}', field.item]];
    default:
      return [];
  }
};

// field.* は default をフォームや URL と同じ寛容な読み方で確かめるので、JSON では
// 断る default（minLength のある '' など）も宣言できている
const refuseDefaults = (
  api: string,
  field: FieldData,
  path: readonly string[],
): void => {
  if (field['~kind'] === 'optional' || field['~kind'] === 'nullable') {
    refuseDefaults(api, field.inner, path);
    return;
  }
  if (field['~kind'] === 'either') {
    for (const each of field.branches) refuseDefaults(api, each, path);
    return;
  }
  if (hasDefault(field)) {
    const [issue] = read(field, field.default).issues;
    if (issue !== undefined) {
      throw new TypeError(
        `${api}: default ${JSON.stringify(field.default)} is refused as a JSON value (${issue.flag})${placeOf(path)}`,
      );
    }
  }
  for (const [key, child] of childrenOf(field)) {
    refuseDefaults(api, child, [...path, key]);
  }
};

/** What `parse` returns: the value, or why it was refused. */
export type Parsed<Value> =
  | { readonly success: true; readonly value: Value }
  | {
      readonly success: false;
      readonly issues: ReadonlyArray<{
        readonly message: string;
        readonly path: ReadonlyArray<string | number>;
      }>;
    };

const parsedBy = <F extends Field>(
  field: F,
  input: unknown,
): Parsed<OutputOf<F>> => {
  const { value, issues } = read(field, input);
  return issues.length > 0
    ? {
        success: false,
        issues: issues.map((issue) => ({
          message: explain(issue),
          path: issue.path,
        })),
      }
    : { success: true, value: value as OutputOf<F> };
};

/**
 * Reads a value as JSON holds it — a request body, a response of another
 * service — and returns it typed when nothing was refused, else the refusals.
 * It accepts what `toStandardSchema`'s `validate` does. It never throws for
 * the value, only for a `default` the declaration refuses in JSON.
 *
 * @example
 * const parsed = parse(order, await request.json());
 * if (!parsed.success) return Response.json(parsed.issues, { status: 400 });
 * ship(parsed.value);
 */
export const parse = <const F extends Field>(
  field: F,
  input: unknown,
): Parsed<OutputOf<F>> => {
  refuseDefaults('parse', field, []);
  return parsedBy(field, input);
};

/**
 * Wraps a declaration as a Standard Schema that also gives its JSON Schema,
 * for a library that takes one: a tool of the MCP TypeScript SDK or the AI
 * SDK, a validator of Hono. A value is read as `read` reads it. The
 * declaration itself stays plain data.
 */
export const toStandardSchema = <const F extends Field>(
  field: F,
): StandardSchema<InputOf<F>, OutputOf<F>> => {
  refuseDefaults('toStandardSchema', field, []);
  const converter =
    (side: Side) =>
    ({ target }: { readonly target: string }): JsonSchema => {
      if (!Object.hasOwn(DIALECTS, target)) {
        throw new TypeError(
          `toStandardSchema: target ${JSON.stringify(target)} is not one of ${Object.keys(
            DIALECTS,
          )
            .map((each) => JSON.stringify(each))
            .join(', ')}`,
        );
      }
      return { $schema: DIALECTS[target], ...schemaOf(field, side, []) };
    };
  return {
    '~standard': {
      version: 1,
      vendor: '@k8ordo/field',
      validate: (input) => {
        const parsed = parsedBy(field, input);
        return parsed.success
          ? { value: parsed.value }
          : { issues: parsed.issues };
      },
      jsonSchema: { input: converter('input'), output: converter('output') },
    },
  };
};
