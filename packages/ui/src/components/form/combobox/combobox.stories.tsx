import { field } from '@k8ordo/field';
import { defineForm } from '@k8ordo/form';
import { prepareForm } from '@k8ordo/form/server';
import { clsx } from 'clsx';
import { useRef, useState } from 'react';
import type { FC } from 'react';
import { expect, fireEvent, fn, waitFor, within } from 'storybook/test';

import {
  ActionForm,
  fill,
  memo,
  MemoField,
} from '../../../../.storybook/action-form';
import {
  changeUntilFinished,
  finishChange,
} from '../../../../.storybook/pending-change';
import {
  finishPending,
  PendingForm,
} from '../../../../.storybook/pending-form';
import preview from '../../../../.storybook/preview';
import { afterRenderingUpdate } from '../../../../.storybook/rendering';
import type { Option } from '../../../types/variables';
import { FormControl } from '../form-control';
import { Combobox } from './combobox';
import type { ComboboxSearch } from './combobox';

import styles from './combobox.stories.module.css';

const PREFECTURES: readonly Option[] = [
  { value: 'hokkaido', label: '北海道' },
  { value: 'tokyo', label: '東京都' },
  { value: 'kanagawa', label: '神奈川県' },
  { value: 'aichi', label: '愛知県' },
  { value: 'kyoto', label: '京都府' },
  { value: 'osaka', label: '大阪府' },
  { value: 'fukuoka', label: '福岡県' },
];

const CITIES: readonly Option[] = [
  { value: 'sapporo', label: 'Sapporo' },
  { value: 'sendai', label: 'Sendai' },
  { value: 'saitama', label: 'Saitama' },
  { value: 'kawasaki', label: 'Kawasaki' },
  { value: 'kanazawa', label: 'Kanazawa' },
  { value: 'kagoshima', label: 'Kagoshima' },
];

// 閉じた一覧も候補の表示名を持っているので、タグは外すボタンから辿る
const tagsIn = (canvasElement: HTMLElement) =>
  within(canvasElement)
    .queryAllByRole('button', { name: 'タグを削除' })
    .map((button) => button.parentElement as HTMLElement);

// ボタンのツールチップの文言を除いた、タグの表示名
const tagLabelsIn = (canvasElement: HTMLElement) =>
  tagsIn(canvasElement).map((tag) => tag.firstChild?.textContent);

const RADIX: readonly Option[] = [
  { value: '2', label: '2進数' },
  { value: '8', label: '8進数' },
  { value: '10', label: '10進数' },
  { value: '16', label: '16進数' },
];

const meta = preview.meta({
  title: 'components/form/combobox',
  component: Combobox,
  decorators: [
    (Story) => (
      <div className={styles.frame}>
        <Story />
      </div>
    ),
  ],
  args: {
    'aria-label': '都道府県',
    options: PREFECTURES,
  },
});

export const Default = meta.story({
  args: { changeAction: fn() },
  play: async ({ args, canvas, userEvent }) => {
    const input = canvas.getByRole('combobox', { name: '都道府県' });
    await userEvent.type(input, '京');

    await expect(input).toHaveAttribute('aria-expanded', 'true');
    // 表示名の一部で絞り込む
    const options = canvas.getAllByRole('option');
    await expect(options.map((option) => option.textContent)).toStrictEqual([
      '東京都',
      '京都府',
    ]);

    await userEvent.keyboard('{ArrowDown}{ArrowDown}');
    await expect(input).toHaveAttribute(
      'aria-activedescendant',
      options[1]?.id,
    );
    await userEvent.keyboard('{Enter}');

    await expect(args.changeAction).toHaveBeenCalledWith('kyoto');
    await expect(input).toHaveValue('京都府');
    await expect(input).toHaveAttribute('aria-expanded', 'false');
  },
});

export const Keyboard = meta.story({
  args: { defaultValue: 'aichi' },
  play: async ({ canvas, userEvent }) => {
    const input = canvas.getByRole('combobox', { name: '都道府県' });
    await expect(input).toHaveValue('愛知県');

    // 開くと、いま選んでいる候補から始まる
    input.focus();
    await userEvent.keyboard('{ArrowDown}');
    await expect(
      canvas.getByRole('option', { name: '愛知県' }),
    ).toHaveAttribute('aria-selected', 'true');
    await expect(input).toHaveAttribute(
      'aria-activedescendant',
      canvas.getByRole('option', { name: '愛知県' }).id,
    );

    // Escape は一覧を閉じ、もう一度押すと打ちかけの文字を戻す
    await userEvent.type(input, 'x');
    await userEvent.keyboard('{Escape}');
    await expect(input).toHaveAttribute('aria-expanded', 'false');
    await expect(input).toHaveValue('愛知県x');
    await userEvent.keyboard('{Escape}');
    await expect(input).toHaveValue('愛知県');

    // Alt+↓ は候補に入らずに開くだけ
    await userEvent.keyboard('{Alt>}{ArrowDown}{/Alt}');
    await expect(input).toHaveAttribute('aria-expanded', 'true');
    await expect(input).not.toHaveAttribute('aria-activedescendant');
  },
});

// 日本語入力の変換を確定する Enter で、候補を選ばない
export const Composition = meta.story({
  args: { changeAction: fn() },
  play: async ({ args, canvas, userEvent }) => {
    const input = canvas.getByRole('combobox', { name: '都道府県' });
    await userEvent.type(input, '京');
    await userEvent.keyboard('{ArrowDown}');

    input.dispatchEvent(
      new KeyboardEvent('keydown', {
        key: 'Enter',
        bubbles: true,
        cancelable: true,
        isComposing: true,
      }),
    );
    await fireEvent.keyDown(input, { key: 'Enter', keyCode: 229 });

    await expect(args.changeAction).not.toHaveBeenCalled();
    await expect(input).toHaveAttribute('aria-expanded', 'true');
  },
});

// スマートフォンの仮想キーボードは、変換中でなくても keyCode を 229 にする。
// それを変換中の印とみなすのは Enter だけで、矢印キーは一覧の中を動かす
export const VirtualKeyboard = meta.story({
  play: async ({ canvas, userEvent }) => {
    const input = canvas.getByRole('combobox', { name: '都道府県' });
    await userEvent.type(input, '京');

    await fireEvent.keyDown(input, { key: 'ArrowDown', keyCode: 229 });

    await waitFor(async () => {
      await expect(input).toHaveAttribute(
        'aria-activedescendant',
        canvas.getByRole('option', { name: '東京都' }).id,
      );
    });
  },
});

// 打ちかけで離れたら選んだ候補の表示名に戻し、空にして離れたら選択を外す
export const Blur = meta.story({
  args: { defaultValue: 'osaka', changeAction: fn() },
  decorators: [
    (Story) => (
      <>
        <Story />
        <button type="button">次へ</button>
      </>
    ),
  ],
  play: async ({ args, canvas, userEvent }) => {
    const input = canvas.getByRole('combobox', { name: '都道府県' });

    await userEvent.type(input, '福');
    await userEvent.tab();
    await expect(input).toHaveValue('大阪府');
    await expect(args.changeAction).not.toHaveBeenCalled();

    await userEvent.clear(input);
    await userEvent.tab();
    await expect(input).toHaveValue('');
    await expect(args.changeAction).toHaveBeenCalledWith('');
  },
});

export const Mouse = meta.story({
  args: { changeAction: fn() },
  play: async ({ args, canvas, userEvent }) => {
    const input = canvas.getByRole('combobox', { name: '都道府県' });
    await userEvent.click(canvas.getByRole('button', { name: '候補を開く' }));
    await expect(input).toHaveAttribute('aria-expanded', 'true');
    await expect(input).toHaveFocus();

    await userEvent.click(canvas.getByRole('option', { name: '福岡県' }));

    await expect(args.changeAction).toHaveBeenCalledWith('fukuoka');
    await expect(input).toHaveValue('福岡県');
    await expect(input).toHaveFocus();
  },
});

const searched: Array<{ query: string; signal: AbortSignal }> = [];

const searchCities: ComboboxSearch = async (query, { signal }) => {
  searched.push({ query, signal });
  await new Promise((resolve) => {
    setTimeout(resolve, 50);
  });
  return CITIES.filter((city) =>
    city.label.toLowerCase().startsWith(query.toLowerCase()),
  );
};

export const AsyncSearch = meta.story({
  args: {
    'aria-label': '都市',
    options: [],
    search: searchCities,
    changeAction: fn(),
  },
  beforeEach: () => {
    searched.length = 0;
  },
  play: async ({ args, canvas, userEvent }) => {
    const input = canvas.getByRole('combobox', { name: '都市' });
    await userEvent.type(input, 'ka');

    // 打ち直すたびに前の問い合わせを打ち切る
    await expect(searched.map((call) => call.query)).toStrictEqual(['k', 'ka']);
    await expect(searched[0]?.signal.aborted).toBe(true);
    await expect(searched[1]?.signal.aborted).toBe(false);

    await waitFor(async () => {
      await expect(
        canvas.getAllByRole('option').map((option) => option.textContent),
      ).toStrictEqual(['Kawasaki', 'Kanazawa', 'Kagoshima']);
    });
    await expect(canvas.getByRole('listbox')).not.toHaveAttribute('aria-busy');

    await userEvent.keyboard('{ArrowDown}{ArrowDown}{Enter}');
    await expect(args.changeAction).toHaveBeenCalledWith('kanazawa');
    // 次の検索で一覧から消えても、選んだ候補の表示名を見せ続ける
    await expect(input).toHaveValue('Kanazawa');
  },
});

export const SearchFailed = meta.story({
  args: {
    'aria-label': '都市',
    options: [],
    search: () => Promise.reject(new Error('offline')),
  },
  play: async ({ canvas, userEvent }) => {
    await userEvent.type(canvas.getByRole('combobox', { name: '都市' }), 'sa');

    await expect(await canvas.findByRole('status')).toHaveTextContent(
      '候補を読み込めませんでした',
    );
  },
});

const ControlledCombobox = () => {
  const [prefecture, setPrefecture] = useState('tokyo');
  return (
    <div className={styles.column}>
      <Combobox
        aria-label="都道府県"
        changeAction={setPrefecture}
        options={PREFECTURES}
        value={prefecture}
      />
      <p className={styles.selection}>選んだ値: {prefecture || '（なし）'}</p>
    </div>
  );
};

export const Controlled = meta.story({
  render: () => <ControlledCombobox />,
  play: async ({ canvas, userEvent }) => {
    const input = canvas.getByRole('combobox', { name: '都道府県' });
    await expect(input).toHaveValue('東京都');

    await userEvent.clear(input);
    await userEvent.type(input, '北');
    await userEvent.keyboard('{ArrowDown}{Enter}');

    await waitFor(async () => {
      await expect(canvas.getByText('選んだ値: hokkaido')).toBeInTheDocument();
    });
    await expect(input).toHaveValue('北海道');
  },
});

const PendingRender: FC = () => (
  <PendingForm>
    <Combobox
      aria-label="都道府県"
      defaultValue="kyoto"
      name="prefecture"
      options={PREFECTURES}
    />
  </PendingForm>
);

// 送信中も欄はフォーカスを持ち続け、値は変えさせない。Enter で送ると
// 欄にフォーカスがあるまま送信中になる
export const PendingKeepsFocus = meta.story({
  render: () => <PendingRender />,
  play: async ({ canvas, userEvent }) => {
    const input = canvas.getByRole<HTMLInputElement>('combobox', {
      name: '都道府県',
    });

    try {
      input.focus();
      input.form?.requestSubmit();
      await canvas.findByText('送信中');
      await afterRenderingUpdate();

      await expect(input).toHaveFocus();
      await expect(input).toHaveAttribute('readonly');

      await userEvent.keyboard('{ArrowDown}');
      await expect(input).toHaveAttribute('aria-expanded', 'false');
      await userEvent.click(input);
      await expect(input).toHaveAttribute('aria-expanded', 'false');
      await expect(input).toHaveValue('京都府');
    } finally {
      finishPending();
    }
    await waitFor(async () => {
      await expect(input).not.toHaveAttribute('readonly');
    });
  },
});

/**
 * `changeAction` が返した Promise を待つ間、欄は選んだ候補を見せ、`aria-busy`
 * を立てて読み取り専用になり、一覧を開かない。
 */
export const ChangeActionPending = meta.story({
  args: { changeAction: fn(changeUntilFinished) },
  play: async ({ args, canvas, userEvent }) => {
    const input = canvas.getByRole('combobox', { name: '都道府県' });

    try {
      await userEvent.type(input, '京都府');
      await userEvent.keyboard('{ArrowDown}{Enter}');
      await waitFor(async () => {
        await expect(input).toHaveAttribute('aria-busy', 'true');
      });
      await expect(input).toHaveValue('京都府');
      await expect(input).toHaveAttribute('readonly');

      await userEvent.keyboard('{ArrowDown}');
      await expect(input).toHaveAttribute('aria-expanded', 'false');
      await expect(args.changeAction).toHaveBeenCalledOnce();
      await expect(args.changeAction).toHaveBeenCalledWith('kyoto');
    } finally {
      finishChange();
    }
    await waitFor(async () => {
      await expect(input).not.toHaveAttribute('aria-busy');
    });
    await expect(input).not.toHaveAttribute('readonly');
    await expect(input).toHaveValue('京都府');
  },
});

export const Disabled = meta.story({
  args: { defaultValue: 'kyoto', disabled: true },
  play: async ({ canvas }) => {
    await expect(
      canvas.getByRole('combobox', { name: '都道府県' }),
    ).toBeDisabled();
  },
});

export const Invalid = meta.story({
  args: { invalid: true },
  play: async ({ canvas }) => {
    await expect(
      canvas.getByRole('combobox', { name: '都道府県' }),
    ).toHaveAttribute('aria-invalid', 'true');
  },
});

const address = defineForm({
  fields: {
    prefecture: field.enum(
      ['hokkaido', 'tokyo', 'kanagawa', 'aichi', 'kyoto', 'osaka', 'fukuoka'],
      {
        required: true,
        messages: { valueMissing: '都道府県を選んでください' },
      },
    ),
  },
});
const addressFields = prepareForm(address);
const received = fn();

const AddressForm = () => (
  <ActionForm definition={address} fields={addressFields} onReceive={received}>
    {(form) => {
      const { prefecture } = form.fields;
      return (
        <FormControl
          errorText={prefecture.error}
          label="都道府県"
          renderInput={(props) => (
            <Combobox {...props} {...prefecture.props} options={PREFECTURES} />
          )}
          required={prefecture.required}
        />
      );
    }}
  </ActionForm>
);

// @k8ordo/form の prepareForm を広げるだけでつながる
export const WithForm = meta.story({
  render: () => <AddressForm />,
  play: async ({ canvas, userEvent }) => {
    const combobox = () => canvas.getByRole<HTMLInputElement>('combobox');
    const choose = async (label: string) => {
      await userEvent.click(combobox());
      await userEvent.click(canvas.getByRole('option', { name: label }));
    };
    const submit = () =>
      userEvent.click(canvas.getByRole('button', { name: '送信' }));

    // 選ばずに送ると宣言した文言を出し、見えている欄へフォーカスを移す
    await submit();
    await expect(
      await canvas.findByText('都道府県を選んでください'),
    ).toBeVisible();
    await waitFor(() => expect(combobox()).toHaveFocus());

    // 導かれた属性を、type を抜かずにそのまま受け、選んだ値を name で送る
    await choose('大阪府');
    await submit();
    await waitFor(() =>
      expect(received).toHaveBeenLastCalledWith({ prefecture: 'osaka' }),
    );
    // 名前を持つのは送るための要素で、見えている欄ではない
    await expect(combobox()).not.toHaveAttribute('name');

    // 選択の変化をフォームが知り、reset で既定の値と表示名に戻る。送った値は
    // form の state に返り、次の既定値になる
    await expect(combobox()).toHaveValue('大阪府');
    await expect(await canvas.findByText('変更なし')).toBeVisible();
    await choose('東京都');
    await expect(await canvas.findByText('変更あり')).toBeVisible();
    await userEvent.click(canvas.getByRole('button', { name: 'リセット' }));
    await expect(await canvas.findByText('変更なし')).toBeVisible();
    await waitFor(() => expect(combobox()).toHaveValue('大阪府'));
  },
});

// 矢印キーは一覧の中を動かすもので、打った文字の中のキャレットは動かさない。
// キャレットを行頭・行末へ送るのはキーの既定の動作なので、それを止めているかを見る
export const ArrowKeysKeepTheCaret = meta.story({
  play: async ({ canvas, userEvent }) => {
    await userEvent.type(
      canvas.getByRole('combobox', { name: '都道府県' }),
      '県',
    );
    const prevented: boolean[] = [];
    const record = (event: KeyboardEvent) => {
      prevented.push(event.defaultPrevented);
    };

    window.addEventListener('keydown', record);
    try {
      await userEvent.keyboard('{ArrowDown}{ArrowUp}');
    } finally {
      window.removeEventListener('keydown', record);
    }

    await expect(prevented).toStrictEqual([true, true]);
  },
});

// 候補の id は値から作らない。id は空白を含められず、空白で区切って読む
// 支援技術には、aria-activedescendant の指す候補が見つからない
export const ValuesWithSpaces = meta.story({
  args: {
    'aria-label': '都市',
    options: [
      { value: 'new york', label: 'New York' },
      { value: 'los angeles', label: 'Los Angeles' },
    ],
  },
  play: async ({ canvas, userEvent }) => {
    const input = canvas.getByRole('combobox', { name: '都市' });
    await userEvent.click(input);
    await userEvent.keyboard('{ArrowDown}');

    const option = canvas.getByRole('option', { name: 'New York' });
    await expect(option.id).not.toMatch(/\s/u);
    await expect(input).toHaveAttribute('aria-activedescendant', option.id);
  },
});

const RefRender = () => {
  const ref = useRef<HTMLInputElement>(null);

  return (
    <div className={styles.column}>
      <Combobox aria-label="都道府県" options={PREFECTURES} ref={ref} />
      <p data-testid="outside">枠外</p>
      <button
        onClick={() => {
          ref.current?.focus();
        }}
        type="button"
      >
        focus
      </button>
    </div>
  );
};

// ref は combobox の input に届く。欄の外を押すと一覧は閉じる
export const ForwardsRef = meta.story({
  render: () => <RefRender />,
  play: async ({ canvas, userEvent }) => {
    const input = canvas.getByRole('combobox', { name: '都道府県' });
    await userEvent.click(input);
    await expect(input).toHaveAttribute('aria-expanded', 'true');

    await userEvent.click(canvas.getByTestId('outside'));
    await expect(input).toHaveAttribute('aria-expanded', 'false');

    await userEvent.click(canvas.getByRole('button', { name: 'focus' }));
    await expect(input).toHaveFocus();
  },
});

// 縦書きの中で開くと、候補リストの幅を欄の高さに合わせる
export const VerticalWritingMode = meta.story({
  parameters: { vrt: { skip: true } },
  decorators: [
    (Story) => (
      <div className={clsx('writing-v', styles.verticalFrame)}>
        <Story />
      </div>
    ),
  ],
  play: async ({ canvas, userEvent }) => {
    await userEvent.type(canvas.getByRole('combobox'), '京');
    const popup = canvas.getByRole('listbox').parentElement;
    const anchor = popup?.parentElement;
    await waitFor(() => {
      expect(popup?.getBoundingClientRect().height).toBeCloseTo(
        anchor?.getBoundingClientRect().height ?? 0,
      );
    });
  },
});

/**
 * `multiple` は候補をいくつでも選べ、選んだ候補をタグで見せる。選んである候補を
 * もう一度選ぶと外す。値と `changeAction` の引数は配列になる。
 */
export const Multiple = meta.story({
  args: {
    'aria-label': '進数',
    options: RADIX,
    multiple: true,
    changeAction: fn(),
  },
  play: async ({ args, canvas, canvasElement, userEvent }) => {
    const input = canvas.getByRole('combobox', { name: '進数' });
    await userEvent.click(input);
    await expect(canvas.getByRole('listbox')).toHaveAttribute(
      'aria-multiselectable',
      'true',
    );

    await userEvent.keyboard('{ArrowDown}{ArrowDown}{Enter}');
    await expect(args.changeAction).toHaveBeenLastCalledWith(['8']);
    await expect(input).toHaveValue('');
    await expect(input).toHaveAttribute('aria-expanded', 'false');

    // 絞り込んで選ぶと、選んだ順に足す
    await userEvent.type(input, '16');
    await userEvent.keyboard('{ArrowDown}{Enter}');
    await expect(args.changeAction).toHaveBeenLastCalledWith(['8', '16']);
    await expect(input).toHaveValue('');
    await expect(tagLabelsIn(canvasElement)).toStrictEqual(['8進数', '16進数']);

    // 開き直すと、選んである候補はどれも aria-selected になり、選ぶと外れる
    await userEvent.click(input);
    await expect(
      canvas
        .getAllByRole('option', { selected: true })
        .map((option) => option.textContent),
    ).toStrictEqual(['8進数', '16進数']);
    await userEvent.click(canvas.getByRole('option', { name: '8進数' }));
    await expect(args.changeAction).toHaveBeenLastCalledWith(['16']);
  },
});

/**
 * タグのボタンで 1 つ、末尾のボタンですべてを外す。空の欄で Backspace を押すと
 * 最後のタグを外す。押したボタンは消えるので、フォーカスは欄へ戻る。
 */
export const MultipleRemove = meta.story({
  args: {
    'aria-label': '進数',
    options: RADIX,
    multiple: true,
    defaultValue: ['2', '8', '16'],
    changeAction: fn(),
  },
  play: async ({ args, canvas, userEvent }) => {
    const input = canvas.getByRole('combobox', { name: '進数' });

    await userEvent.click(
      canvas.getAllByRole('button', { name: 'タグを削除' })[1] as HTMLElement,
    );
    await expect(args.changeAction).toHaveBeenLastCalledWith(['2', '16']);
    await expect(input).toHaveFocus();

    await userEvent.keyboard('{Backspace}');
    await expect(args.changeAction).toHaveBeenLastCalledWith(['2']);

    // 打ちかけの文字があるあいだの Backspace は文字を消すだけ
    await userEvent.keyboard('1{Backspace}');
    await expect(args.changeAction).toHaveBeenCalledTimes(2);

    await userEvent.click(canvas.getByRole('button', { name: 'すべて削除' }));
    await expect(args.changeAction).toHaveBeenLastCalledWith([]);
    await expect(input).toHaveFocus();
    await expect(
      canvas.queryByRole('button', { name: 'すべて削除' }),
    ).not.toBeInTheDocument();
  },
});

const searchCitiesAtOnce: ComboboxSearch = (query) =>
  Promise.resolve(
    CITIES.filter((city) =>
      city.label.toLowerCase().startsWith(query.toLowerCase()),
    ),
  );

// search で見つけて選んだ候補は、次の検索で一覧から消えてもタグに表示名を見せる
export const MultipleSearch = meta.story({
  args: {
    'aria-label': '都市',
    options: [],
    multiple: true,
    search: searchCitiesAtOnce,
  },
  play: async ({ canvas, canvasElement, userEvent }) => {
    const input = canvas.getByRole('combobox', { name: '都市' });
    await userEvent.type(input, 'sap');
    await userEvent.click(
      await canvas.findByRole('option', { name: 'Sapporo' }),
    );
    await userEvent.type(input, 'kag');
    await userEvent.click(
      await canvas.findByRole('option', { name: 'Kagoshima' }),
    );

    await expect(tagLabelsIn(canvasElement)).toStrictEqual([
      'Sapporo',
      'Kagoshima',
    ]);
  },
});

/**
 * `changeAction` が返した Promise を待つ間、足したタグを見せ、欄は
 * `aria-busy` を立てて読み取り専用になる。
 */
export const MultipleChangeActionPending = meta.story({
  args: {
    'aria-label': '進数',
    options: RADIX,
    multiple: true,
    changeAction: fn(changeUntilFinished),
  },
  play: async ({ args, canvas, canvasElement, userEvent }) => {
    const input = canvas.getByRole('combobox', { name: '進数' });

    try {
      await userEvent.click(input);
      await userEvent.keyboard('{ArrowDown}{Enter}');
      await waitFor(async () => {
        await expect(input).toHaveAttribute('aria-busy', 'true');
      });
      await expect(tagLabelsIn(canvasElement)).toStrictEqual(['2進数']);
      await expect(input).toHaveAttribute('readonly');

      await userEvent.keyboard('{Backspace}');
      await expect(args.changeAction).toHaveBeenCalledOnce();
      await expect(args.changeAction).toHaveBeenCalledWith(['2']);
    } finally {
      finishChange();
    }
    await waitFor(async () => {
      await expect(input).not.toHaveAttribute('aria-busy');
    });
    await expect(input).not.toHaveAttribute('readonly');
  },
});

// 無効の枠（bg-mute）の中でも、選んだ値のタグが枠の地に溶けない
export const MultipleDisabled = meta.story({
  args: {
    'aria-label': '進数',
    options: RADIX,
    multiple: true,
    defaultValue: ['16'],
    disabled: true,
  },
  play: async ({ canvas, canvasElement }) => {
    await expect(canvas.getByRole('combobox', { name: '進数' })).toBeDisabled();
    await expect(
      canvas.getByRole('button', { name: 'タグを削除' }),
    ).toBeDisabled();
    const [tag] = tagsIn(canvasElement);
    // 値を運ぶ隠した select の親が Combobox の枠
    const box = canvasElement.querySelector('select')?.parentElement;
    await expect(getComputedStyle(tag as Element).backgroundColor).not.toBe(
      getComputedStyle(box as Element).backgroundColor,
    );
  },
});

// 回帰: タグの行が縮まないと「すべて削除」が枠の外へ押し出される
export const MultipleNarrow = meta.story({
  args: {
    'aria-label': 'ドキュメント',
    multiple: true,
    defaultValue: ['chrome'],
    options: [
      { value: 'chrome', label: 'Chrome for Developers' },
      { value: 'web-dev', label: 'web.dev' },
      { value: 'mdn', label: 'MDN Web Docs' },
    ],
  },
  decorators: [
    (Story) => (
      <div className={styles.narrow}>
        <Story />
      </div>
    ),
  ],
  play: async ({ canvas, canvasElement }) => {
    const box = canvasElement.querySelector('select')?.parentElement;
    const clearAll = canvas.getByRole('button', { name: 'すべて削除' });
    await expect(clearAll.getBoundingClientRect().right).toBeLessThanOrEqual(
      (box as Element).getBoundingClientRect().right + 1,
    );
  },
});

const MultiplePendingRender: FC = () => (
  <PendingForm>
    <Combobox
      aria-label="基数"
      defaultValue={['2']}
      multiple
      name="radix"
      options={RADIX}
    />
  </PendingForm>
);

// 送信中は Backspace でもボタンでもタグを外させない
export const MultiplePendingKeepsFocus = meta.story({
  render: () => <MultiplePendingRender />,
  play: async ({ canvas, canvasElement, userEvent }) => {
    const input = canvas.getByRole<HTMLInputElement>('combobox', {
      name: '基数',
    });

    try {
      input.focus();
      input.form?.requestSubmit();
      await canvas.findByText('送信中');
      await afterRenderingUpdate();

      await expect(input).toHaveFocus();
      await expect(input).toHaveAttribute('readonly');

      await userEvent.keyboard('{Backspace}');
      await expect(tagLabelsIn(canvasElement)).toStrictEqual(['2進数']);
      await expect(
        canvas.getByRole('button', { name: 'タグを削除' }),
      ).toBeDisabled();
    } finally {
      finishPending();
    }
    await waitFor(async () => {
      await expect(input).not.toHaveAttribute('readonly');
    });
  },
});

const favorites = defineForm({
  fields: {
    tags: field.list(field.enum(['react', 'vue', 'svelte']), {
      min: 1,
      messages: { tooFew: '1つ以上選んでください' },
    }),
    memo,
  },
});
const favoritesFields = prepareForm(favorites);
const receivedTags = fn();
const TAGS: readonly Option[] = [
  { value: 'react', label: 'React' },
  { value: 'vue', label: 'Vue' },
  { value: 'svelte', label: 'Svelte' },
];

const FavoritesForm = () => (
  <ActionForm
    definition={favorites}
    fields={favoritesFields}
    onReceive={receivedTags}
  >
    {(form) => {
      const { tags } = form.fields;
      return (
        <>
          <FormControl
            errorText={tags.error}
            label="好きなもの"
            renderInput={(props) => (
              <Combobox {...props} {...tags.props} multiple options={TAGS} />
            )}
            required={tags.required}
          />
          <MemoField field={form.fields.memo} />
        </>
      );
    }}
  </ActionForm>
);

// @k8ordo/form の list の prepareForm を広げ、multiple を足すだけでつながる
export const MultipleWithForm = meta.story({
  render: () => <FavoritesForm />,
  play: async ({ canvas, userEvent }) => {
    const combobox = () => canvas.getByRole('combobox');
    const choose = async (label: string) => {
      await userEvent.click(combobox());
      await userEvent.click(canvas.getByRole('option', { name: label }));
    };
    const memoField = () => canvas.getByLabelText('メモ', { exact: false });
    const submit = () =>
      userEvent.click(canvas.getByRole('button', { name: '送信' }));
    const reset = () =>
      userEvent.click(canvas.getByRole('button', { name: 'リセット' }));

    // reset で、選ばずに打ちかけた文字を消し、候補の一覧も閉じる
    await userEvent.type(combobox(), 'Re');
    await expect(combobox()).toHaveAttribute('aria-expanded', 'true');
    await reset();
    await expect(combobox()).toHaveValue('');
    await expect(combobox()).toHaveAttribute('aria-expanded', 'false');

    // 何も選ばずに送ると min: 1 に添えた文言を出し、入力欄へフォーカスを移す
    await fill(userEvent, memoField(), 'よろしく');
    await submit();
    await expect(
      await canvas.findByText('1つ以上選んでください'),
    ).toBeVisible();
    await waitFor(() => expect(combobox()).toHaveFocus());

    // 選択の変化を form が知り、エラーの解除と isDirty に届く
    await reset();
    await expect(await canvas.findByText('変更なし')).toBeVisible();
    await choose('Svelte');
    await expect(await canvas.findByText('変更あり')).toBeVisible();

    // 選んだ値を配列で送る
    await reset();
    await choose('Vue');
    await choose('React');
    await fill(userEvent, memoField(), 'よろしく');
    await submit();
    await waitFor(() =>
      expect(receivedTags).toHaveBeenLastCalledWith({
        tags: ['vue', 'react'],
        memo: 'よろしく',
      }),
    );
  },
});

// 送った値は次の既定値として残る。MultipleWithForm の終わりの選択を引き継がない
// よう、何も選んでいない状態から別に始める
export const MultipleWithFormRedrawsOnFailure = meta.story({
  render: () => <FavoritesForm />,
  play: async ({ canvas, userEvent }) => {
    const choose = async (label: string) => {
      await userEvent.click(canvas.getByRole('combobox'));
      await userEvent.click(canvas.getByRole('option', { name: label }));
    };
    const memoField = () => canvas.getByLabelText('メモ', { exact: false });
    const submit = () =>
      userEvent.click(canvas.getByRole('button', { name: '送信' }));

    // 送信に失敗しても選択を描き直し、reset で既定値に戻る
    await choose('Vue');
    await fill(userEvent, memoField(), '却下');
    await submit();
    await expect(await canvas.findByText('却下されました')).toBeVisible();
    await expect(
      canvas.getByRole('button', { name: 'タグを削除' }),
    ).toBeInTheDocument();

    await choose('React');
    await userEvent.click(canvas.getByRole('button', { name: 'リセット' }));
    await expect(await canvas.findByText('変更なし')).toBeVisible();
    await fill(userEvent, memoField(), 'よろしく');
    await submit();
    await waitFor(() =>
      expect(receivedTags).toHaveBeenLastCalledWith({
        tags: ['vue'],
        memo: 'よろしく',
      }),
    );
  },
});
