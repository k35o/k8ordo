import { describe, expect, it } from 'vite-plus/test';

import { catalog, parseCatalogProps } from './index';
import type { ParseCatalogPropsOptions } from './index';

type NestedObject = {
  path: ReadonlyArray<string | number>;
  keys: string[];
};

// 宣言はデータなので、parseCatalogProps が歩かない種類（union など）の中に
// 置いたオブジェクトも、入れ物の種類を知らずに見つけられる
const nestedObjectsIn = (
  node: unknown,
  path: ReadonlyArray<string | number>,
): NestedObject[] => {
  if (typeof node !== 'object' || node === null) {
    return [];
  }
  const inside = Object.entries(node).flatMap(
    ([key, child]: [string, unknown]) => {
      if (key === 'fields') {
        return Object.entries(child as object).flatMap(
          ([name, declared]: [string, unknown]) =>
            nestedObjectsIn(declared, [...path, name]),
        );
      }
      return nestedObjectsIn(child, key === 'item' ? [...path, 0] : path);
    },
  );
  return path.length > 0 && 'fields' in node
    ? [{ path, keys: Object.keys(node.fields as object) }, ...inside]
    : inside;
};

const propsWith = (
  path: ReadonlyArray<string | number>,
  value: unknown,
): unknown =>
  path.reduceRight<unknown>(
    (inner, key) =>
      typeof key === 'number'
        ? Array.from({ length: key + 1 }, () => inner)
        : { [key]: inner },
    value,
  );

const issuesOf = (
  type: string,
  props: unknown,
  options?: ParseCatalogPropsOptions,
): readonly string[] => {
  const parsed = parseCatalogProps(type, props, options);
  return parsed.success ? [] : parsed.issues;
};

describe('parseCatalogProps', () => {
  it('正しい props は、描画に渡す props として返す', () => {
    expect(parseCatalogProps('Button', { label: 'OK', size: 'sm' })).toEqual({
      success: true,
      props: { label: 'OK', size: 'sm' },
    });
  });

  it('後で解決する prop は、返す props に入れない', () => {
    expect(
      parseCatalogProps(
        'TextField',
        { name: 'n', label: { $state: '/label' }, defaultValue: 'k8o' },
        { unresolved: ['label', 'defaultValue'] },
      ),
    ).toEqual({ success: true, props: { name: 'n' } });
  });

  it.each([undefined, null, 'OK', [], [{ gap: 'sm' }]])(
    '全部の prop が省ける部品でも、オブジェクトでない props %j は受け付けない',
    (props) => {
      expect(issuesOf('Stack', props)).toStrictEqual([
        'Stack: is not an object',
      ]);
    },
  );

  it('知らない部品の名前を、使える名前を付けて報告する', () => {
    expect(issuesOf('Marquee', {})).toStrictEqual([
      expect.stringMatching(
        /^Unknown component type "Marquee"\. Use one of: Stack, /u,
      ),
    ]);
  });

  it('決まった値だけの prop の誤りには、書ける値を全部挙げる', () => {
    expect([
      ...issuesOf('Button', { label: 'OK', size: 'xl' }),
      ...issuesOf('Grid', { cols: 7 }),
    ]).toStrictEqual([
      'Button.size: is not one of "sm", "md", "lg"',
      'Grid.cols: is not one of 1, 2, 3, 4, 5, 6 or one of "auto-fill", "auto-fit"',
    ]);
  });

  it('型の違う項目は、その項目の誤りだけを報告する', () => {
    expect([
      ...issuesOf('Tabs', { tabs: ['概要'] }),
      ...issuesOf('Kbd', { keys: [3] }),
    ]).toStrictEqual([
      'Tabs.tabs.0: is not an object',
      'Kbd.keys.0: is not text',
    ]);
  });

  it('つまみの値が 2 つでない RangeSlider の defaultValue を報告する', () => {
    const own = { name: 'price', label: '価格' };
    expect([
      ...issuesOf('RangeSlider', { ...own, defaultValue: [1] }),
      ...issuesOf('RangeSlider', { ...own, defaultValue: [1, 2, 3] }),
    ]).toStrictEqual([
      'RangeSlider.defaultValue: has fewer than 2 items',
      'RangeSlider.defaultValue: has more than 2 items',
    ]);
  });

  it('正しい props には何も返さない', () => {
    expect(issuesOf('Button', { label: 'OK' })).toStrictEqual([]);
  });

  it('型の合わない値と知らない prop を報告する', () => {
    expect(issuesOf('Button', { label: 1, colour: 'primary' })).toStrictEqual([
      expect.stringContaining('Button.label'),
      expect.stringContaining('Unknown prop "colour"'),
    ]);
  });

  it('形式が後で解決する prop は値を確かめない', () => {
    expect(
      issuesOf(
        'TextField',
        {
          name: 'nickname',
          label: 'ニックネーム',
          defaultValue: { $bindState: '/form/nickname' },
        },
        { unresolved: ['defaultValue'] },
      ),
    ).toStrictEqual([]);
  });

  it('形式が後で解決する prop は必須でも欠けたことにしない', () => {
    expect(
      issuesOf(
        'Button',
        { label: { $state: '/label' } },
        { unresolved: ['label'] },
      ),
    ).toStrictEqual([]);
  });

  it('入力欄の label が無ければ報告する', () => {
    expect(issuesOf('TextField', { name: 'nickname' })).toStrictEqual([
      expect.stringContaining('TextField.label'),
    ]);
  });

  const CHOICES = [{ value: 'free', label: 'Free' }];

  it.each([
    ['TextField', { name: 'nickname', label: '名前' }],
    ['Textarea', { name: 'bio', label: '自己紹介' }],
    ['PasswordInput', { name: 'secret', label: '合言葉' }],
    ['NumberField', { name: 'count', label: '個数' }],
    ['DatePicker', { name: 'day', label: '日付' }],
    ['ColorPicker', { name: 'accent', label: '色' }],
    ['Combobox', { name: 'city', label: '都市', options: CHOICES }],
    ['Select', { name: 'plan', label: 'プラン', options: CHOICES }],
    ['Radio', { name: 'plan', label: 'プラン', options: CHOICES }],
    ['RadioCard', { name: 'plan', label: 'プラン', options: CHOICES }],
    ['CheckboxGroup', { name: 'plans', label: 'プラン', options: CHOICES }],
    ['CheckboxCard', { name: 'plans', label: 'プラン', options: CHOICES }],
    ['MultiCombobox', { name: 'plans', label: 'プラン', options: CHOICES }],
    ['Checkbox', { name: 'agree', label: '同意する' }],
    ['Switch', { name: 'notify', label: '通知' }],
  ])('%s には required を書ける', (type, own) => {
    expect(issuesOf(type, { ...own, required: true })).toStrictEqual([]);
  });

  it.each([
    ['Slider', { name: 'volume', label: '音量' }],
    ['RangeSlider', { name: 'price', label: '価格' }],
    ['FileField', { label: '添付' }],
  ])('%s には required を書けない', (type, own) => {
    expect(issuesOf(type, { ...own, required: true })).toStrictEqual([
      expect.stringContaining('Unknown prop "required"'),
    ]);
  });

  it('TextField の type には、日付や時刻を含む 1 行の欄の種類を書ける', () => {
    expect(
      issuesOf('TextField', {
        name: 'checkIn',
        label: 'チェックイン',
        type: 'date',
      }),
    ).toStrictEqual([]);
  });

  it('TextField の type に、ほかの項目が描く password と number は書けない', () => {
    expect([
      ...issuesOf('TextField', {
        name: 'secret',
        label: '合言葉',
        type: 'password',
      }),
      ...issuesOf('TextField', {
        name: 'count',
        label: '個数',
        type: 'number',
      }),
    ]).toStrictEqual([
      expect.stringContaining('TextField.type'),
      expect.stringContaining('TextField.type'),
    ]);
  });

  it.each([
    ['date', '2026-11-27'],
    ['time', '09:30'],
    ['time', '09:30:15'],
    ['datetime-local', '2026-11-27T09:30'],
    ['datetime-local', '2026-11-27T09:30:15'],
    ['month', '2026-11'],
    ['week', '2026-W48'],
  ])(
    'TextField の type が %s なら、その書式の defaultValue %s を書ける',
    (type, defaultValue) => {
      expect(
        issuesOf('TextField', {
          name: 'when',
          label: '日時',
          type,
          defaultValue,
        }),
      ).toStrictEqual([]);
    },
  );

  it.each([
    ['date', '2026/11/27', 'YYYY-MM-DD'],
    ['date', '2026-02-30', 'YYYY-MM-DD'],
    ['time', '9:30', 'HH:MM or HH:MM:SS'],
    [
      'datetime-local',
      '2026-11-27 09:30',
      'YYYY-MM-DDTHH:MM or YYYY-MM-DDTHH:MM:SS',
    ],
    ['month', '2026-13', 'YYYY-MM'],
    ['week', '2026-48', 'YYYY-Www'],
  ])(
    'TextField の type が %s なら、書式の違う defaultValue %s を報告する',
    (type, defaultValue, format) => {
      expect(
        issuesOf('TextField', {
          name: 'when',
          label: '日時',
          type,
          defaultValue,
        }),
      ).toStrictEqual([
        `TextField.defaultValue: Expected ${format} for type "${type}", received "${defaultValue}"`,
      ]);
    },
  );

  it('日付や時刻でない TextField の defaultValue は、書式を問わない', () => {
    expect([
      ...issuesOf('TextField', {
        name: 'note',
        label: 'メモ',
        defaultValue: '2026/11/27',
      }),
      ...issuesOf('TextField', {
        name: 'mail',
        label: 'メールアドレス',
        type: 'email',
        defaultValue: '2026/11/27',
      }),
    ]).toStrictEqual([]);
  });

  it('TextField の defaultValue の書式は、ほかの prop の誤りと一緒に報告する', () => {
    expect(
      issuesOf('TextField', {
        name: 3,
        label: '日時',
        type: 'date',
        defaultValue: '2026/11/27',
      }),
    ).toStrictEqual([
      expect.stringContaining('TextField.name'),
      'TextField.defaultValue: Expected YYYY-MM-DD for type "date", received "2026/11/27"',
    ]);
  });

  it('href には http(s) の URL と、/ 1 つで始まるパスを書ける', () => {
    expect([
      ...issuesOf('Anchor', {
        label: 'Docs',
        href: 'https://example.com/docs',
      }),
      ...issuesOf('Anchor', { label: 'Docs', href: '/docs' }),
      ...issuesOf('Anchor', { label: 'Top', href: '/' }),
    ]).toStrictEqual([]);
  });

  it.each([
    ['スキームを省いた別のサイト', '//evil.example/docs'],
    ['\\ で書いた別のサイト', '/\\evil.example/docs'],
    ['タブを挟んで // になる別のサイト', '/\t/evil.example/docs'],
    ['改行を挟んで // になる別のサイト', '/\n/evil.example/docs'],
  ])('href の %s は報告する', (_, href) => {
    expect(issuesOf('Anchor', { label: 'Docs', href })).toStrictEqual([
      'Anchor.href: Only an http:// or https:// URL, or a path starting with a single /, is allowed',
    ]);
  });

  it.each([
    ['Table', {}],
    ['DataTable', { label: '在庫' }],
  ])('%s のセルの数が列の数と違う行を、行の位置で報告する', (type, own) => {
    expect(
      issuesOf(type, {
        ...own,
        columns: [{ label: '品名' }, { label: '数' }],
        rows: [['りんご', '3'], ['みかん'], ['ぶどう', '5', '箱']],
      }),
    ).toStrictEqual([
      `${type}.rows.1: Expected 2 cells (one per column), received 1`,
      `${type}.rows.2: Expected 2 cells (one per column), received 3`,
    ]);
  });

  it('Table の行と列の食い違いは、ほかの prop の誤りと一緒に報告する', () => {
    expect(
      issuesOf('Table', {
        caption: 3,
        columns: [{ label: '品名' }, { label: '数' }],
        rows: [['みかん']],
      }),
    ).toStrictEqual([
      'Table.caption: is not text',
      'Table.rows.0: Expected 2 cells (one per column), received 1',
    ]);
  });

  it('Table の列そのものが誤っていれば、行と列は比べない', () => {
    expect(
      issuesOf('Table', {
        columns: [{ label: 3 }, { label: '数' }],
        rows: [['みかん']],
      }),
    ).toStrictEqual([expect.stringContaining('Table.columns.0.label')]);
  });

  it('Table の行と列を、後で解決しない prop どうしで確かめる', () => {
    expect(
      issuesOf(
        'Table',
        {
          caption: { $state: '/caption' },
          columns: [{ label: '品名' }, { label: '数' }],
          rows: [['みかん']],
        },
        { unresolved: ['caption'] },
      ),
    ).toStrictEqual([
      'Table.rows.0: Expected 2 cells (one per column), received 1',
    ]);
  });

  it('Table の rows を後で解決するときは、行と列を確かめない', () => {
    expect(
      issuesOf(
        'Table',
        { columns: [{ label: '品名' }], rows: { $state: '/rows' } },
        { unresolved: ['rows'] },
      ),
    ).toStrictEqual([]);
  });

  const SORT_OPTIONS = [
    { value: 'new', label: '新しい順' },
    { value: 'popular', label: '人気順' },
  ];

  it.each(['Select', 'Radio', 'RadioCard'])(
    '%s の defaultValue が選択肢の値に無ければ報告する',
    (type) => {
      expect(
        issuesOf(type, {
          name: 'sort',
          label: '並び順',
          options: SORT_OPTIONS,
          defaultValue: '人気順',
        }),
      ).toStrictEqual([
        `${type}.defaultValue: Expected the value of an option ("new" | "popular"), received "人気順"`,
      ]);
    },
  );

  it.each(['CheckboxGroup', 'CheckboxCard'])(
    '%s の defaultValue のうち、選択肢の値に無いものを位置付きで報告する',
    (type) => {
      expect(
        issuesOf(type, {
          name: 'sort',
          label: '並び順',
          options: SORT_OPTIONS,
          defaultValue: ['new', 'price'],
        }),
      ).toStrictEqual([
        `${type}.defaultValue.1: Expected the value of an option ("new" | "popular"), received "price"`,
      ]);
    },
  );

  it('選択肢の値を defaultValue に書いた欄には何も返さない', () => {
    expect([
      ...issuesOf('Select', {
        name: 'sort',
        label: '並び順',
        options: SORT_OPTIONS,
        defaultValue: 'popular',
      }),
      ...issuesOf('CheckboxGroup', {
        name: 'sort',
        label: '並び順',
        options: SORT_OPTIONS,
        defaultValue: ['new', 'popular'],
      }),
    ]).toStrictEqual([]);
  });

  it('選択肢に無い defaultValue は、ほかの prop の誤りと一緒に報告する', () => {
    expect(
      issuesOf('Select', {
        name: 'sort',
        label: 3,
        options: SORT_OPTIONS,
        defaultValue: '人気順',
      }),
    ).toStrictEqual([
      expect.stringContaining('Select.label'),
      'Select.defaultValue: Expected the value of an option ("new" | "popular"), received "人気順"',
    ]);
  });

  it('placeholder を書いた Select は、defaultValue に未選択の空文字を書ける', () => {
    expect(
      issuesOf('Select', {
        name: 'sort',
        label: '並び順',
        options: SORT_OPTIONS,
        placeholder: '選択してください',
        defaultValue: '',
      }),
    ).toStrictEqual([]);
  });

  it('placeholder を書いた Select の defaultValue が選択肢に無ければ、未選択の空文字も挙げて報告する', () => {
    expect(
      issuesOf('Select', {
        name: 'sort',
        label: '並び順',
        options: SORT_OPTIONS,
        placeholder: '選択してください',
        defaultValue: '人気順',
      }),
    ).toStrictEqual([
      'Select.defaultValue: Expected the value of an option ("" | "new" | "popular"), received "人気順"',
    ]);
  });

  it.each(['Select', 'Radio', 'RadioCard'])(
    'placeholder を書かない %s の defaultValue に、空文字は書けない',
    (type) => {
      expect(
        issuesOf(type, {
          name: 'sort',
          label: '並び順',
          options: SORT_OPTIONS,
          defaultValue: '',
        }),
      ).toStrictEqual([
        `${type}.defaultValue: Expected the value of an option ("new" | "popular"), received ""`,
      ]);
    },
  );

  it('Select の placeholder を形式が後で解決するときは、defaultValue の空文字を選択肢と比べない', () => {
    expect(
      issuesOf(
        'Select',
        {
          name: 'sort',
          label: '並び順',
          options: SORT_OPTIONS,
          placeholder: { $state: '/labels/unset' },
          defaultValue: '',
        },
        { unresolved: ['placeholder'] },
      ),
    ).toStrictEqual([]);
  });

  it('Select の placeholder を形式が後で解決するときも、選択肢に無い defaultValue は報告する', () => {
    expect(
      issuesOf(
        'Select',
        {
          name: 'sort',
          label: '並び順',
          options: SORT_OPTIONS,
          placeholder: { $state: '/labels/unset' },
          defaultValue: '人気順',
        },
        { unresolved: ['placeholder'] },
      ),
    ).toStrictEqual([
      'Select.defaultValue: Expected the value of an option ("" | "new" | "popular"), received "人気順"',
    ]);
  });

  it.each([
    'Select',
    'Radio',
    'RadioCard',
    'Combobox',
    'CheckboxGroup',
    'CheckboxCard',
    'MultiCombobox',
  ])(
    '%s の選択肢の value に空文字を書くと、未選択を表す値だと伝えて報告する',
    (type) => {
      expect(
        issuesOf(type, {
          name: 'sort',
          label: '並び順',
          options: [{ value: '', label: '選択してください' }, ...SORT_OPTIONS],
        }),
      ).toStrictEqual([
        `${type}.options.0.value: Expected a non-empty value: an empty string stands for no choice, which a Select offers with placeholder`,
      ]);
    },
  );

  it('value が空文字の選択肢があれば、defaultValue は選択肢と比べない', () => {
    expect(
      issuesOf('Radio', {
        name: 'sort',
        label: '並び順',
        options: [{ value: '', label: '選択してください' }, ...SORT_OPTIONS],
        defaultValue: '',
      }),
    ).toStrictEqual([expect.stringContaining('Radio.options.0.value')]);
  });

  it('Select の placeholder そのものが誤っていれば、defaultValue は選択肢と比べない', () => {
    expect(
      issuesOf('Select', {
        name: 'sort',
        label: '並び順',
        options: SORT_OPTIONS,
        placeholder: 3,
        defaultValue: '',
      }),
    ).toStrictEqual([expect.stringContaining('Select.placeholder')]);
  });

  it.each([
    ['Table', {}, 'label, align'],
    ['DataTable', { label: '在庫' }, 'label, align, sortable'],
  ])(
    '%s の列に書いた知らないキーを、列の位置と書けるキーを付けて報告する',
    (type, own, allowed) => {
      expect(
        issuesOf(type, {
          ...own,
          columns: [{ label: '品名' }, { label: '数', width: 80 }],
          rows: [['りんご', '3']],
        }),
      ).toStrictEqual([
        `${type}.columns.1: Unknown prop "width". Allowed props: ${allowed}.`,
      ]);
    },
  );

  it('入れ子のオブジェクトの知らないキーは、1 つずつ報告する', () => {
    expect(
      issuesOf('Accordion', {
        items: [{ title: 'Q', content: 'A', open: true, icon: 'plus' }],
      }),
    ).toStrictEqual([
      'Accordion.items.0: Unknown prop "open". Allowed props: title, content, defaultOpen.',
      'Accordion.items.0: Unknown prop "icon". Allowed props: title, content, defaultOpen.',
    ]);
  });

  it('入れ子の中の入れ子の知らないキーも、位置を付けて報告する', () => {
    expect(
      issuesOf('SideNav', {
        label: 'ドキュメント',
        groups: [
          {
            title: 'はじめに',
            links: [
              { label: '概要', href: '/' },
              { label: '導入', href: '/install', target: '_blank' },
            ],
          },
        ],
      }),
    ).toStrictEqual([
      'SideNav.groups.0.links.1: Unknown prop "target". Allowed props: label, href, current.',
    ]);
  });

  it('省ける配列の中のオブジェクトの知らないキーも報告する', () => {
    expect(
      issuesOf('ColorPicker', {
        name: 'brand',
        label: 'ブランドの色',
        swatches: [{ value: '#0ea5e9', label: '空', name: 'sky' }],
      }),
    ).toStrictEqual([
      'ColorPicker.swatches.0: Unknown prop "name". Allowed props: value, label.',
    ]);
  });

  it('RadioCard の選択肢では、説明と無効も書けるキーに挙げる', () => {
    expect(
      issuesOf('RadioCard', {
        name: 'plan',
        label: 'プラン',
        options: [{ value: 'free', label: 'Free', price: 0 }],
      }),
    ).toStrictEqual([
      'RadioCard.options.0: Unknown prop "price". Allowed props: value, label, description, disabled.',
    ]);
  });

  it('入れ子の知らないキーは、ほかの prop の誤りや最上位の知らない prop と一緒に報告する', () => {
    expect(
      issuesOf('Tabs', {
        label: 3,
        tabs: [{ label: '概要', content: '...', icon: 'info' }],
        variant: 'pill',
      }),
    ).toStrictEqual([
      'Tabs.label: is not text',
      'Tabs.tabs.0: Unknown prop "icon". Allowed props: label, content.',
      'Tabs: Unknown prop "variant". Allowed props: label, tabs.',
    ]);
  });

  it('どの項目でも、props の中に置くオブジェクトは知らないキーを受け付けず、書けるキーを挙げて報告する', () => {
    const nested = Object.entries(catalog).flatMap(([name, entry]) =>
      nestedObjectsIn(entry.props, []).map(({ path, keys }) => ({
        name,
        path,
        at: [name, ...path].join('.'),
        keys,
      })),
    );

    expect(nested.map(({ at }) => at)).toStrictEqual(
      expect.arrayContaining(['Table.columns.0', 'SideNav.groups.0.links.0']),
    );
    expect(
      nested.map(({ name, path, at }) => ({
        at,
        reported: issuesOf(name, propsWith(path, { notAProp: true })).filter(
          (issue) => issue.startsWith(`${at}: Unknown prop`),
        ),
      })),
    ).toStrictEqual(
      nested.map(({ at, keys }) => ({
        at,
        reported: [
          `${at}: Unknown prop "notAProp". Allowed props: ${keys.join(', ')}.`,
        ],
      })),
    );
  });

  it('後で解決すると言われても、知らない prop は報告する', () => {
    expect(
      issuesOf(
        'Button',
        { label: 'OK', colour: { $state: '/colour' } },
        { unresolved: ['colour'] },
      ),
    ).toStrictEqual([expect.stringContaining('Unknown prop "colour"')]);
  });
});
