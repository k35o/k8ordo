import type { FocusEvent, Ref, SubmitEvent, SyntheticEvent } from 'react';

import type { AnyInput, ArrayInputsOf, InputOf } from './paths';
import type { FormDefinition } from './rules/define-form';
import type { CheckboxGroupInput, FieldInput, FormState } from './types';

/** One control of a form, as `form.fields` hands it out. */
export type FieldView<Props = FieldInput> = {
  /** Spread onto the control: its name, its constraint attributes and the value it starts from. */
  props: Props;
  /**
   * The name the field submits under, to spread onto `HiddenValue` for a
   * component that renders no input of its own:
   * `<HiddenValue {...field.hidden} value={body} />`.
   */
  hidden: { name: string };
  error: string | undefined;
  invalid: boolean;
  required: boolean;
  /** True while the check `useForm` was given for this field waits for its answer. */
  isChecking: boolean;
};

/**
 * Asks the server about the value a field holds as the person leaves it —
 * whether a name is taken, which only the server knows. Resolves to the
 * words to show, or `undefined` when the value is fine.
 */
export type FieldCheck = (value: string) => Promise<string | undefined>;

type ArrayViewOf<Item> = {
  rows: Array<RowViewOf<Item>>;
  add: () => void;
  canAdd: boolean;
  canRemove: boolean;
  error: string | undefined;
  /** Spread onto the element that shows `error`, so focus can land on it. */
  errorProps: { id: string; tabIndex: -1 };
};

type RowViewOf<Item> = {
  key: string;
  index: number;
  remove: () => void;
} & (Item extends { readonly '~kind': 'object'; readonly fields: infer Inner }
  ? { fields: FieldsOf<Inner> }
  : { field: FieldView<InputOf<Item>> });

type NodeOf<F> = F extends {
  readonly '~kind': 'object';
  readonly fields: infer Inner;
}
  ? FieldsOf<Inner>
  : F extends { readonly '~kind': 'list'; readonly item: infer Item }
    ? Item extends { readonly '~kind': 'enum' }
      ? FieldView<CheckboxGroupInput>
      : ArrayViewOf<Item>
    : FieldView<InputOf<F>>;

/**
 * Every control of a form, shaped as its declaration: an object field is a
 * node of its own fields, a list of rows is an `ArrayView`, any other field
 * is a `FieldView`.
 */
export type FieldsOf<Fields> = string extends keyof Fields
  ? Readonly<Record<string, FieldView<AnyInput>>>
  : { readonly [Key in keyof Fields & string]: NodeOf<Fields[Key]> };

type CheckNodeOf<F> = F extends {
  readonly '~kind': 'object';
  readonly fields: infer Inner;
}
  ? ChecksOf<Inner>
  : F extends { readonly '~kind': 'list' }
    ? never
    : FieldCheck;

/** The checks a form's fields can be given, shaped as the declaration. */
export type ChecksOf<Fields> = string extends keyof Fields
  ? Readonly<Record<string, FieldCheck>>
  : {
      readonly [
        Key in keyof Fields & string as [CheckNodeOf<Fields[Key]>] extends [
          never,
        ]
          ? never
          : Key
      ]?: CheckNodeOf<Fields[Key]>;
    };

type NodeAt<
  Tree,
  Path extends string,
> = Path extends `${infer Head}.${infer Rest}`
  ? Head extends keyof Tree
    ? NodeAt<Tree[Head], Rest>
    : never
  : Path extends keyof Tree
    ? Tree[Path]
    : never;

type ArrayPathOf<Definition extends FormDefinition> = keyof ArrayInputsOf<
  Definition['fields']
> &
  string;

/**
 * One list of rows, named by the form and the list's path, for a component
 * that takes the whole list: `ArrayView<typeof orderForm, 'items'>`.
 */
export type ArrayView<
  Definition extends FormDefinition,
  Path extends ArrayPathOf<Definition>,
> = NodeAt<FieldsOf<Definition['fields']>, Path>;

/**
 * One repeated row, named by the form and the list's path, for a component
 * that takes a whole row: `RowView<typeof orderForm, 'items'>`.
 */
export type RowView<
  Definition extends FormDefinition,
  Path extends ArrayPathOf<Definition>,
> =
  ArrayView<Definition, Path> extends { rows: Array<infer Row> } ? Row : never;

export type FormErrorView = {
  /** `state.formError`: the failure no field owns. */
  message: string | undefined;
  /** Spread onto the element that shows `message`, so focus can land on it. */
  props: { id: string; tabIndex: -1 };
};

/** What `useForm` takes besides the prepared form. */
export type UseFormOptions<Definition extends FormDefinition> = {
  /** What the Server Action returned. Omit it for a GET form. */
  readonly state?: FormState;
  /**
   * Asks the server about a field's value as the person leaves it, shaped as
   * the declaration: `{ handle: isTaken }`.
   */
  readonly checks?: ChecksOf<Definition['fields']>;
};

export type Control =
  | HTMLInputElement
  | HTMLSelectElement
  | HTMLTextAreaElement;

/** What `useForm` returns for a prepared form: `UseFormReturn<typeof talkForm>`. */
export type UseFormReturn<Definition extends FormDefinition> = {
  props: {
    onBlur: (event: FocusEvent<HTMLFormElement>) => void;
    onInput: (event: SyntheticEvent<HTMLFormElement>) => void;
    onReset: () => void;
    onSubmit: (event: SubmitEvent<HTMLFormElement>) => void;
    ref: Ref<HTMLFormElement>;
  };
  fields: FieldsOf<Definition['fields']>;
  formError: FormErrorView;
  /** True once any field differs from the value it was rendered with. */
  isDirty: boolean;
  /**
   * Reads a control's validity again and shows what it says, as leaving the
   * control does — for a verdict the application sets on a control itself,
   * with `setCustomValidity`, after the blur.
   */
  revalidate: (control: Control) => void;
};
