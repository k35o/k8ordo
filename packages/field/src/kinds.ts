/**
 * What a value is refused for, named after the `ValidityState` flag the
 * browser sets for the same mistake, so a form shows one message for it on
 * either side. `tooFew` and `tooMany` count the items of a list or a record,
 * which no control of HTML's does.
 */
export type Flag =
  | 'valueMissing'
  | 'typeMismatch'
  | 'patternMismatch'
  | 'tooLong'
  | 'tooShort'
  | 'rangeUnderflow'
  | 'rangeOverflow'
  | 'stepMismatch'
  | 'badInput'
  | 'tooFew'
  | 'tooMany';

/**
 * A field's own words for a refusal, by flag, ahead of the built-in ones: the
 * text, or a function that returns it where it is shown (a
 * `() => text({ … })` of `@k8ordo/i18n`, which reads the current locale).
 */
export type FieldMessages = Partial<
  Readonly<Record<Flag, string | (() => string)>>
>;

export type TextKind = 'string' | 'email' | 'url' | 'tel' | 'password';
export type TimeKind = 'date' | 'time' | 'datetime';

// 読むのは JSON Schema を受け取る側だけで、read もフォームも使わない
type Described = {
  readonly description?: string;
};

type Common = Described & {
  readonly required?: boolean;
  readonly messages?: FieldMessages;
};

export type TextData = Common & {
  readonly '~kind': TextKind;
  readonly default?: string;
  readonly minLength?: number;
  readonly maxLength?: number;
  readonly pattern?: string;
};

export type NumberData = Common & {
  readonly '~kind': 'number' | 'integer';
  readonly default?: number;
  readonly min?: number;
  readonly max?: number;
  readonly step?: number;
};

export type BooleanData = Common & {
  readonly '~kind': 'boolean';
  readonly default?: boolean;
};

export type EnumData = Common & {
  readonly '~kind': 'enum';
  readonly values: readonly string[] | readonly number[];
  readonly default?: string | number;
};

export type TimeData = Common & {
  readonly '~kind': TimeKind;
  readonly default?: string;
  readonly min?: string;
  readonly max?: string;
};

export type FileData = Common & {
  readonly '~kind': 'file';
  readonly accept?: string;
};

export type ListData = Described & {
  readonly '~kind': 'list';
  readonly item: Exclude<FieldData, OptionalData>;
  readonly default?: readonly unknown[];
  readonly min?: number;
  readonly max?: number;
  readonly messages?: FieldMessages;
};

export type ObjectData = Described & {
  readonly '~kind': 'object';
  readonly fields: Readonly<Record<string, FieldData>>;
};

export type RecordData = Described & {
  readonly '~kind': 'record';
  readonly item: Exclude<FieldData, OptionalData>;
  readonly min?: number;
  readonly max?: number;
};

export type UnionData = Described & {
  readonly '~kind': 'union';
  /** The key whose string says which variant a value is. */
  readonly key: string;
  readonly variants: Readonly<Record<string, ObjectData>>;
};

export type EitherData = Described & {
  readonly '~kind': 'either';
  /** The declarations a value is read by, each of its own JSON type. */
  readonly branches: ReadonlyArray<
    | TextData
    | NumberData
    | BooleanData
    | EnumData
    | TimeData
    | ListData
    | ObjectData
    | RecordData
    | UnionData
  >;
};

export type UnknownData = Described & {
  readonly '~kind': 'unknown';
  readonly required?: boolean;
};

export type NullableData = {
  readonly '~kind': 'nullable';
  readonly inner: TypedData;
};

export type OptionalData = {
  readonly '~kind': 'optional';
  readonly inner: TypedData | NullableData;
};

export type PresentData = {
  readonly '~kind': 'present';
  readonly inner: TextData | BooleanData | ListData | ObjectData | RecordData;
};

// 包める種類。FieldData から Exclude で作ると、包む種類の定義が自分を参照する
type TypedData =
  | TextData
  | NumberData
  | BooleanData
  | EnumData
  | TimeData
  | FileData
  | ListData
  | ObjectData
  | RecordData
  | UnionData
  | EitherData;

/** A value one place carries, as the data a declaration is. */
export type FieldData =
  | TypedData
  | UnknownData
  | NullableData
  | OptionalData
  | PresentData;

/**
 * A value a URL or an environment variable can spell: one string. A
 * `password` is not one: it is a kind of form control, and a value shown in
 * a URL or kept in a variable is not hidden as one.
 */
export type ScalarData =
  | Exclude<
      FieldData,
      | TextData
      | FileData
      | ListData
      | ObjectData
      | RecordData
      | UnionData
      | EitherData
      | UnknownData
      | NullableData
      | OptionalData
      | PresentData
    >
  | (TextData & { readonly '~kind': Exclude<TextKind, 'password'> });

/**
 * A declaration with the type of the value it reads as. `~types` is never
 * set: it only carries the value type, as Standard Schema's `types` does.
 */
export type Field<
  Value = unknown,
  Data extends FieldData = FieldData,
> = Data & {
  // d.ts を書き出すと、省けるキーに | undefined が付くことがある。ここに無いと、
  // exactOptionalPropertyTypes のアプリが、よそのパッケージの宣言の値を読めない
  readonly '~types'?: { readonly value: Value } | undefined;
};

/** The value a declaration reads as. */
export type ValueOf<F> = F extends {
  readonly '~types'?: { readonly value: infer Value } | undefined;
}
  ? Value
  : never;

/** The values a union reads as: each variant's, with the key that names it. */
export type UnionOf<Key extends string, Variants> = {
  [Tag in keyof Variants & (string | number)]: {
    [Name in Key | keyof ValueOf<Variants[Tag]>]: Name extends keyof ValueOf<
      Variants[Tag]
    >
      ? ValueOf<Variants[Tag]>[Name]
      : `${Tag}`;
  };
}[keyof Variants & (string | number)];

/** The values a record of declarations reads as. */
export type ValuesOf<Fields> = {
  -readonly [Key in keyof Fields]: ValueOf<Fields[Key]>;
};
