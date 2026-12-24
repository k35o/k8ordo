import { describe, expect, it } from 'vite-plus/test';

import { screenIssues, screenMessages } from './screen';
import type { ScreenInput, ScreenStep } from './screen';

const form: ScreenInput = {
  components: [
    { id: 'root', component: 'Stack', children: ['nickname', 'save'] },
    {
      id: 'nickname',
      component: 'TextField',
      name: 'nickname',
      label: 'ニックネーム',
      defaultValue: { '@path': '/nickname' },
    },
    {
      id: 'save',
      component: 'Button',
      label: '保存',
      press: {
        event: {
          name: 'save',
          context: { nickname: { '@path': '/nickname' } },
        },
      },
    },
  ],
  dataModel: { nickname: '' },
};

const shown: ScreenStep = { kind: 'show', screen: 'profile', input: form };

const order = (quantity: unknown): ScreenStep => ({
  kind: 'show',
  screen: 'order',
  input: {
    components: [
      { id: 'root', component: 'Stack', children: ['quantity'] },
      {
        id: 'quantity',
        component: 'NumberField',
        name: 'quantity',
        label: '数量',
        defaultValue: { '@path': '/quantity' },
      },
    ],
    dataModel: { quantity },
  },
});

const kindsOf = (step: ScreenStep) =>
  screenMessages(step).map((message) =>
    Object.keys(message).filter((key) => key !== 'version'),
  );

describe('screenMessages', () => {
  it('画面を出すときは、作る、値を置く、部品を並べる の 3 通にする', () => {
    expect(kindsOf(shown)).toStrictEqual([
      ['createSurface'],
      ['updateDataModel'],
      ['updateComponents'],
    ]);
  });

  it('画面を変えるときは、部品を 1 通に、値は JSON pointer ごとに 1 通ずつにする', () => {
    const update: ScreenStep = {
      kind: 'update',
      screen: 'profile',
      input: {
        components: [
          {
            id: 'done',
            component: 'Alert',
            tone: 'success',
            message: '保存しました',
          },
        ],
        values: { '/saved': true, '/count': 1 },
      },
    };

    expect(screenMessages(update)).toStrictEqual([
      {
        version: '1.0',
        updateComponents: {
          surfaceId: 'profile',
          components: [
            {
              id: 'done',
              component: 'Alert',
              tone: 'success',
              message: '保存しました',
            },
          ],
        },
      },
      {
        version: '1.0',
        updateDataModel: { surfaceId: 'profile', path: '/saved', value: true },
      },
      {
        version: '1.0',
        updateDataModel: { surfaceId: 'profile', path: '/count', value: 1 },
      },
    ]);
  });
});

describe('screenIssues', () => {
  it('カタログに合う画面には何も言わない', () => {
    expect(screenIssues(shown)).toStrictEqual([]);
  });

  it('カタログに無い部品を挙げる', () => {
    expect(
      screenIssues({
        kind: 'show',
        screen: 'chart',
        input: {
          components: [
            { id: 'root', component: 'Stack', children: ['chart'] },
            { id: 'chart', component: 'PieChart' },
          ],
        },
      }),
    ).toContain('[chart] PieChart is not in the catalog.');
  });

  it('root の無い画面を咎める', () => {
    expect(
      screenIssues({
        kind: 'show',
        screen: 'empty',
        input: {
          components: [{ id: 'main', component: 'Stack', children: [] }],
        },
      }),
    ).toContain('No component has the id "root".');
  });

  it('部品の props がカタログのスキーマに合わなければ、A2UI の言葉で返す', () => {
    const issues = screenIssues({
      kind: 'show',
      screen: 'button',
      input: { components: [{ id: 'root', component: 'Button', label: 3 }] },
    });

    expect(issues).toHaveLength(1);
    expect(issues[0]).toMatch(/^VALIDATION_FAILED: .*Button/);
  });

  it('入れ子のオブジェクトに書いた知らないキーも、A2UI の言葉で返す', () => {
    const issues = screenIssues({
      kind: 'show',
      screen: 'table',
      input: {
        components: [
          {
            id: 'root',
            component: 'Table',
            columns: [{ label: '品目', width: 120 }],
            rows: [['みかん']],
          },
        ],
      },
    });

    expect(issues).toHaveLength(1);
    expect(issues[0]).toMatch(/^VALIDATION_FAILED: .*columns\.0.*'width'/);
  });

  it('value が空文字の選択肢も、A2UI の言葉で返す', () => {
    const issues = screenIssues({
      kind: 'show',
      screen: 'plan',
      input: {
        components: [
          {
            id: 'root',
            component: 'Select',
            name: 'plan',
            label: 'プラン',
            options: [
              { value: '', label: '選択してください' },
              { value: 'free', label: '無料' },
            ],
          },
        ],
      },
    });

    expect(issues).toHaveLength(1);
    expect(issues[0]).toMatch(/^VALIDATION_FAILED: .*options\.0\.value/);
  });

  it('JSON Schema が通しても、描くときに外す部品は catalog の検査で返す', () => {
    expect(
      screenIssues({
        kind: 'show',
        screen: 'table',
        input: {
          components: [
            {
              id: 'root',
              component: 'Table',
              columns: [{ label: '品目' }, { label: '数' }],
              rows: [['みかん']],
            },
          ],
        },
      }),
    ).toStrictEqual([
      '[root] Table.rows.0: Expected 2 cells (one per column), received 1',
    ]);
  });

  it('@path で結んだ値は、描く前の形のまま catalog の検査を通す', () => {
    expect(screenIssues(shown)).toStrictEqual([]);
  });

  it('データモデルの最初の値が、結んだ入力欄の受け取る型でなければ、位置を付けて返す', () => {
    expect(screenIssues(order('2'))).toStrictEqual([
      '[quantity] NumberField.defaultValue: is not a number (the value the data model holds at "/quantity")',
    ]);
  });

  it('データモデルの最初の値が、結んだ入力欄の受け取る型なら何も言わない', () => {
    expect(screenIssues(order(2))).toStrictEqual([]);
  });

  it('変更で置いた値も、前に出した画面で結ばれている入力欄の型で確かめる', () => {
    expect(
      screenIssues(
        {
          kind: 'update',
          screen: 'order',
          input: { values: { '/quantity': '3' } },
        },
        [order(2)],
      ),
    ).toStrictEqual([
      '[quantity] NumberField.defaultValue: is not a number (the value the data model holds at "/quantity")',
    ]);
  });

  describe('画面から外した入力欄', () => {
    const quantity = {
      id: 'quantity',
      component: 'NumberField',
      name: 'quantity',
      label: '数量',
      defaultValue: { '@path': '/qty' },
    };
    const note = {
      id: 'note',
      component: 'TextField',
      name: 'note',
      label: 'メモ',
      defaultValue: { '@path': '/qty' },
    };
    const ordered: ScreenStep = {
      kind: 'show',
      screen: 'order',
      input: {
        components: [
          { id: 'root', component: 'Stack', children: ['quantity'] },
          quantity,
        ],
        dataModel: { qty: 2 },
      },
    };
    const showing = (children: string[]): ScreenStep => ({
      kind: 'update',
      screen: 'order',
      input: {
        components: [{ id: 'root', component: 'Stack', children }, note],
        values: { '/qty': 'abc' },
      },
    });

    it('外した入力欄は、データモデルの値の型を確かめない', () => {
      expect(screenIssues(showing(['note']), [ordered])).toStrictEqual([]);
    });

    it('画面に残した入力欄は、同じ変更でも値の型を確かめる', () => {
      expect(
        screenIssues(showing(['quantity', 'note']), [ordered]),
      ).toStrictEqual([
        '[quantity] NumberField.defaultValue: is not a number (the value the data model holds at "/qty")',
      ]);
    });
  });

  it('テンプレートで並べる入力欄も、データモデルの値の型を確かめる', () => {
    expect(
      screenIssues({
        kind: 'show',
        screen: 'items',
        input: {
          components: [
            {
              id: 'root',
              component: 'Stack',
              children: { componentId: 'quantity', path: '/items' },
            },
            {
              id: 'quantity',
              component: 'NumberField',
              name: 'quantity',
              label: '数量',
              defaultValue: { '@path': '/quantity' },
            },
          ],
          dataModel: { items: [{}], quantity: '2' },
        },
      }),
    ).toStrictEqual([
      '[quantity] NumberField.defaultValue: is not a number (the value the data model holds at "/quantity")',
    ]);
  });

  it('前に出した画面への変更は、その画面の上で確かめる', () => {
    const update: ScreenStep = {
      kind: 'update',
      screen: 'profile',
      input: {
        components: [
          { id: 'root', component: 'Stack', children: ['nickname', 'done'] },
          {
            id: 'done',
            component: 'Alert',
            tone: 'success',
            message: '保存しました',
          },
        ],
      },
    };

    expect(screenIssues(update, [shown])).toStrictEqual([]);
  });

  it('出していない画面への変更を咎める', () => {
    expect(
      screenIssues(
        { kind: 'update', screen: 'settings', input: { values: { '/a': 1 } } },
        [shown],
      ),
    ).toStrictEqual(['There is no screen "settings".']);
  });

  it('変更で書いた部品も、カタログのスキーマで確かめる', () => {
    const issues = screenIssues(
      {
        kind: 'update',
        screen: 'profile',
        input: { components: [{ id: 'save', component: 'Button', label: 3 }] },
      },
      [shown],
    );

    expect(issues).toHaveLength(1);
    expect(issues[0]).toMatch(/^VALIDATION_FAILED: .*Button/);
  });
});
