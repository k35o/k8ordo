import { field } from '@k8ordo/field';
import { defineForm } from '@k8ordo/form';
import { prepareForm } from '@k8ordo/form/server';
import { useState } from 'react';
import type { ComponentProps } from 'react';
import { expect, fn, waitFor } from 'storybook/test';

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
import { RadioCard } from './radio-card';

import styles from './radio-card.stories.module.css';

const OPTIONS = [
  {
    value: 'starter',
    label: 'Starter',
    description: 'For simple personal projects and early drafts.',
  },
  {
    value: 'pro',
    label: 'Pro',
    description: 'For active products that need richer editing workflows.',
  },
  {
    value: 'team',
    label: 'Team',
    description: 'For shared libraries, review flows, and collaboration.',
  },
] as const;

const meta = preview.meta({
  title: 'components/form/radio-card',
  component: RadioCard,
  parameters: {
    layout: 'centered',
  },
  decorators: [
    (Story) => (
      <div className={styles.frame}>
        <Story />
      </div>
    ),
  ],
  args: {
    'aria-labelledby': 'radio-card-label',
    disabled: false,
    invalid: false,
    options: OPTIONS,
  },
});
type StoryArgs = ComponentProps<typeof RadioCard>;

const DefaultRender = (props: StoryArgs) => {
  const [value, setValue] = useState('pro');

  return (
    <div>
      <p className={styles.groupLabel} id="radio-card-label">
        Choose a plan
      </p>
      <RadioCard
        aria-labelledby={props['aria-labelledby']}
        disabled={props.disabled}
        invalid={props.invalid}
        changeAction={setValue}
        options={props.options}
        value={value}
      />
    </div>
  );
};

/**
 * `changeAction` が返した Promise を待つ間、グループは `aria-busy` を立て、
 * 選んだカードのまま、ほかを押されても何もしない。
 */
export const ChangeActionPending = meta.story({
  args: { changeAction: fn(changeUntilFinished), defaultValue: 'pro' },
  render: (props) => (
    <div>
      <p className={styles.groupLabel} id="radio-card-label">
        Choose a plan
      </p>
      <RadioCard {...props} />
    </div>
  ),
  play: async ({ args, canvas, userEvent }) => {
    const group = canvas.getByRole('radiogroup', { name: 'Choose a plan' });
    const team = canvas.getByRole('radio', { name: 'Team' });

    try {
      await userEvent.click(canvas.getByText('Team'));
      await waitFor(async () => {
        await expect(group).toHaveAttribute('aria-busy', 'true');
      });
      await expect(team).toBeChecked();

      await userEvent.click(canvas.getByText('Starter'));
      await expect(team).toBeChecked();
      await expect(args.changeAction).toHaveBeenCalledOnce();
      await expect(args.changeAction).toHaveBeenCalledWith('team');
    } finally {
      finishChange();
    }
    await waitFor(async () => {
      await expect(group).not.toHaveAttribute('aria-busy');
    });
    await expect(team).toBeChecked();
  },
});

export const Default = meta.story({
  render: (props) => <DefaultRender {...props} />,
  play: async ({ canvas, userEvent }) => {
    const group = canvas.getByRole('radiogroup');
    await expect(group).toHaveAccessibleName('Choose a plan');
    await expect(canvas.getAllByRole('radio')).toHaveLength(3);

    const starter = canvas.getByRole('radio', { name: 'Starter' });
    const pro = canvas.getByRole('radio', { name: 'Pro' });
    const team = canvas.getByRole('radio', { name: 'Team' });

    await expect(pro).toBeChecked();
    await expect(pro).toHaveAccessibleDescription(
      'For active products that need richer editing workflows.',
    );

    await userEvent.click(starter);

    await expect(starter).toBeChecked();
    await expect(pro).not.toBeChecked();

    await userEvent.keyboard('{ArrowDown}');

    await expect(pro).toBeChecked();
    await expect(pro).toHaveFocus();
    await expect(starter).not.toBeChecked();

    await userEvent.keyboard('{ArrowUp}');

    await expect(starter).toBeChecked();
    await expect(team).not.toBeChecked();
  },
});

const UnmatchedValueRender = (props: StoryArgs) => {
  const [value, setValue] = useState('');

  return (
    <div>
      <p className={styles.groupLabel} id="radio-card-unmatched-label">
        Choose a plan
      </p>
      <RadioCard
        aria-labelledby="radio-card-unmatched-label"
        disabled={props.disabled}
        invalid={props.invalid}
        changeAction={setValue}
        options={props.options}
        value={value}
      />
    </div>
  );
};

export const UnmatchedValue = meta.story({
  render: (props) => <UnmatchedValueRender {...props} />,
  play: async ({ canvas, canvasElement, userEvent }) => {
    const active = canvasElement.ownerDocument.activeElement;
    if (active instanceof HTMLElement) {
      active.blur();
    }

    const radios = canvas.getAllByRole('radio');
    await expect(
      canvas.queryAllByRole('radio', { checked: true }),
    ).toHaveLength(0);

    await userEvent.tab();

    await expect(radios[0]).toHaveFocus();

    await userEvent.keyboard('{ArrowDown}');

    await expect(radios[1]).toBeChecked();
    await expect(radios[1]).toHaveFocus();
  },
});

export const DefaultValue = meta.story({
  args: {
    defaultValue: 'starter',
  },
  render: (props) => (
    <div>
      <p className={styles.groupLabel} id="radio-card-label">
        Choose a plan
      </p>
      <RadioCard
        aria-labelledby={props['aria-labelledby']}
        defaultValue={props.defaultValue}
        disabled={props.disabled}
        invalid={props.invalid}
        options={props.options}
      />
    </div>
  ),
  play: async ({ canvas, userEvent }) => {
    const starter = canvas.getByRole('radio', { name: 'Starter' });
    const team = canvas.getByRole('radio', { name: 'Team' });

    await expect(starter).toBeChecked();

    await userEvent.click(team);

    await expect(team).toBeChecked();
    await expect(starter).not.toBeChecked();
  },
});

export const Disabled = meta.story({
  args: {
    disabled: true,
    defaultValue: 'team',
  },
  render: DefaultValue.input.render,
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('radio', { name: 'Starter' })).toBeDisabled();
    await expect(canvas.getByRole('radio', { name: 'Pro' })).toBeDisabled();

    const team = canvas.getByRole('radio', { name: 'Team' });

    await expect(team).toBeDisabled();
    await expect(team).toBeChecked();
  },
});

export const Invalid = meta.story({
  args: {
    invalid: true,
  },
  render: (props) => <DefaultRender {...props} />,
  play: async ({ canvas }) => {
    await expect(
      canvas.getByRole('radiogroup', { name: 'Choose a plan' }),
    ).toHaveAttribute('aria-invalid', 'true');
  },
});

export const PendingKeepsFocus = meta.story({
  args: { changeAction: fn() },
  render: (props) => (
    <PendingForm>
      <p id={props['aria-labelledby']}>Choose a plan</p>
      <RadioCard
        aria-labelledby={props['aria-labelledby']}
        defaultValue="pro"
        name="plan"
        changeAction={props.changeAction}
        options={props.options}
      />
    </PendingForm>
  ),
  play: async ({ args, canvas, userEvent }) => {
    const pro = canvas.getByRole<HTMLInputElement>('radio', { name: 'Pro' });

    try {
      pro.focus();
      pro.form?.requestSubmit();
      await canvas.findByText('送信中');
      await afterRenderingUpdate();

      await expect(pro).toHaveFocus();
      await Promise.all(
        canvas.getAllByRole('radio').map(async (radio) => {
          await expect(radio).toHaveAttribute('aria-disabled', 'true');
        }),
      );

      await userEvent.keyboard('{ArrowDown}');
      await userEvent.click(canvas.getByText('Team'));
      await expect(pro).toBeChecked();
    } finally {
      finishPending();
    }
    await waitFor(async () => {
      await expect(pro).not.toHaveAttribute('aria-disabled');
    });
    await expect(args.changeAction).not.toHaveBeenCalled();

    await userEvent.click(canvas.getByText('Starter'));
    await expect(args.changeAction).toHaveBeenCalledOnce();
    await expect(args.changeAction).toHaveBeenCalledWith('starter');
  },
});

const selectionDotOf = (radio: HTMLElement) =>
  radio.closest('label')?.querySelector('[aria-hidden] > span');

// 非制御の選択は input の :checked から描くので、change を飛ばさない reset にも追従する。
// 点は opacity でフェードするので、切り替わり切るのを待つ
export const SelectionFollowsReset = meta.story({
  render: (props) => (
    <form className={styles.column}>
      <p className={styles.label} id="radio-card-reset-label">
        Choose a plan
      </p>
      <RadioCard
        aria-labelledby="radio-card-reset-label"
        defaultValue="starter"
        options={props.options}
      />
      <button type="reset">reset</button>
    </form>
  ),
  play: async ({ canvas, userEvent }) => {
    const starter = canvas.getByRole('radio', { name: 'Starter' });
    const team = canvas.getByRole('radio', { name: 'Team' });

    await userEvent.click(team);
    await waitFor(async () => {
      await expect(selectionDotOf(team)).toBeVisible();
    });

    await userEvent.click(canvas.getByRole('button', { name: 'reset' }));

    await expect(starter).toBeChecked();
    await waitFor(async () => {
      await expect(selectionDotOf(team)).not.toBeVisible();
    });
    await waitFor(async () => {
      await expect(selectionDotOf(starter)).toBeVisible();
    });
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
  { value: 'free', label: '無料', description: 'ひとりで使う' },
  { value: 'pro', label: 'プロ', description: 'チームで使う' },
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
              <RadioCard {...props} {...plan.props} options={PLANS} />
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
    const radio = (name: string) =>
      canvas.getByRole<HTMLInputElement>('radio', { name });

    // 導かれた required を各ラジオが持ち、選ばないとブラウザの検証に通らない
    await expect(
      canvas.getByRole('radiogroup', { name: 'プラン' }),
    ).toBeVisible();
    await expect(radio('無料')).toBeRequired();
    await expect(radio('無料').validity.valueMissing).toBe(true);

    // reset で選択を外し、isDirty も下りる
    await userEvent.click(canvas.getByText('プロ'));
    await expect(await canvas.findByText('変更あり')).toBeVisible();
    await userEvent.click(canvas.getByRole('button', { name: 'リセット' }));
    await expect(radio('プロ')).not.toBeChecked();
    await expect(await canvas.findByText('変更なし')).toBeVisible();

    // 送信に失敗しても、選んだ値を描き直す
    await userEvent.click(canvas.getByText('プロ'));
    await fill(
      userEvent,
      canvas.getByLabelText('メモ', { exact: false }),
      '却下',
    );
    await userEvent.click(canvas.getByRole('button', { name: '送信' }));
    await expect(await canvas.findByText('却下されました')).toBeVisible();
    await expect(radio('プロ')).toBeChecked();
  },
});
