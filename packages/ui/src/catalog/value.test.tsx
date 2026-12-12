import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vite-plus/test';

import { catalog, catalogNames, catalogValueIssues } from './index';
import type { AnyCatalogEntry, CatalogName } from './index';
import { rendererOf } from './render';

describe('catalogValueIssues', () => {
  it.each([
    ['TextField', 'k8o'],
    ['NumberField', 2],
    ['NumberField', null],
    ['Slider', 40],
    ['RangeSlider', [20, 80]],
    ['DatePicker', ''],
    ['Checkbox', true],
    ['Select', 'pro'],
    ['CheckboxGroup', ['news', 'blog']],
    ['MultiCombobox', []],
    ['Pagination', 3],
  ])('%s が受け取る値 %j には何も返さない', (type, value) => {
    expect(catalogValueIssues(type, value)).toStrictEqual([]);
  });

  it.each([
    [
      'TextField',
      5,
      'TextField.defaultValue: Invalid input: expected string, received number',
    ],
    [
      'NumberField',
      '2',
      'NumberField.defaultValue: Invalid input: expected number, received string',
    ],
    [
      'Checkbox',
      'yes',
      'Checkbox.defaultChecked: Invalid input: expected boolean, received string',
    ],
    [
      'Pagination',
      '2',
      'Pagination.defaultValue: Invalid input: expected number, received string',
    ],
    [
      'MultiCombobox',
      'news',
      'MultiCombobox.defaultValue: Invalid input: expected array, received string',
    ],
    [
      'CheckboxGroup',
      ['news', 3],
      'CheckboxGroup.defaultValue.1: Invalid input: expected string, received number',
    ],
    [
      'RangeSlider',
      40,
      'RangeSlider.defaultValue: Invalid input: expected tuple, received number',
    ],
  ])(
    '%s が受け取れない値 %j を、値を持つ prop の位置で報告する',
    (type, value, issue) => {
      expect(catalogValueIssues(type, value)).toStrictEqual([issue]);
    },
  );

  it('値を持たない部品は、入力欄でないと報告する', () => {
    expect(catalogValueIssues('Button', 'OK')).toStrictEqual([
      'Button is not a field: it holds no value.',
    ]);
  });

  it('知らない部品の名前を報告する', () => {
    expect(catalogValueIssues('Marquee', 'OK')).toStrictEqual([
      expect.stringContaining('Unknown component type "Marquee"'),
    ]);
  });
});

const options = [
  { value: 's', label: 'S' },
  { value: 'm', label: 'M' },
];

const OWN: Partial<Record<CatalogName, Record<string, unknown>>> = {
  Pagination: { name: 'page', totalPages: 5 },
  Calendar: { name: 'day' },
};

const propsOf = (name: CatalogName): Record<string, unknown> => {
  const entry: AnyCatalogEntry = catalog[name];
  return (
    OWN[name] ?? {
      name: 'field',
      label: 'Field',
      ...('options' in entry.props.shape && { options }),
    }
  );
};

const fields = catalogNames.filter((name) => 'value' in catalog[name]);

const HELD: readonly unknown[] = [
  '',
  'm',
  '2026-12-01',
  '#0d9488',
  0,
  5,
  2.5,
  null,
  true,
  false,
  [],
  ['m'],
  [1],
  [20, 80],
  [20, 50, 80],
  {},
];

const throwsOnDraw = (name: CatalogName, value: unknown): boolean => {
  try {
    renderToStaticMarkup(
      rendererOf(name)({ props: propsOf(name), value, setValue: () => {} }),
    );
    return false;
  } catch {
    return true;
  }
};

const startsOutsideSchema = (): string[] =>
  fields.filter((name) => {
    const { value }: AnyCatalogEntry = catalog[name];
    return (
      value?.schema.safeParse(value.initial(propsOf(name))).success !== true
    );
  });

const acceptedButThrowing = (): string[] =>
  fields.flatMap((name) =>
    HELD.filter(
      (value) =>
        catalogValueIssues(name, value).length === 0 &&
        throwsOnDraw(name, value),
    ).map((value) => `${name}: ${JSON.stringify(value)}`),
  );

describe('選ぶ欄の、何も結ばないときの最初の値', () => {
  const props = { name: 'size', label: 'サイズ', options };

  it('placeholder を書いた Select は、未選択の空文字から始まる', () => {
    expect(
      catalog.Select.value?.initial({
        ...props,
        placeholder: '選択してください',
      }),
    ).toBe('');
  });

  it('placeholder を書かない Select は、先頭の選択肢から始まる', () => {
    expect(catalog.Select.value?.initial(props)).toBe('s');
  });

  it('defaultValue を書いた Select は、placeholder があってもその値から始まる', () => {
    expect(
      catalog.Select.value?.initial({
        ...props,
        placeholder: '選択してください',
        defaultValue: 'm',
      }),
    ).toBe('m');
  });

  it.each(['Radio', 'RadioCard', 'ListBox'] as const)(
    'defaultValue を書かない %s は、未選択の空文字から始まる',
    (name) => {
      expect(catalog[name].value?.initial(props)).toBe('');
    },
  );

  it.each(['Radio', 'RadioCard', 'ListBox'] as const)(
    'defaultValue を書いた %s は、その値から始まる',
    (name) => {
      expect(
        catalog[name].value?.initial({ ...props, defaultValue: 'm' }),
      ).toBe('m');
    },
  );
});

describe('入力欄の値のスキーマ', () => {
  it('どの入力欄も、何も結ばないときの最初の値を受け取る', () => {
    expect(startsOutsideSchema()).toStrictEqual([]);
  });

  it('スキーマが受け取る値で、描画が例外を投げる入力欄は無い', () => {
    expect(acceptedButThrowing()).toStrictEqual([]);
  });

  it.each([
    ['NumberField', '2'],
    ['RangeSlider', 5],
    ['ColorPicker', 5],
    ['Combobox', {}],
    ['CheckboxCard', 5],
    ['CheckboxGroup', 5],
    ['MultiCombobox', 'm'],
  ] as const)(
    '%s の描画が例外を投げる値 %j は、スキーマが受け取らない',
    (name, value) => {
      expect(throwsOnDraw(name, value)).toBe(true);
      expect(catalogValueIssues(name, value)).toHaveLength(1);
    },
  );
});
