import type {
  EitherData,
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

export type Control = {
  readonly field: Exclude<
    FieldData,
    | ObjectData
    | RecordData
    | UnionData
    | EitherData
    | UnknownData
    | NullableData
    | OptionalData
    | PresentData
  >;
  readonly group: boolean;
};

export type Rows = {
  readonly path: string;
  readonly list: ListData;
  readonly item: ReadonlyMap<string, Control>;
};

export type Declared = {
  readonly controls: ReadonlyMap<string, Control>;
  readonly rows: ReadonlyMap<string, Rows>;
};

const isGroup = (list: ListData): boolean => list.item['~kind'] === 'enum';

const join = (prefix: string, key: string): string =>
  prefix === '' ? key : key === '' ? prefix : `${prefix}.${key}`;

export const declaredOf = (
  api: string,
  fields: Readonly<Record<string, FieldData>>,
): Declared => {
  const controls = new Map<string, Control>();
  const rows = new Map<string, Rows>();
  const refuse = (name: string, problem: string): never => {
    throw new TypeError(`${api}: field "${name}" ${problem}`);
  };

  const visit = (
    into: Map<string, Control>,
    prefix: string,
    entries: Readonly<Record<string, FieldData>>,
    inRow: boolean,
  ): void => {
    for (const [key, field] of Object.entries(entries)) {
      if (/[.[\]]/u.test(key)) {
        refuse(
          join(prefix, key),
          'has a name with . [ or ], which a control name cannot carry',
        );
      }
      const name = join(prefix, key);
      if (field['~kind'] === 'boolean' && field.default === true) {
        refuse(
          name,
          'is a boolean that defaults to true — an unchecked box submits nothing, which reads as the default, so false could never be sent',
        );
      }
      if (field['~kind'] === 'object') {
        visit(into, name, field.fields, inRow);
      } else if (field['~kind'] === 'list' && isGroup(field)) {
        into.set(name, { field, group: true });
      } else if (field['~kind'] === 'list') {
        if (inRow) {
          refuse(
            name,
            'is a list inside a repeated row, which no form can submit',
          );
        }
        if (field.item['~kind'] === 'list') {
          refuse(name, 'is a list of lists, which no form can submit');
        }
        const item = new Map<string, Control>();
        if (field.item['~kind'] === 'object') {
          visit(item, '', field.item.fields, true);
        } else if (field.item['~kind'] === 'nullable') {
          refuse(name, 'is a list of nullable items, which no form can submit');
        } else if (field.item['~kind'] === 'present') {
          refuse(name, 'is a list of present items, which no form can submit');
        } else if (field.item['~kind'] === 'record') {
          refuse(name, 'is a list of records, which no form can submit');
        } else if (field.item['~kind'] === 'union') {
          refuse(name, 'is a list of unions, which no form can submit');
        } else if (field.item['~kind'] === 'either') {
          refuse(name, 'is a list of eithers, which no form can submit');
        } else if (field.item['~kind'] === 'unknown') {
          refuse(name, 'is a list of unknown items, which no form can submit');
        } else {
          item.set('', { field: field.item, group: false });
        }
        rows.set(name, { path: name, list: field, item });
      } else if (field['~kind'] === 'record') {
        refuse(name, 'is a record, and a form has no control for its keys');
      } else if (field['~kind'] === 'union') {
        refuse(name, 'is a union, and a form has one set of controls');
      } else if (field['~kind'] === 'either') {
        refuse(name, 'is an either, and a field of a form is one kind');
      } else if (field['~kind'] === 'unknown') {
        refuse(name, 'is unknown, and a control submits a value of some kind');
      } else if (field['~kind'] === 'nullable') {
        refuse(name, 'is nullable, and no form can submit null');
      } else if (field['~kind'] === 'optional') {
        refuse(
          name,
          'is optional, and a form submits an empty control as an empty value',
        );
      } else if (field['~kind'] === 'present') {
        refuse(
          name,
          'is present, and a form cannot tell an absent value from an empty one',
        );
      } else {
        into.set(name, { field, group: false });
      }
    }
  };

  visit(controls, '', fields, false);
  return { controls, rows };
};
