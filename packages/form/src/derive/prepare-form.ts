import { write } from '@k8ordo/field';
import type { FieldData, ListData, ValuesOf } from '@k8ordo/field';

import { declaredOf } from '../declared';
import type { Control, Declared } from '../declared';
import type { FormDefinition } from '../rules/define-form';
import { deriveRule } from '../rules/rules';
import type { DerivedRule } from '../rules/rules';
import type {
  AnyDerivedArray,
  AnyFieldInput,
  DerivedField,
  PreparedForm,
  InitialValues,
} from '../types';
import { inputOf } from './input';
import { messageFor, messagesOf } from './messages';

const INDEX = '{index}';

const derive = (
  api: string,
  name: string,
  control: Control,
): DerivedField<AnyFieldInput> => {
  const { field, group } = control;
  return {
    input: inputOf(name, control),
    messages: messagesOf(api, control),
    secret: field['~kind'] === 'password',
    ...(group && field['~kind'] === 'list'
      ? {
          group: {
            ...(field.min === undefined ? {} : { minItems: field.min }),
            ...(field.max === undefined ? {} : { maxItems: field.max }),
          },
        }
      : {}),
  };
};

// 組の数の制約に当たる属性は無い（box の required はその box を必須にする）。
// 宣言した rules と同じく、ブラウザも走らせる rule として渡す
const countRulesOf = (
  api: string,
  name: string,
  list: ListData,
): DerivedRule[] => [
  ...(list.min === undefined || list.min === 0
    ? []
    : [
        {
          kind: 'minChecked' as const,
          field: name,
          min: list.min,
          message: messageFor(api, list, 'tooFew'),
        },
      ]),
  ...(list.max === undefined
    ? []
    : [
        {
          kind: 'maxChecked' as const,
          field: name,
          max: list.max,
          message: messageFor(api, list, 'tooMany'),
        },
      ]),
];

const valueAt = (values: unknown, path: string): unknown => {
  let at = values;
  for (const key of path.split('.')) {
    if (typeof at !== 'object' || at === null) return undefined;
    at = (at as Record<string, unknown>)[key];
  }
  return at;
};

const described = (value: unknown): string =>
  Array.isArray(value)
    ? 'an array'
    : typeof value === 'object' && value !== null
      ? 'an object'
      : typeof value === 'string'
        ? JSON.stringify(value)
        : String(value);

// write は既定値と同じ値を空で返す（URL が既定値を書かない綴り）。入力欄の
// 既定値は宣言から作らないので、初期値は宣言の default を外して綴る
const spelledAs = (
  api: string,
  name: string,
  field: FieldData,
  value: unknown,
): readonly string[] => {
  if (field['~kind'] === 'password' || field['~kind'] === 'file') {
    throw new TypeError(
      `${api}: values hold "${name}", a ${field['~kind']} field, which a page never carries a value back into`,
    );
  }
  const { default: _ignored, ...bare } = field as FieldData & {
    default?: unknown;
  };
  const spelled = write(bare, value);
  if (spelled === null) {
    throw new TypeError(
      `${api}: values hold ${described(value)} for "${name}", which field.${field['~kind']}() cannot spell`,
    );
  }
  return spelled;
};

/** The values a form starts from, spelled as a submission echoes them. */
const initialOf = (
  api: string,
  { controls, rows }: Declared,
  values: unknown,
): InitialValues => {
  const echo: Record<string, string | string[]> = {};
  const put = (name: string, control: Control, value: unknown): void => {
    if (value === undefined) return;
    const spelled = spelledAs(api, name, control.field, value);
    if (control.group || spelled.length > 1) echo[name] = [...spelled];
    else if (spelled[0] !== undefined) echo[name] = spelled[0];
  };
  for (const [name, control] of controls) {
    put(name, control, valueAt(values, name));
  }
  const counts: Record<string, number> = {};
  for (const [path, { item }] of rows) {
    const list = valueAt(values, path);
    if (list === undefined) continue;
    if (!Array.isArray(list)) {
      throw new TypeError(
        `${api}: values hold ${described(list)} for "${path}", a list of rows`,
      );
    }
    counts[path] = list.length;
    for (const [index, element] of list.entries()) {
      for (const [key, control] of item) {
        put(
          key === '' ? `${path}[${index}]` : `${path}[${index}].${key}`,
          control,
          key === '' ? element : valueAt(element, key),
        );
      }
    }
  }
  return { values: echo, rows: counts };
};

/**
 * What a form's page renders, derived on the server from its definition: the
 * attributes of every control, the words for each way the browser can refuse
 * it in the current locale, the repeated rows, and the rules HTML has no
 * attribute for. Plain data, handed to `useForm` as a prop.
 *
 * `values` are what the form starts from — a GET filter's, the page state's
 * url read from the request; an edit form's, the record — and when a later
 * render hands different ones, `useForm` puts the form back to them.
 * Without them every control starts empty.
 */
export const prepareForm = <Definition extends FormDefinition>(
  definition: Definition,
  options: {
    readonly values?: Readonly<Partial<ValuesOf<Definition['fields']>>>;
  } = {},
): PreparedForm<Definition> => {
  const api = 'prepareForm';
  const declared = declaredOf(api, definition.fields);
  const { controls, rows } = declared;
  const fields: Record<string, DerivedField<AnyFieldInput>> = {};
  const rules: DerivedRule[] = definition.rules.map(deriveRule);
  for (const [name, control] of controls) {
    fields[name] = derive(api, name, control);
    if (control.group && control.field['~kind'] === 'list') {
      rules.push(...countRulesOf(api, name, control.field));
    }
  }
  const arrays: Record<string, AnyDerivedArray> = {};
  for (const [path, { list, item }] of rows) {
    arrays[path] = {
      path,
      ...(list.min === undefined ? {} : { minItems: list.min }),
      ...(list.max === undefined ? {} : { maxItems: list.max }),
      item: Object.fromEntries(
        [...item].map(([key, control]) => [
          key,
          derive(
            api,
            key === '' ? `${path}[${INDEX}]` : `${path}[${INDEX}].${key}`,
            control,
          ),
        ]),
      ),
    };
  }
  const initial =
    options.values === undefined
      ? {}
      : { initial: initialOf(api, declared, options.values) };
  return {
    fields,
    arrays,
    rules,
    ...initial,
  } as unknown as PreparedForm<Definition>;
};
