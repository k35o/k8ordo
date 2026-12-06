import { field } from '@k8ordo/field';
import { defineForm } from '@k8ordo/form';
import { prepareForm } from '@k8ordo/form/server';
import { useRef, useState } from 'react';
import { expect, waitFor } from 'storybook/test';

import { ActionForm, fill } from '../../../../.storybook/action-form';
import preview from '../../../../.storybook/preview';
import { FormControl } from '../form-control';
import { Textarea } from './textarea';

import styles from './textarea.stories.module.css';

const meta = preview.meta({
  title: 'components/form/textarea',
  component: Textarea,
  decorators: [
    (Story) => (
      <div className={styles.frame}>
        <Story />
      </div>
    ),
  ],
  args: {
    id: 'textarea',
    'aria-label': '本文',
    'aria-describedby': 'textarea-feedback',
  },
});

export const Default = meta.story({
  args: {
    disabled: false,
    invalid: false,
    required: false,
  },
});

export const FullHeight = meta.story({
  args: {
    disabled: false,
    invalid: false,
    required: false,
    fullHeight: true,
  },
});

export const AutoResize = meta.story({
  args: {
    disabled: false,
    invalid: false,
    required: false,
    autoResize: true,
  },
});

export const Rows = meta.story({
  args: {
    disabled: false,
    invalid: false,
    required: false,
    rows: 10,
  },
});

export const Placeholder = meta.story({
  args: {
    disabled: false,
    invalid: false,
    required: false,
    placeholder: '10進数',
  },
});

export const Invalid = meta.story({
  args: {
    disabled: false,
    invalid: true,
    required: false,
  },
});

export const Disabled = meta.story({
  args: {
    disabled: true,
    invalid: false,
    required: false,
  },
});

const AutoResizeWithRefRender = () => {
  const ref = useRef<HTMLTextAreaElement>(null);
  const [value, setValue] = useState('1行だけ');

  return (
    <div className={styles.column}>
      <Textarea
        aria-label="本文"
        autoResize
        id="textarea-ref"
        onChange={(e) => {
          setValue(e.target.value);
        }}
        ref={ref}
        value={value}
      />
      <button
        onClick={() => {
          setValue('1\n2\n3\n4\n5\n6\n7\n8');
        }}
        type="button"
      >
        expand
      </button>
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

// 利用者の ref が内部 ref を上書きすると value 変更時の自動リサイズが死ぬ
export const AutoResizeWithRef = meta.story({
  render: () => <AutoResizeWithRefRender />,
  play: async ({ canvas, userEvent }) => {
    const textarea = canvas.getByRole('textbox');
    const initialHeight = textarea.clientHeight;

    await userEvent.click(canvas.getByRole('button', { name: 'expand' }));

    await waitFor(async () => {
      await expect(textarea.clientHeight).toBeGreaterThan(initialHeight);
    });

    await userEvent.click(canvas.getByRole('button', { name: 'focus' }));

    await expect(textarea).toHaveFocus();
  },
});

const introduction = defineForm({
  fields: {
    bio: field.string({
      required: true,
      pattern: '[^<>]*',
      messages: {
        valueMissing: '自己紹介を入力してください',
        patternMismatch: '山括弧は使えません',
      },
    }),
  },
});
const introductionFields = prepareForm(introduction);

const IntroductionForm = () => (
  <ActionForm definition={introduction} fields={introductionFields}>
    {(form) => {
      const { bio } = form.fields;
      return (
        <FormControl
          errorText={bio.error}
          label="自己紹介"
          renderInput={(props) => <Textarea {...props} {...bio.props} />}
          required={bio.required}
        />
      );
    }}
  </ActionForm>
);

// @k8ordo/form の prepareForm を広げるだけでつながる
export const WithForm = meta.story({
  render: () => <IntroductionForm />,
  play: async ({ canvas, userEvent }) => {
    const bio = () => canvas.getByLabelText('自己紹介', { exact: false });

    // <textarea> に無い type 属性を描かない
    await expect(bio()).not.toHaveAttribute('type');

    // 空のまま離れると宣言した文言を出す
    await userEvent.click(bio());
    await userEvent.tab();
    await expect(
      await canvas.findByText('自己紹介を入力してください'),
    ).toBeVisible();

    // 正規表現はサーバーで検査され、失敗しても入力を描き直す
    await fill(userEvent, bio(), '<b>やあ</b>');
    await userEvent.click(canvas.getByRole('button', { name: '送信' }));
    await expect(await canvas.findByText('山括弧は使えません')).toBeVisible();
    await expect(bio()).toHaveValue('<b>やあ</b>');
  },
});
