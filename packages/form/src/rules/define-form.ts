import type {
  BooleanData,
  EitherData,
  Field,
  FieldData,
  ListData,
  NullableData,
  ObjectData,
  OptionalData,
  PresentData,
  RecordData,
  UnionData,
  UnknownData,
} from '@k8ordo/field';

import { declaredOf } from '../declared';
import type { FieldPathsOf } from '../paths';
import type { Rule } from './rules';

// 既定 true の boolean は型で拒む。チェックの外れた箱は何も送らず、既定に読まれる
type Submittable =
  | Field<
      unknown,
      Exclude<
        FieldData,
        | BooleanData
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
    >
  | Field<unknown, BooleanData & { readonly default?: false }>
  | Field<unknown, ListData & { readonly item: Submittable }>
  | Field<unknown, ObjectData & { readonly fields: FormFieldsDeclaration }>;

/**
 * The fields a form takes: declarations of `@k8ordo/field`, every kind but
 * `record`, `union`, `either` and `unknown`, no `boolean` that defaults to `true`
 * and nothing `nullable`, `optional` or `present`.
 */
export type FormFieldsDeclaration = Readonly<Record<string, Submittable>>;

/**
 * A form: its fields, and the checks HTML has no attribute for. `prepareForm`
 * derives the page's controls from it and `parseForm` reads a submission
 * with it, so both sides work from one declaration. The rules are typed
 * against the fields' own paths, so `sameAs('confrim', …)` is a compile
 * error, not a rule that never fires.
 */
export type FormDefinition<
  Fields extends FormFieldsDeclaration = FormFieldsDeclaration,
> = {
  readonly fields: Fields;
  readonly rules: ReadonlyArray<Rule<FieldPathsOf<Fields>>>;
};

/**
 * Defines a form from its fields — built with `field` from `@k8ordo/field`,
 * or a page state's url declaration for a GET form (`defineForm({ fields:
 * listState.url })`) — and its rules. A shape no control can submit is
 * refused here, by name.
 */
export const defineForm = <
  const Fields extends FormFieldsDeclaration,
>(definition: {
  readonly fields: Fields;
  readonly rules?: ReadonlyArray<Rule<FieldPathsOf<Fields>>>;
}): FormDefinition<Fields> => {
  declaredOf('defineForm', definition.fields);
  return { fields: definition.fields, rules: definition.rules ?? [] };
};
