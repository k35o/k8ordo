/**
 * Dotted paths derived from a form's fields, so `field('titel')` fails to
 * compile rather than at run time. Repeated rows are reached through
 * `array()`, so they are left out of the field paths and listed apart —
 * except a list of an enum, which is a checkbox group: one shared name, so it
 * is a field.
 */

import type {
  CheckboxGroupInput,
  CheckboxInput,
  FieldInput,
  FileInput,
  NumberInput,
} from './types';

type Join<Prefix extends string, Key extends string> = Prefix extends ''
  ? Key
  : `${Prefix}.${Key}`;

// 広い宣言（Record<string, Field>）では object の fields も広く、展開すると
// 終わらない。名前が決まらないので、どの欄の input でもありうる型で打ち切る
export type AnyInput =
  | FieldInput
  | NumberInput
  | CheckboxInput
  | FileInput
  | CheckboxGroupInput;

export type InputOf<F> = F extends { readonly '~kind': 'number' | 'integer' }
  ? NumberInput
  : F extends { readonly '~kind': 'boolean' }
    ? CheckboxInput
    : F extends { readonly '~kind': 'file' }
      ? FileInput
      : FieldInput;

type EntryOf<F, Path extends string> = F extends {
  readonly '~kind': 'object';
  readonly fields: infer Inner;
}
  ? string extends keyof Inner
    ? [`${Path}.${string}`, AnyInput]
    : EntriesOf<Inner, Path>
  : F extends { readonly '~kind': 'list'; readonly item: infer Item }
    ? Item extends { readonly '~kind': 'enum' }
      ? [Path, CheckboxGroupInput]
      : never
    : [Path, InputOf<F>];

type EntriesOf<Fields, Prefix extends string> = {
  [Key in keyof Fields & string]: EntryOf<Fields[Key], Join<Prefix, Key>>;
}[keyof Fields & string];

/** Each control's path paired with the type of its `input`. */
export type FieldInputsOf<Fields> = string extends keyof Fields
  ? Record<string, AnyInput>
  : { [Entry in EntriesOf<Fields, ''> as Entry[0]]: Entry[1] };

export type FieldPathsOf<Fields> = keyof FieldInputsOf<Fields> & string;

type RowsOf<Item> = Item extends {
  readonly '~kind': 'object';
  readonly fields: infer Inner;
}
  ? FieldInputsOf<Inner>
  : { '': InputOf<Item> };

type ArrayEntryOf<F, Path extends string> = F extends {
  readonly '~kind': 'object';
  readonly fields: infer Inner;
}
  ? string extends keyof Inner
    ? never
    : ArrayEntriesOf<Inner, Path>
  : F extends { readonly '~kind': 'list'; readonly item: infer Item }
    ? Item extends { readonly '~kind': 'enum' }
      ? never
      : [Path, RowsOf<Item>]
    : never;

type ArrayEntriesOf<Fields, Prefix extends string> = {
  [Key in keyof Fields & string]: ArrayEntryOf<Fields[Key], Join<Prefix, Key>>;
}[keyof Fields & string];

/** Each repeated row's path paired with its controls' inputs, keyed within the row. */
export type ArrayInputsOf<Fields> = string extends keyof Fields
  ? Record<string, Record<string, AnyInput>>
  : { [Entry in ArrayEntriesOf<Fields, ''> as Entry[0]]: Entry[1] };
