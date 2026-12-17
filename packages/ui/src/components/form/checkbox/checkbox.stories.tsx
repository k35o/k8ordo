import { field } from '@k8ordo/field';
import { defineForm } from '@k8ordo/form';
import { prepareForm } from '@k8ordo/form/server';
import { useRef, useState } from 'react';
import type { ComponentProps } from 'react';
import { expect, fn, waitFor } from 'storybook/test';

import { ActionForm } from '../../../../.storybook/action-form';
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
import { targetSize } from '../../../../.storybook/target-size';
import { Checkbox } from './checkbox';

import styles from './checkbox.stories.module.css';

const meta = preview.meta({
  title: 'components/form/checkbox',
  component: Checkbox,
  args: {
    disabled: false,
    label: 'checkbox',
  },
});

const DefaultRender = (props: ComponentProps<typeof Checkbox>) => {
  const [checked, setChecked] = useState(false);

  return (
    <Checkbox
      checked={checked}
      disabled={props.disabled}
      changeAction={(next) => {
        setChecked(next);
      }}
      label={props.label}
    />
  );
};

export const Default = meta.story({
  render: (props) => <DefaultRender {...props} />,
  play: async ({ canvas, userEvent }) => {
    const checkbox = canvas.getByRole('checkbox', { name: 'checkbox' });

    await expect(checkbox).not.toBeChecked();

    await userEvent.click(checkbox);

    await expect(checkbox).toBeChecked();
  },
});

// controlled では checked が唯一の入力。changeAction が値を変えなければ切り替わらない
const PinnedRender = (props: ComponentProps<typeof Checkbox>) => (
  <Checkbox changeAction={() => undefined} checked label={props.label} />
);

export const Checked = meta.story({
  args: {
    label: 'always checked',
  },
  render: (props) => <PinnedRender {...props} />,
  play: async ({ canvas, userEvent }) => {
    const checkbox = canvas.getByRole('checkbox', { name: 'always checked' });

    await expect(checkbox).toBeChecked();

    await userEvent.click(checkbox);

    await waitFor(async () => {
      await expect(checkbox).toBeChecked();
    });
  },
});

export const Disabled = meta.story({
  args: {
    disabled: true,
    defaultChecked: true,
    label: 'disabled checkbox',
  },
});

// 送信中もフォーカスを持ち続け、押しても値は変えない。Enter で送ると
// チェックボックスにフォーカスがあるまま送信中になる
export const PendingKeepsFocus = meta.story({
  args: { changeAction: fn() },
  render: ({ label, changeAction }) => (
    <PendingForm>
      <Checkbox changeAction={changeAction} label={label} name="agree" />
    </PendingForm>
  ),
  play: async ({ args, canvas, userEvent }) => {
    const checkbox = canvas.getByRole<HTMLInputElement>('checkbox', {
      name: 'checkbox',
    });

    try {
      checkbox.focus();
      checkbox.form?.requestSubmit();
      await canvas.findByText('送信中');
      await afterRenderingUpdate();

      await expect(checkbox).toHaveFocus();
      await expect(checkbox).toHaveAttribute('aria-disabled', 'true');

      await userEvent.keyboard(' ');
      await userEvent.click(canvas.getByText('checkbox'));
      await expect(checkbox).not.toBeChecked();
    } finally {
      finishPending();
    }
    await waitFor(async () => {
      await expect(checkbox).not.toHaveAttribute('aria-disabled');
    });
    await expect(args.changeAction).not.toHaveBeenCalled();

    // 送信中に押したぶんを覚えていると、次に本当に切り替えても知らせない
    await userEvent.click(checkbox);
    await expect(args.changeAction).toHaveBeenCalledOnce();
    await expect(args.changeAction).toHaveBeenCalledWith(true);
  },
});

/**
 * `changeAction` が返した Promise を待つ間、箱は付けた印を見せ、`aria-busy`
 * を立てて、続けて押されても何もしない。
 */
export const ChangeActionPending = meta.story({
  args: { changeAction: fn(changeUntilFinished) },
  render: ({ label, changeAction }) => (
    <Checkbox changeAction={changeAction} label={label} />
  ),
  play: async ({ args, canvas, userEvent }) => {
    const checkbox = canvas.getByRole('checkbox', { name: 'checkbox' });

    try {
      await userEvent.click(checkbox);
      await waitFor(async () => {
        await expect(checkbox).toHaveAttribute('aria-busy', 'true');
      });
      await expect(checkbox).toBeChecked();
      await expect(checkbox).toHaveAttribute('aria-disabled', 'true');

      await userEvent.click(checkbox);
      await expect(checkbox).toBeChecked();
      await expect(args.changeAction).toHaveBeenCalledOnce();
      await expect(args.changeAction).toHaveBeenCalledWith(true);
    } finally {
      finishChange();
    }
    await waitFor(async () => {
      await expect(checkbox).not.toHaveAttribute('aria-busy');
    });
    await expect(checkbox).toBeChecked();
  },
});

const RefRender = () => {
  const ref = useRef<HTMLInputElement>(null);

  return (
    <div className={styles.column}>
      <Checkbox label="checkbox with ref" ref={ref} />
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

    await expect(
      canvas.getByRole('checkbox', { name: 'checkbox with ref' }),
    ).toHaveFocus();
  },
});

const checkMarkOf = (checkbox: HTMLElement) =>
  checkbox.closest('label')?.querySelector('svg');

export const CheckMarkFollowsReset = meta.story({
  render: () => (
    <form className={styles.column}>
      <Checkbox label="unchecked by default" />
      <Checkbox defaultChecked label="checked by default" />
      <button type="reset">reset</button>
    </form>
  ),
  play: async ({ canvas, userEvent }) => {
    const uncheckedByDefault = canvas.getByRole('checkbox', {
      name: 'unchecked by default',
    });
    const checkedByDefault = canvas.getByRole('checkbox', {
      name: 'checked by default',
    });

    await userEvent.click(uncheckedByDefault);
    await userEvent.click(checkedByDefault);

    await expect(checkMarkOf(uncheckedByDefault)).toBeVisible();

    await userEvent.click(canvas.getByRole('button', { name: 'reset' }));

    await expect(uncheckedByDefault).not.toBeChecked();
    await expect(checkMarkOf(uncheckedByDefault)).not.toBeVisible();
    await expect(checkedByDefault).toBeChecked();
    await expect(checkMarkOf(checkedByDefault)).toBeVisible();
  },
});

const submittedValue = (checkbox: HTMLInputElement) =>
  new FormData(checkbox.form ?? undefined).get(checkbox.name);

export const SubmitsValue = meta.story({
  render: () => (
    <form>
      <Checkbox defaultChecked label="in stock" name="inStock" value="yes" />
    </form>
  ),
  play: async ({ canvas }) => {
    const checkbox = canvas.getByRole<HTMLInputElement>('checkbox', {
      name: 'in stock',
    });

    await expect(submittedValue(checkbox)).toBe('yes');
  },
});

export const SubmitsOnWithoutValue = meta.story({
  render: () => (
    <form>
      <Checkbox defaultChecked label="agree" name="agree" />
    </form>
  ),
  play: async ({ canvas }) => {
    const checkbox = canvas.getByRole<HTMLInputElement>('checkbox', {
      name: 'agree',
    });

    await expect(submittedValue(checkbox)).toBe('on');
  },
});

// FormControl の renderInput から受け取る invalid を aria-invalid として伝える
export const Invalid = meta.story({
  args: {
    invalid: true,
    label: 'invalid checkbox',
  },
  play: async ({ canvas }) => {
    await expect(
      canvas.getByRole('checkbox', { name: 'invalid checkbox' }),
    ).toHaveAttribute('aria-invalid', 'true');
  },
});

export const ErrorText = meta.story({
  args: {
    errorText: '同意してください',
    helpText: '規約は利用を始める前に読んでください',
    label: '規約に同意する',
  },
  play: async ({ canvas }) => {
    const checkbox = canvas.getByRole('checkbox', { name: '規約に同意する' });

    await expect(checkbox).toHaveAttribute('aria-invalid', 'true');
    await expect(checkbox).toHaveAccessibleDescription('同意してください');
    await expect(
      canvas.queryByText('規約は利用を始める前に読んでください'),
    ).not.toBeInTheDocument();
  },
});

export const HelpText = meta.story({
  args: {
    'aria-describedby': 'checkbox-help-extra',
    helpText: 'あとから設定で変えられます',
    label: 'お知らせを受け取る',
  },
  render: (props) => (
    <div className={styles.column}>
      <Checkbox {...props} />
      <span id="checkbox-help-extra">週に1回まで</span>
    </div>
  ),
  play: async ({ canvas }) => {
    const checkbox = canvas.getByRole('checkbox', {
      name: 'お知らせを受け取る',
    });

    await expect(checkbox).toHaveAttribute('aria-invalid', 'false');
    await expect(checkbox).toHaveAccessibleDescription(
      '週に1回まで あとから設定で変えられます',
    );
  },
});

// 全選択の途中のように、一部だけ選ばれている状態を示す。DOM の
// indeterminate に写るので、読み上げでも「一部選択」になる
export const Indeterminate = meta.story({
  render: () => (
    <Checkbox
      changeAction={() => undefined}
      checked={false}
      indeterminate
      label="すべて選択"
    />
  ),
  play: async ({ canvas }) => {
    await expect(
      canvas.getByRole('checkbox', { name: 'すべて選択' }),
    ).toBePartiallyChecked();
  },
});

export const Required = meta.story({
  args: {
    label: '規約に同意する',
    required: true,
  },
  play: async ({ canvas }) => {
    await expect(
      canvas.getByRole('checkbox', { name: '規約に同意する' }),
    ).toBeRequired();
    await expect(canvas.getByText('必須')).toBeVisible();
  },
});

export const RequiredWithHiddenLabel = meta.story({
  render: () => <Checkbox label="行を選択" labelHidden required />,
  play: async ({ canvas }) => {
    await expect(
      canvas.getByRole('checkbox', { name: '行を選択' }),
    ).toBeRequired();
    await expect(canvas.queryByText('必須')).not.toBeInTheDocument();
  },
});

// 表のセルのように文字を並べられない場所では、名前を読み上げだけに渡す
export const LabelHidden = meta.story({
  render: () => <Checkbox label="行を選択" labelHidden />,
  play: async ({ canvas }) => {
    await expect(
      canvas.getByRole('checkbox', { name: '行を選択' }),
    ).toBeInTheDocument();
    await expect(canvas.getByText('行を選択')).toHaveStyle({
      position: 'absolute',
      width: '1px',
      height: '1px',
      overflow: 'hidden',
      clipPath: 'inset(50%)',
    });
  },
});

export const LabelHiddenIsLargeEnoughToPress = meta.story({
  render: () => <Checkbox label="行を選択" labelHidden />,
  play: async ({ canvas, userEvent }) => {
    const checkbox = canvas.getByRole('checkbox', { name: '行を選択' });
    const label = checkbox.closest('label');
    if (label === null) {
      throw new Error('Checkbox did not render its label');
    }
    const size = targetSize(label);

    await expect(size.width).toBeGreaterThanOrEqual(24);
    await expect(size.height).toBeGreaterThanOrEqual(24);

    await userEvent.click(label);

    await expect(checkbox).toBeChecked();
  },
});

const consent = defineForm({
  fields: {
    agree: field.boolean({
      required: true,
      messages: { valueMissing: '同意してください' },
    }),
  },
});
const consentFields = prepareForm(consent);
const received = fn();

const ConsentForm = () => (
  <ActionForm definition={consent} fields={consentFields} onReceive={received}>
    {(form) => {
      const { agree } = form.fields;
      return (
        <Checkbox
          {...agree.props}
          errorText={agree.error}
          label="規約に同意する"
        />
      );
    }}
  </ActionForm>
);

// @k8ordo/form の prepareForm を広げるだけでつながる
export const WithForm = meta.story({
  render: () => <ConsentForm />,
  play: async ({ canvas, userEvent }) => {
    const submit = () =>
      userEvent.click(canvas.getByRole('button', { name: '送信' }));

    await expect(canvas.getByText('必須')).toBeVisible();

    // チェックせずに送ると宣言した文言を出し、チェックボックスへフォーカスを移す
    await submit();
    await expect(await canvas.findByText('同意してください')).toBeVisible();
    await waitFor(() => expect(canvas.getByRole('checkbox')).toHaveFocus());
    await expect(canvas.getByRole('checkbox')).toHaveAccessibleDescription(
      '同意してください',
    );
    await expect(canvas.getByRole('checkbox')).toHaveAttribute(
      'aria-invalid',
      'true',
    );

    // reset でチェックが外れ、isDirty も下りる
    await userEvent.click(canvas.getByText('規約に同意する'));
    await expect(await canvas.findByText('変更あり')).toBeVisible();
    await userEvent.click(canvas.getByRole('button', { name: 'リセット' }));
    await expect(canvas.getByRole('checkbox')).not.toBeChecked();
    await expect(await canvas.findByText('変更なし')).toBeVisible();

    // チェックして送ると true が届く
    await userEvent.click(canvas.getByText('規約に同意する'));
    await submit();
    await waitFor(() =>
      expect(received).toHaveBeenLastCalledWith({ agree: true }),
    );
  },
});

const stockFilter = defineForm({ fields: { inStock: field.boolean() } });
const stockFilterFields = prepareForm(stockFilter);
const receivedFilter = fn();

const StockFilterForm = () => (
  <ActionForm
    definition={stockFilter}
    fields={stockFilterFields}
    onReceive={receivedFilter}
  >
    {(form) => <Checkbox {...form.fields.inStock.props} label="在庫ありのみ" />}
  </ActionForm>
);

// 必須でない真偽値は、チェックすると input の value の true を送り、外したまま
// 送ると false として届く
export const WithOptionalForm = meta.story({
  render: () => <StockFilterForm />,
  play: async ({ canvas, userEvent }) => {
    const checkbox = () =>
      canvas.getByRole<HTMLInputElement>('checkbox', { name: '在庫ありのみ' });
    const submit = () =>
      userEvent.click(canvas.getByRole('button', { name: '送信' }));

    await expect(submittedValue(checkbox())).toBeNull();
    await submit();
    await waitFor(() =>
      expect(receivedFilter).toHaveBeenLastCalledWith({ inStock: false }),
    );

    await userEvent.click(checkbox());
    await expect(submittedValue(checkbox())).toBe('true');
    await submit();
    await waitFor(() =>
      expect(receivedFilter).toHaveBeenLastCalledWith({ inStock: true }),
    );
  },
});
