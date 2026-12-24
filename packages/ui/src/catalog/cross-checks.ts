import { field, read } from '@k8ordo/field';
import type { Field } from '@k8ordo/field';

/** One thing wrong with the props of a component, at the prop `path` leads to. */
export type PropIssue = {
  path: ReadonlyArray<string | number>;
  message: string;
};

type CrossCheck = {
  /** 読む prop。どれかに誤りがあれば、値を信じられないので確かめない */
  reads: readonly string[];
  /**
   * props は宣言を通った値で、形式が後で解決する prop は入っていない。
   * 書かれていないこととの違いは isWritten が答える
   */
  issuesOf: (
    props: Readonly<Record<string, unknown>>,
    isWritten: (key: string) => boolean,
  ) => PropIssue[];
};

const rowsFitColumns: CrossCheck = {
  reads: ['columns', 'rows'],
  issuesOf: ({ columns, rows }) => {
    if (!Array.isArray(columns) || !Array.isArray(rows)) {
      return [];
    }
    return rows.flatMap((row: unknown, index) =>
      Array.isArray(row) && row.length !== columns.length
        ? [
            {
              path: ['rows', index],
              message: `Expected ${columns.length} cells (one per column), received ${row.length}`,
            },
          ]
        : [],
    );
  },
};

const DATE_TIME_FORMATS: ReadonlyMap<
  unknown,
  { format: string; declared: Field }
> = new Map([
  ['date', { format: 'YYYY-MM-DD', declared: field.date({ required: true }) }],
  [
    'time',
    { format: 'HH:MM or HH:MM:SS', declared: field.time({ required: true }) },
  ],
  [
    'datetime-local',
    {
      format: 'YYYY-MM-DDTHH:MM or YYYY-MM-DDTHH:MM:SS',
      declared: field.datetime({ required: true }),
    },
  ],
  [
    'month',
    {
      format: 'YYYY-MM',
      declared: field.string({
        pattern: String.raw`\d{4}-(?:0[1-9]|1[0-2])`,
        required: true,
      }),
    },
  ],
  [
    'week',
    {
      format: 'YYYY-Www',
      declared: field.string({
        pattern: String.raw`\d{4}-W(?:0[1-9]|[1-4]\d|5[0-3])`,
        required: true,
      }),
    },
  ],
]);

const defaultValueFitsType: CrossCheck = {
  reads: ['type', 'defaultValue'],
  issuesOf: ({ type, defaultValue }) => {
    const kind = DATE_TIME_FORMATS.get(type);
    if (
      kind === undefined ||
      typeof defaultValue !== 'string' ||
      read(kind.declared, defaultValue).issues.length === 0
    ) {
      return [];
    }
    return [
      {
        path: ['defaultValue'],
        message: `Expected ${kind.format} for type "${String(type)}", received "${defaultValue}"`,
      },
    ];
  },
};

const defaultValueIsOption: CrossCheck = {
  reads: ['options', 'defaultValue', 'placeholder'],
  issuesOf: ({ options, defaultValue }, isWritten) => {
    if (!Array.isArray(options)) {
      return [];
    }
    const values: unknown[] = [
      ...(isWritten('placeholder') ? [''] : []),
      ...options.map(({ value }: { value: unknown }) => value),
    ];
    const chosen: ReadonlyArray<{ path: PropIssue['path']; value: unknown }> =
      Array.isArray(defaultValue)
        ? defaultValue.map((value: unknown, index) => ({
            path: ['defaultValue', index],
            value,
          }))
        : [{ path: ['defaultValue'], value: defaultValue }];
    return chosen.flatMap(({ path, value }) =>
      value === undefined || values.includes(value)
        ? []
        : [
            {
              path,
              message: `Expected the value of an option (${values.map((each) => `"${String(each)}"`).join(' | ')}), received ${JSON.stringify(value)}`,
            },
          ],
    );
  },
};

/** The checks of props against each other, which no declaration can say, by component. */
export const crossChecks: Readonly<Partial<Record<string, CrossCheck>>> = {
  Table: rowsFitColumns,
  DataTable: rowsFitColumns,
  TextField: defaultValueFitsType,
  Select: defaultValueIsOption,
  Radio: defaultValueIsOption,
  RadioCard: defaultValueIsOption,
  CheckboxGroup: defaultValueIsOption,
  CheckboxCard: defaultValueIsOption,
};
