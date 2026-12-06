import { field } from '@k8ordo/field';
import { defineForm } from '@k8ordo/form';
import { prepareForm } from '@k8ordo/form/server';
import { useState } from 'react';
import type { ComponentProps } from 'react';
import { expect, fn, waitFor, within } from 'storybook/test';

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
import { FormControl } from '../form-control';
import { Radio } from './radio';

import styles from './radio.stories.module.css';

const options = [
  { label: 'React', value: 'react' },
  { label: 'Vue', value: 'vue' },
  { label: 'Svelte', value: 'svelte' },
] as const;

const meta = preview.meta({
  title: 'components/form/radio',
  component: Radio,
  args: {
    disabled: false,
    'aria-labelledby': 'radio-story-label',
    options,
  },
});

const DefaultRender = (props: ComponentProps<typeof Radio>) => {
  const [value, setValue] = useState('react');
  const { defaultValue: _defaultValue, ...radioProps } = props;

  return (
    <div className={styles.frame}>
      <p className={styles.groupLabel} id={props['aria-labelledby']}>
        Framework
      </p>
      <Radio
        {...radioProps}
        changeAction={(nextValue) => {
          setValue(nextValue);
        }}
        value={value}
      />
    </div>
  );
};

export const Default = meta.story({
  render: (props) => <DefaultRender {...props} />,
});

export const Disabled = meta.story({
  args: {
    defaultValue: 'vue',
    disabled: true,
  },
});

// 送信中もフォーカスを持ち続け、押しても矢印キーでも選び直さない。Enter で
// 送ると、選んでいるラジオにフォーカスがあるまま送信中になる
export const PendingKeepsFocus = meta.story({
  args: { changeAction: fn() },
  render: (props) => (
    <PendingForm>
      <p id={props['aria-labelledby']}>Framework</p>
      <Radio
        aria-labelledby={props['aria-labelledby']}
        defaultValue="react"
        name="framework"
        changeAction={props.changeAction}
        options={props.options}
      />
    </PendingForm>
  ),
  play: async ({ args, canvas, userEvent }) => {
    const react = canvas.getByRole<HTMLInputElement>('radio', {
      name: 'React',
    });

    try {
      react.focus();
      react.form?.requestSubmit();
      await canvas.findByText('送信中');
      await afterRenderingUpdate();

      await expect(react).toHaveFocus();
      await Promise.all(
        canvas.getAllByRole('radio').map(async (radio) => {
          await expect(radio).toHaveAttribute('aria-disabled', 'true');
        }),
      );

      await userEvent.keyboard('{ArrowDown}');
      await userEvent.click(canvas.getByText('Svelte'));
      await expect(react).toBeChecked();
    } finally {
      finishPending();
    }
    await waitFor(async () => {
      await expect(react).not.toHaveAttribute('aria-disabled');
    });
    await expect(args.changeAction).not.toHaveBeenCalled();

    // 送信中に選びかけたぶんを覚えていると、次に本当に選んでも知らせない
    await userEvent.click(canvas.getByText('Vue'));
    await expect(args.changeAction).toHaveBeenCalledOnce();
    await expect(args.changeAction).toHaveBeenCalledWith('vue');
  },
});

/**
 * `changeAction` が返した Promise を待つ間、グループは `aria-busy` を立て、
 * 選んだラジオのまま、ほかを押されても何もしない。
 */
export const ChangeActionPending = meta.story({
  args: { changeAction: fn(changeUntilFinished) },
  render: (props) => (
    <>
      <p id={props['aria-labelledby']}>Framework</p>
      <Radio
        aria-labelledby={props['aria-labelledby']}
        changeAction={props.changeAction}
        defaultValue="react"
        options={props.options}
      />
    </>
  ),
  play: async ({ args, canvas, userEvent }) => {
    const group = canvas.getByRole('radiogroup', { name: 'Framework' });
    const vue = canvas.getByRole('radio', { name: 'Vue' });

    try {
      await userEvent.click(canvas.getByText('Vue'));
      await waitFor(async () => {
        await expect(group).toHaveAttribute('aria-busy', 'true');
      });
      await expect(vue).toBeChecked();
      await expect(vue).toHaveAttribute('aria-disabled', 'true');

      await userEvent.click(canvas.getByText('Svelte'));
      await expect(vue).toBeChecked();
      await expect(args.changeAction).toHaveBeenCalledOnce();
      await expect(args.changeAction).toHaveBeenCalledWith('vue');
    } finally {
      finishChange();
    }
    await waitFor(async () => {
      await expect(group).not.toHaveAttribute('aria-busy');
    });
    await expect(vue).toBeChecked();
  },
});

export const RequiredUntilSelected = meta.story({
  args: {
    required: true,
  },
  play: async ({ canvas, userEvent }) => {
    const react = canvas.getByRole('radio', { name: 'React' });

    await expect(react).toBeInvalid();

    await userEvent.click(canvas.getByRole('radio', { name: 'Vue' }));

    await expect(react).toBeValid();
  },
});

export const GroupsWithoutNameStayApart = meta.story({
  render: (props) => (
    <div className={styles.frame}>
      <p id={props['aria-labelledby']}>Framework</p>
      <div data-testid="first">
        <Radio aria-labelledby={props['aria-labelledby']} options={options} />
      </div>
      <div data-testid="second">
        <Radio aria-labelledby={props['aria-labelledby']} options={options} />
      </div>
    </div>
  ),
  play: async ({ args, canvas, userEvent }) => {
    const first = within(canvas.getByTestId('first'));
    const second = within(canvas.getByTestId('second'));

    await userEvent.click(first.getByRole('radio', { name: 'React' }));
    await userEvent.click(second.getByRole('radio', { name: 'Vue' }));

    await expect(first.getByRole('radio', { name: 'React' })).toBeChecked();
    await expect(second.getByRole('radio', { name: 'Vue' })).toBeChecked();
    await expect(
      first.getByRole('radio', { name: 'React' }),
    ).not.toHaveAttribute('name', args['aria-labelledby']);
  },
});

const selectionDotOf = (radio: HTMLElement) =>
  radio.closest('label')?.querySelector('[aria-hidden] > span');

// 点は opacity でフェードするので、切り替わり切るのを待つ
export const SelectionFollowsReset = meta.story({
  render: () => (
    <form className={styles.column}>
      <Radio
        aria-labelledby="radio-story-label"
        defaultValue="react"
        options={options}
      />
      <button type="reset">reset</button>
    </form>
  ),
  play: async ({ canvas, userEvent }) => {
    const react = canvas.getByRole('radio', { name: 'React' });
    const vue = canvas.getByRole('radio', { name: 'Vue' });

    await userEvent.click(vue);

    await waitFor(async () => {
      await expect(selectionDotOf(vue)).toBeVisible();
    });

    await userEvent.click(canvas.getByRole('button', { name: 'reset' }));

    await expect(react).toBeChecked();
    await waitFor(async () => {
      await expect(selectionDotOf(vue)).not.toBeVisible();
    });
    await waitFor(async () => {
      await expect(selectionDotOf(react)).toBeVisible();
    });
  },
});

// FormControl の renderInput から受け取る invalid を radiogroup の aria-invalid として伝える
export const Invalid = meta.story({
  args: {
    defaultValue: 'vue',
    invalid: true,
  },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('radiogroup')).toHaveAttribute(
      'aria-invalid',
      'true',
    );
  },
});

const planChoice = defineForm({
  fields: {
    plan: field.enum(['free', 'pro'], {
      required: true,
      messages: { valueMissing: 'プランを選んでください' },
    }),
    memo,
  },
});
const planChoiceFields = prepareForm(planChoice);
const PLANS = [
  { value: 'free', label: '無料' },
  { value: 'pro', label: 'プロ' },
];

const PlanForm = () => (
  <ActionForm definition={planChoice} fields={planChoiceFields}>
    {(form) => {
      const { plan } = form.fields;
      return (
        <>
          <FormControl
            errorText={plan.error}
            label="プラン"
            labelAs="group"
            renderInput={(props) => (
              <Radio {...props} {...plan.props} options={PLANS} />
            )}
            required={plan.required}
          />
          <MemoField field={form.fields.memo} />
        </>
      );
    }}
  </ActionForm>
);

// @k8ordo/form の prepareForm を広げるだけでつながる
export const WithForm = meta.story({
  render: () => <PlanForm />,
  play: async ({ canvas, userEvent }) => {
    const radio = (name: string) => canvas.getByRole('radio', { name });
    const memoField = () => canvas.getByLabelText('メモ', { exact: false });
    const submit = () =>
      userEvent.click(canvas.getByRole('button', { name: '送信' }));

    await expect(
      canvas.getByRole('radiogroup', { name: 'プラン' }),
    ).toBeVisible();
    await expect(radio('無料')).toBeRequired();

    // reset で選択を外し、isDirty も下りる
    await userEvent.click(canvas.getByText('プロ'));
    await expect(await canvas.findByText('変更あり')).toBeVisible();
    await userEvent.click(canvas.getByRole('button', { name: 'リセット' }));
    await expect(radio('プロ')).not.toBeChecked();
    await expect(await canvas.findByText('変更なし')).toBeVisible();

    // 選ばずに送ると宣言した文言を出し、最初のラジオへフォーカスを移す
    await fill(userEvent, memoField(), 'よろしく');
    await submit();
    await expect(
      await canvas.findByText('プランを選んでください'),
    ).toBeVisible();
    await waitFor(() => expect(radio('無料')).toHaveFocus());

    // 送信に失敗しても、選んだ値を描き直す
    await userEvent.click(canvas.getByText('プロ'));
    await fill(userEvent, memoField(), '却下');
    await submit();
    await expect(await canvas.findByText('却下されました')).toBeVisible();
    await expect(radio('プロ')).toBeChecked();
  },
});
