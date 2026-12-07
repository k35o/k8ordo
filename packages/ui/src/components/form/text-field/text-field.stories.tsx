import { field } from '@k8ordo/field';
import { defineForm } from '@k8ordo/form';
import { prepareForm } from '@k8ordo/form/server';
import { useRef } from 'react';
import { expect, fn, waitFor } from 'storybook/test';

import {
  ActionForm,
  fill,
  memo,
  MemoField,
} from '../../../../.storybook/action-form';
import preview from '../../../../.storybook/preview';
import { tokenColor } from '../../../../.storybook/tokens';
import { FormControl } from '../form-control';
import { TextField } from './text-field';

import styles from './text-field.stories.module.css';

const meta = preview.meta({
  title: 'components/form/text-field',
  component: TextField,
  args: {
    id: 'textfield',
    'aria-label': '名前',
    'aria-describedby': 'textfield-feedback',
  },
});

export const Default = meta.story({
  args: {
    disabled: false,
    invalid: false,
    required: false,
  },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('textbox')).toHaveAttribute('type', 'text');
  },
});

export const Email = meta.story({
  args: {
    disabled: false,
    invalid: false,
    required: false,
    type: 'email',
    placeholder: 'mail@example.com',
  },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('textbox')).toHaveAttribute('type', 'email');
  },
});

const RefRender = () => {
  const ref = useRef<HTMLInputElement>(null);

  return (
    <div className={styles.column}>
      <TextField aria-label="名前" id="text-field-ref" ref={ref} />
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

export const ForwardsRef = meta.story({
  render: () => <RefRender />,
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole('button', { name: 'focus' }));

    await expect(canvas.getByRole('textbox')).toHaveFocus();
  },
});

export const Placeholder = meta.story({
  args: {
    disabled: false,
    invalid: false,
    required: false,
    placeholder: 'ID',
  },
});

export const Invalid = meta.story({
  args: {
    disabled: false,
    invalid: true,
    required: false,
  },
});

// フォーカスの輪が付いても、不正な値の枠線は消えない
export const InvalidWhileFocused = meta.story({
  args: {
    disabled: false,
    invalid: true,
    required: false,
  },
  play: async ({ canvas }) => {
    const textField = canvas.getByRole('textbox');
    textField.focus();

    await expect(textField).toHaveFocus();
    await expect(getComputedStyle(textField).borderColor).toBe(
      tokenColor('--color-border-error'),
    );
  },
});

export const Disabled = meta.story({
  args: {
    disabled: true,
    invalid: false,
    required: false,
  },
});

// @k8ordo/form が field.date() から導く type="date" のように、日付・時刻の入力も描く
export const DateInput = meta.story({
  args: {
    type: 'date',
  },
  play: async ({ canvasElement }) => {
    await expect(canvasElement.querySelector('input')).toHaveAttribute(
      'type',
      'date',
    );
  },
});

const DATE_AND_TIME_TYPES = [
  'date',
  'time',
  'datetime-local',
  'month',
  'week',
] as const;

export const DateAndTimeAlignDigits = meta.story({
  render: () => (
    <div className={styles.column}>
      <TextField aria-label="text" />
      {DATE_AND_TIME_TYPES.map((type) => (
        <TextField aria-label={type} key={type} type={type} />
      ))}
    </div>
  ),
  play: async ({ canvas }) => {
    await expect(
      getComputedStyle(canvas.getByLabelText('text')).fontVariantNumeric,
    ).toBe('normal');
    await Promise.all(
      DATE_AND_TIME_TYPES.map(async (type) => {
        await expect(
          getComputedStyle(canvas.getByLabelText(type)).fontVariantNumeric,
        ).toBe('tabular-nums');
      }),
    );
  },
});

const profile = defineForm({
  fields: {
    title: field.string({
      required: true,
      messages: { valueMissing: 'タイトルを入力してください' },
    }),
    email: field.email({
      required: true,
      messages: { typeMismatch: 'メールアドレスの形式で入力してください' },
    }),
    birthday: field.date({
      required: true,
      messages: { valueMissing: '日付を入力してください' },
    }),
    memo,
  },
});
const profileFields = prepareForm(profile);
const received = fn();

const ProfileForm = () => (
  <ActionForm definition={profile} fields={profileFields} onReceive={received}>
    {(form) => {
      const { title, email, birthday } = form.fields;
      return (
        <>
          <FormControl
            errorText={title.error}
            label="タイトル"
            renderInput={(props) => <TextField {...props} {...title.props} />}
            required={title.required}
          />
          <FormControl
            errorText={email.error}
            label="メール"
            renderInput={(props) => <TextField {...props} {...email.props} />}
            required={email.required}
          />
          <FormControl
            errorText={birthday.error}
            label="誕生日"
            renderInput={(props) => (
              <TextField {...props} {...birthday.props} />
            )}
            required={birthday.required}
          />
          <MemoField field={form.fields.memo} />
        </>
      );
    }}
  </ActionForm>
);

// @k8ordo/form の prepareForm を広げるだけでつながる
export const WithForm = meta.story({
  render: () => <ProfileForm />,
  play: async ({ canvas, userEvent }) => {
    // FormControl のラベルの文字は必須の印まで含むので、前方で引く
    const input = (label: string) =>
      canvas.getByLabelText(label, { exact: false });
    const submit = () =>
      userEvent.click(canvas.getByRole('button', { name: '送信' }));

    // 導かれた type をそのまま描き、field.date() は日付の入力になる
    await expect(input('メール')).toHaveAttribute('type', 'email');
    await expect(input('誕生日')).toHaveAttribute('type', 'date');

    // 空のまま離れると宣言した文言を出し、入力すると消える
    await userEvent.click(input('タイトル'));
    await userEvent.tab();
    await expect(
      await canvas.findByText('タイトルを入力してください'),
    ).toBeVisible();
    await userEvent.type(input('タイトル'), 'a');
    await waitFor(() =>
      expect(
        canvas.queryByText('タイトルを入力してください'),
      ).not.toBeInTheDocument(),
    );

    // reset で描画時の値に戻り、isDirty も下りる
    await expect(await canvas.findByText('変更あり')).toBeVisible();
    await userEvent.click(canvas.getByRole('button', { name: 'リセット' }));
    await expect(input('タイトル')).toHaveValue('');
    await expect(await canvas.findByText('変更なし')).toBeVisible();

    // すべて満たして送ると値が届く
    await fill(userEvent, input('タイトル'), '秋の予定');
    await fill(userEvent, input('メール'), 'me@example.com');
    await fill(userEvent, input('誕生日'), '2026-09-25');
    await submit();
    await waitFor(() =>
      expect(received).toHaveBeenLastCalledWith({
        title: '秋の予定',
        email: 'me@example.com',
        birthday: '2026-09-25',
        memo: '',
      }),
    );

    // 送信に失敗したら入力を描き直し、最初に失敗した欄へフォーカスを移す
    await fill(userEvent, input('タイトル'), '秋の予定');
    await fill(userEvent, input('メール'), 'me@example.com');
    await fill(userEvent, input('誕生日'), '2026-09-25');
    await fill(userEvent, input('メモ'), '却下');
    await submit();
    await expect(await canvas.findByText('却下されました')).toBeVisible();
    await waitFor(() => expect(input('メモ')).toHaveFocus());
    await expect(input('タイトル')).toHaveValue('秋の予定');
    await expect(input('誕生日')).toHaveValue('2026-09-25');
  },
});
