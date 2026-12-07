import type { Flag } from '@k8ordo/field';

import type { ArrayInputsOf, FieldInputsOf } from './paths';
import type { FormDefinition } from './rules/define-form';
import type { DerivedRule } from './rules/rules';

/**
 * Attributes spread onto the input element itself, for a field whose
 * control the declaration does not settle: text (`type` is `email`,
 * `url`, `tel`, `password`, `date`, `time` or `datetime-local`, and
 * absent for plain text) and an enum, which a select or radios render.
 */
export type FieldInput = {
  name: string;
  type?: string;
  required?: boolean;
  minLength?: number;
  maxLength?: number;
  pattern?: string;
  /** A number's bound, or a date's or a time's as the input type spells it. */
  min?: number | string;
  max?: number | string;
  step?: number | 'any';
  defaultValue?: string;
  defaultChecked?: boolean;
};

/** The input of a `number` or `integer` field. */
export type NumberInput = {
  name: string;
  type: 'number';
  required?: boolean;
  min?: number;
  max?: number;
  /** The declared `step`; `1` for an integer, `'any'` otherwise. */
  step: number | 'any';
  /** The submitted text, echoed after a failed submission. */
  defaultValue?: string;
};

/**
 * The input of a `boolean` field: a checkbox that submits `true` when
 * checked — the spelling a URL holds too — and nothing when it is not.
 */
export type CheckboxInput = {
  name: string;
  type: 'checkbox';
  value: 'true';
  required?: boolean;
  defaultChecked?: boolean;
};

/**
 * The input of a `file` field. It has no `defaultValue`: no browser lets
 * a value be put back into a file control.
 */
export type FileInput = {
  name: string;
  type: 'file';
  required?: boolean;
  /** Comma-separated mime types, the declared `accept`. */
  accept?: string;
};

/**
 * The input of a checkbox group (a `list` of an `enum`): the name every box
 * shares, and after a submission the options that were checked.
 */
export type CheckboxGroupInput = {
  name: string;
  defaultValue?: string[];
};

export type AnyFieldInput = Omit<FieldInput, 'defaultValue'> & {
  value?: string;
  defaultValue?: string | string[];
};

/**
 * One field as derived from its declaration. Serializable on purpose: it
 * crosses the RSC boundary as props.
 */
export type DerivedField<Input = FieldInput> = {
  input: Input;
  /** Words per refusal: the field's own `messages`, else the built-in ones in the current locale. */
  messages: Partial<Record<Flag, string>>;
  /** True when the input must not be echoed back after a failed submit. */
  secret: boolean;
  /**
   * Present on a checkbox group — one name shared by every box — with the
   * bounds its list declared.
   */
  group?: { minItems?: number; maxItems?: number };
};

/**
 * A repeatable group as `prepareForm` derives it, named by the form and the
 * list's path: `DerivedArray<typeof orderForm, 'items'>`. The item is
 * described once; the row index is filled into the name when a row renders,
 * because rows do not exist until then.
 */
export type DerivedArray<
  Definition extends FormDefinition,
  Path extends ArrayPathOf<Definition>,
> = DerivedArrayBy<ItemInputsOf<Definition, Path>>;

export type DerivedArrayBy<ItemInputs> = {
  path: string;
  minItems?: number;
  maxItems?: number;
  /** Keyed by the path within one item; '' when the array holds scalars. */
  item: { [Key in keyof ItemInputs]: DerivedField<ItemInputs[Key]> };
};

// DerivedArrayBy<Record<string, AnyFieldInput>> の item は写像型で、添字で引くと
// oxlint の no-unsafe-enum-assignment が誤って報告する。素の Record にしておく
export type AnyDerivedArray = Omit<
  DerivedArrayBy<Record<string, AnyFieldInput>>,
  'item'
> & {
  item: Record<string, DerivedField<AnyFieldInput>>;
};

export type ArrayPathOf<Definition extends FormDefinition> =
  keyof ArrayInputsOf<Definition['fields']> & string;

export type ItemInputsOf<
  Definition extends FormDefinition,
  Path extends ArrayPathOf<Definition>,
> = ArrayInputsOf<Definition['fields']>[Path];

/**
 * What `prepareForm` derives from a form, typed from its fields:
 * `PreparedForm<typeof talkForm>` is what `prepareForm(talkForm)` returns.
 */
export type PreparedForm<Definition extends FormDefinition> = FieldsBy<
  FieldInputsOf<Definition['fields']>,
  ArrayInputsOf<Definition['fields']>
> & {
  /** Never present: it carries the definition's type to `useForm`. */
  readonly '~definition'?: Definition;
};

/**
 * `PreparedForm` spelled out by what it holds rather than by the form.
 */
export type FieldsBy<Inputs, Arrays> = {
  fields: { [Path in keyof Inputs]: DerivedField<Inputs[Path]> };
  arrays: { [Path in keyof Arrays]: DerivedArrayBy<Arrays[Path]> };
  /**
   * Checks HTML has no attribute for, each run by the same evaluator on both
   * sides. A function message has already been called.
   */
  rules: DerivedRule[];
  /** What `prepareForm` was handed as `values`, when it was. */
  initial?: InitialValues;
};

/**
 * The values `prepareForm(definition, { values })` starts a form from, spelled
 * as a submission echoes them, and the rows each list starts with.
 */
export type InitialValues = {
  values: Record<string, string | string[]>;
  rows: Record<string, number>;
};

/**
 * What a Server Action hands back to the form. Keys are dotted paths, so an
 * error on a row reads as `items[1].name`.
 */
export type FormState = {
  errors?: Record<string, string>;
  /**
   * Submitted values for re-render. Secret fields and files are never
   * included; a checkbox group echoes as an array however many boxes were
   * checked, and any other name submitted more than once as an array too.
   */
  values?: Record<string, string | string[]>;
  /** How many rows each array had, so a no-JS retry rebuilds them. */
  rows?: Record<string, number>;
  /** An error about the submission as a whole rather than one field. */
  formError?: string;
  /**
   * Identity of one parse. Two identical failed submissions must still read
   * as two on the client — content alone cannot tell them apart.
   */
  token?: string;
};
