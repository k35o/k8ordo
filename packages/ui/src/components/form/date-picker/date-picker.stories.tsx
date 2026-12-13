import { field } from '@k8ordo/field';
import { defineForm } from '@k8ordo/form';
import { prepareForm } from '@k8ordo/form/server';
import { useState } from 'react';
import { expect, fn, waitFor } from 'storybook/test';

import { ActionForm } from '../../../../.storybook/action-form';
import { inEnglish } from '../../../../.storybook/locales';
import {
  changeUntilFinished,
  finishChange,
} from '../../../../.storybook/pending-change';
import preview from '../../../../.storybook/preview';
import { FormControl } from '../form-control';
import { DatePicker } from './date-picker';

import styles from './date-picker.stories.module.css';

const meta = preview.meta({
  title: 'components/form/date-picker',
  component: DatePicker,
  decorators: [
    (Story) => (
      <div className={styles.frame}>
        <Story />
      </div>
    ),
  ],
  // 月名・曜日名は組み込みの文言と同じロケールで書く。テストの文言を固定するため英語で描く
  beforeEach: inEnglish,
});

// Storybook は現在時刻を 2023-01-02 に固定している
export const Default = meta.story({
  args: {
    'aria-label': '開催日',
    name: 'eventDate',
    changeAction: fn(),
  },
  play: async ({ args, canvas, userEvent }) => {
    const input = canvas.getByLabelText<HTMLInputElement>('開催日');
    const trigger = canvas.getByRole('button', {
      name: 'Choose from calendar',
    });

    await userEvent.click(trigger);
    await expect(
      await canvas.findByRole('dialog', { name: 'Choose a date' }),
    ).toBeVisible();
    // 未入力なら今日にフォーカスを置く
    await waitFor(async () => {
      await expect(
        canvas.getByRole('button', { name: 'Monday, January 2, 2023' }),
      ).toHaveFocus();
    });

    await userEvent.keyboard('{ArrowRight}{Enter}');

    await expect(input).toHaveValue('2023-01-03');
    await expect(args.changeAction).toHaveBeenCalledWith('2023-01-03');
    await waitFor(async () => {
      await expect(canvas.queryByRole('dialog')).not.toBeInTheDocument();
    });
    await expect(trigger).toHaveFocus();
  },
});

export const OpensAtTheEnteredDate = meta.story({
  args: {
    'aria-label': '開催日',
    defaultValue: '2023-03-15',
  },
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(
      canvas.getByRole('button', { name: 'Choose from calendar' }),
    );

    await expect(
      await canvas.findByRole('grid', { name: 'March 2023' }),
    ).toBeInTheDocument();
    await waitFor(async () => {
      await expect(
        canvas.getByRole('button', { name: 'Wednesday, March 15, 2023' }),
      ).toHaveFocus();
    });
    await expect(
      canvas.getByRole('gridcell', { selected: true }),
    ).toHaveTextContent('15');
  },
});

export const WithMinAndMax = meta.story({
  args: {
    'aria-label': '開催日',
    defaultValue: '2023-01-10',
    min: '2023-01-05',
    max: '2023-01-20',
  },
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(
      canvas.getByRole('button', { name: 'Choose from calendar' }),
    );

    await expect(
      await canvas.findByRole('button', {
        name: 'Saturday, January 21, 2023',
      }),
    ).toHaveAttribute('aria-disabled', 'true');
  },
});

export const Disabled = meta.story({
  args: {
    'aria-label': '開催日',
    defaultValue: '2023-01-10',
    disabled: true,
  },
  play: async ({ canvas }) => {
    await expect(canvas.getByLabelText('開催日')).toBeDisabled();
    await expect(
      canvas.getByRole('button', { name: 'Choose from calendar' }),
    ).toBeDisabled();
  },
});

export const ReadOnly = meta.story({
  args: {
    'aria-label': '開催日',
    defaultValue: '2023-01-10',
    readOnly: true,
  },
  play: async ({ canvas }) => {
    await expect(
      canvas.getByRole('button', { name: 'Choose from calendar' }),
    ).toBeDisabled();
  },
});

export const Invalid = meta.story({
  args: {
    'aria-label': '開催日',
    invalid: true,
  },
  play: async ({ canvas }) => {
    await expect(canvas.getByLabelText('開催日')).toHaveAttribute(
      'aria-invalid',
      'true',
    );
  },
});

/**
 * カレンダーで選ぶと、`changeAction` が返した Promise を待つ間もカレンダーは
 * 閉じ、欄は選んだ日を見せて `aria-busy` を立て、読み取り専用になる。
 */
export const ChangeActionPending = meta.story({
  args: {
    'aria-label': '開催日',
    changeAction: fn(changeUntilFinished),
  },
  play: async ({ args, canvas, userEvent }) => {
    const input = canvas.getByLabelText<HTMLInputElement>('開催日');
    const trigger = canvas.getByRole('button', {
      name: 'Choose from calendar',
    });

    try {
      await userEvent.click(trigger);
      await userEvent.click(
        await canvas.findByRole('button', { name: 'Friday, January 6, 2023' }),
      );
      await waitFor(async () => {
        await expect(canvas.queryByRole('dialog')).not.toBeInTheDocument();
      });
      await expect(input).toHaveValue('2023-01-06');
      await expect(input).toHaveAttribute('aria-busy', 'true');
      await expect(input).toHaveAttribute('readonly');
      await expect(trigger).toBeDisabled();
      await expect(args.changeAction).toHaveBeenCalledOnce();
      await expect(args.changeAction).toHaveBeenCalledWith('2023-01-06');
    } finally {
      finishChange();
    }
    await waitFor(async () => {
      await expect(input).not.toHaveAttribute('aria-busy');
    });
    await expect(input).not.toHaveAttribute('readonly');
    await expect(input).toHaveValue('2023-01-06');
  },
});

const ControlledRender = () => {
  const [value, setValue] = useState('');
  return (
    <div className={styles.column}>
      <DatePicker aria-label="開催日" changeAction={setValue} value={value} />
      <p data-testid="value">{value === '' ? '未入力' : value}</p>
    </div>
  );
};

export const Controlled = meta.story({
  render: () => <ControlledRender />,
  play: async ({ canvas, userEvent }) => {
    const input = canvas.getByLabelText('開催日');

    await userEvent.type(input, '2023-02-14');
    await waitFor(async () => {
      await expect(canvas.getByTestId('value')).toHaveTextContent('2023-02-14');
    });

    await userEvent.click(
      canvas.getByRole('button', { name: 'Choose from calendar' }),
    );
    await userEvent.click(
      await canvas.findByRole('button', {
        name: 'Tuesday, February 28, 2023',
      }),
    );
    await waitFor(async () => {
      await expect(canvas.getByTestId('value')).toHaveTextContent('2023-02-28');
    });
    await expect(input).toHaveValue('2023-02-28');
  },
});

const booking = defineForm({
  fields: {
    checkIn: field.date({
      required: true,
      messages: { valueMissing: '日付を入力してください' },
    }),
  },
});
const bookingFields = prepareForm(booking);

const BookingForm = () => (
  <ActionForm definition={booking} fields={bookingFields}>
    {(form) => {
      const { checkIn } = form.fields;
      return (
        <FormControl
          errorText={checkIn.error}
          label="チェックイン"
          renderInput={(props) => <DatePicker {...props} {...checkIn.props} />}
          required={checkIn.required}
        />
      );
    }}
  </ActionForm>
);

// @k8ordo/form の prepareForm を広げるだけでつながる
export const WithForm = meta.story({
  render: () => <BookingForm />,
  play: async ({ canvas, userEvent }) => {
    const input = () =>
      canvas.getByLabelText('チェックイン', {
        exact: false,
        selector: 'input',
      });

    // field.date() から導いた属性を、そのまま内側の日付入力が受ける
    await expect(input()).toHaveAttribute('name', 'checkIn');
    await expect(input()).toHaveAttribute('type', 'date');
    await expect(input()).toBeRequired();

    // カレンダーで選んだ日付も、打ち込んだのと同じくエラーを消し、変更ありにする
    await userEvent.click(input());
    await userEvent.tab();
    await expect(
      await canvas.findByText('日付を入力してください'),
    ).toBeVisible();
    await userEvent.click(
      canvas.getByRole('button', { name: 'Choose from calendar' }),
    );
    // 開くと、未入力なら今日にフォーカスがある。そのまま選ぶ
    await waitFor(() =>
      expect(document.activeElement).toHaveAttribute('aria-current', 'date'),
    );
    if (!(document.activeElement instanceof HTMLElement)) {
      throw new globalThis.Error('今日の日付にフォーカスがありません');
    }
    await userEvent.click(document.activeElement);
    // Storybook は今日を 2023-01-02 に固定している
    await expect(input()).toHaveValue('2023-01-02');
    await waitFor(() =>
      expect(
        canvas.queryByText('日付を入力してください'),
      ).not.toBeInTheDocument(),
    );
    await expect(await canvas.findByText('変更あり')).toBeVisible();
  },
});
