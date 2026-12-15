import { field } from '@k8ordo/field';
import { defineForm } from '@k8ordo/form';
import { prepareForm } from '@k8ordo/form/server';
import { defineLocales } from '@k8ordo/i18n';
import { useRef, useState } from 'react';
import type { ComponentProps } from 'react';
import { expect, fireEvent, fn, waitFor } from 'storybook/test';

import {
  ActionForm,
  fill,
  memo,
  MemoField,
} from '../../../../.storybook/action-form';
import { definitions } from '../../../../.storybook/locales';
import preview from '../../../../.storybook/preview';
import { targetSize } from '../../../../.storybook/target-size';
import { en, registerMessages } from '../../../i18n';
import { resetMessages } from '../../../testing';
import { FormControl } from '../form-control';
import { NumberField } from './number-field';

import styles from './number-field.stories.module.css';

const meta = preview.meta({
  title: 'components/form/number-field',
  component: NumberField,
  args: {
    id: 'textfield',
    'aria-label': '数量',
    'aria-describedby': 'numberfield-feedback',
  },
});

export const Default = meta.story({
  args: {
    disabled: false,
    invalid: false,
    required: false,
  },
  play: async ({ canvas, userEvent }) => {
    const input = canvas.getByRole('spinbutton');
    await userEvent.type(input, '2.0[Tab]');

    await expect(input).toHaveValue('2');

    await userEvent.click(input);

    await userEvent.keyboard('{ArrowUp}');
    await userEvent.keyboard('{ArrowDown}');
    await userEvent.keyboard('{ArrowDown}');
    await userEvent.keyboard('{ArrowDown}');

    await expect(input).toHaveValue('0');
  },
});

export const Min0Max100 = meta.story({
  args: {
    disabled: false,
    invalid: false,
    required: false,
    min: 0,
    max: 100,
  },
  play: async ({ canvas, userEvent }) => {
    const input = canvas.getByRole('spinbutton');
    await userEvent.type(input, '-10[Tab]');

    await expect(input).toHaveValue('0');

    await userEvent.keyboard('{ArrowDown}');

    await expect(input).toHaveValue('0');

    await userEvent.type(input, '111[Tab]');

    await expect(input).toHaveValue('100');

    await userEvent.keyboard('{ArrowUp}');

    await expect(input).toHaveValue('100');
  },
});

export const NegativeDecimal = meta.story({
  args: {
    disabled: false,
    invalid: false,
    required: false,
    min: -10,
    precision: 1,
    step: 0.1,
  },
  play: async ({ canvas, userEvent }) => {
    const input = canvas.getByRole('spinbutton');
    await userEvent.clear(input);
    await userEvent.type(input, '-1.5[Tab]');

    await expect(input).toHaveValue('-1.5');
    await expect(input).toBeValid();
  },
});

export const ReadsFullWidthDigits = meta.story({
  args: {
    step: 0.1,
    onChange: fn(),
  },
  play: async ({ args, canvas, userEvent }) => {
    const input = canvas.getByRole('spinbutton');
    await userEvent.type(input, '－１５．５[Tab]');

    await expect(input).toHaveValue('-15.5');
    await expect(args.onChange).toHaveBeenLastCalledWith(-15.5);
  },
});

const inFrench = (): (() => void) => {
  defineLocales({
    locales: { fr: { timeZone: 'Europe/Paris' } },
    default: 'fr',
  });
  registerMessages('fr', en);
  return () => {
    resetMessages();
    defineLocales({ locales: definitions });
  };
};

export const ReadsTheSeparatorsOfTheLocale = meta.story({
  beforeEach: inFrench,
  args: {
    step: 'any',
    onChange: fn(),
  },
  play: async ({ args, canvas, userEvent }) => {
    const input = canvas.getByRole('spinbutton');
    await userEvent.type(input, '1 234,5[Tab]');

    await expect(input).toHaveValue('1234.5');
    await expect(args.onChange).toHaveBeenLastCalledWith(1234.5);

    await userEvent.click(input);
    await userEvent.tab();

    await expect(input).toHaveValue('1234.5');
  },
});

export const OffersAKeyboardWithAMinusSignForNegativeValues = meta.story({
  render: (args) => (
    <div className={styles.column}>
      <NumberField {...args} id="number-field-any" />
      <NumberField
        {...args}
        aria-label="気温"
        id="number-field-below-zero"
        min={-30}
      />
      <NumberField
        {...args}
        aria-label="人数"
        id="number-field-from-zero"
        min={0}
      />
    </div>
  ),
  play: async ({ canvas }) => {
    await expect(
      canvas.getByRole('spinbutton', { name: '数量' }),
    ).toHaveAttribute('inputmode', 'text');
    await expect(
      canvas.getByRole('spinbutton', { name: '気温' }),
    ).toHaveAttribute('inputmode', 'text');
    await expect(
      canvas.getByRole('spinbutton', { name: '人数' }),
    ).toHaveAttribute('inputmode', 'decimal');
  },
});

export const ReadOnly = meta.story({
  args: {
    readOnly: true,
    defaultValue: 5,
  },
  play: async ({ canvas, userEvent }) => {
    const input = canvas.getByRole('spinbutton');
    await userEvent.type(input, '9');
    await userEvent.keyboard('{ArrowUp}');
    await userEvent.keyboard('{ArrowDown}');
    await userEvent.click(
      canvas.getByRole('button', { name: '増やす', hidden: true }),
    );

    await expect(input).toHaveValue('5');
  },
});

export const SteppersAreLargeEnoughToPress = meta.story({
  play: async ({ canvas }) => {
    for (const name of ['増やす', '減らす']) {
      const size = targetSize(
        canvas.getByRole('button', { name, hidden: true }),
      );

      await expect(size.width).toBeGreaterThanOrEqual(24);
      await expect(size.height).toBeGreaterThanOrEqual(24);
    }
  },
});

const PendingRender = () => {
  // 送信中のまま止めておき、その間のキー操作を見る。終わらない action のままに
  // すると、React が後から始まる action を同じ送信中として束ね、以降のストーリーの
  // action も完了しなくなるので、見終わったら終わらせる。
  const finishRef = useRef(() => {});

  return (
    <form
      action={async () => {
        await new Promise<void>((resolve) => {
          finishRef.current = () => {
            resolve();
          };
        });
      }}
    >
      <NumberField
        aria-label="数量"
        defaultValue={5}
        id="number-field-pending"
      />
      <button type="submit">送信</button>
      <button
        onClick={() => {
          finishRef.current();
        }}
        type="button"
      >
        送信を終える
      </button>
    </form>
  );
};

export const IgnoresArrowKeysWhilePending = meta.story({
  render: () => <PendingRender />,
  play: async ({ canvas, userEvent }) => {
    const input = canvas.getByRole('spinbutton');
    await userEvent.click(canvas.getByRole('button', { name: '送信' }));
    await waitFor(async () => {
      await expect(input).toHaveAttribute('readonly');
    });

    await userEvent.click(input);
    await userEvent.keyboard('{ArrowUp}');
    await userEvent.keyboard('{ArrowDown}');
    await userEvent.keyboard('{ArrowDown}');

    await expect(input).toHaveValue('5');

    await userEvent.click(canvas.getByRole('button', { name: '送信を終える' }));
    await waitFor(async () => {
      await expect(input).not.toHaveAttribute('readonly');
    });
  },
});

export const PassesThroughHandlers = meta.story({
  args: {
    defaultValue: 0,
    disabled: false,
    invalid: false,
    required: false,
    onKeyDown: fn(),
    onBlur: fn(),
  },
  play: async ({ args, canvas, userEvent }) => {
    const input = canvas.getByRole('spinbutton');
    await userEvent.click(input);
    await userEvent.keyboard('{ArrowUp}');

    await expect(args.onKeyDown).toHaveBeenCalled();
    await expect(input).toHaveValue('1');

    await userEvent.tab();

    await expect(args.onBlur).toHaveBeenCalled();
    await expect(input).toHaveValue('1');
  },
});

export const RoundsToPrecisionOnBlur = meta.story({
  args: {
    precision: 0,
    onChange: fn(),
  },
  play: async ({ args, canvas, userEvent }) => {
    const input = canvas.getByRole('spinbutton');
    await userEvent.clear(input);
    await userEvent.type(input, '2.5[Tab]');

    await expect(args.onChange).toHaveBeenLastCalledWith(3);
    await expect(input).toHaveValue('3');
    await expect(input).toHaveAttribute('aria-valuenow', '3');
  },
});

export const Precision = meta.story({
  args: {
    disabled: false,
    invalid: false,
    required: false,
    precision: 2,
    step: 0.01,
  },
});

export const Placeholder = meta.story({
  args: {
    disabled: false,
    invalid: false,
    required: false,
    placeholder: '10.2',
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

const RefRender = () => {
  const ref = useRef<HTMLInputElement>(null);

  return (
    <div className={styles.column}>
      <NumberField
        aria-label="数量"
        defaultValue={0}
        id="number-field-ref"
        ref={ref}
      />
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

    await expect(canvas.getByRole('spinbutton')).toHaveFocus();
  },
});

const InFormRender = (args: ComponentProps<typeof NumberField>) => (
  <form>
    <NumberField {...args} name="quantity" />
  </form>
);

const submittedValue = (input: HTMLInputElement) =>
  new FormData(input.form ?? undefined).get('quantity');

export const StartsEmptyWithoutDefaultValue = meta.story({
  render: InFormRender,
  play: async ({ canvas }) => {
    const input = canvas.getByRole<HTMLInputElement>('spinbutton');

    await expect(input).toHaveValue('');
    await expect(input).not.toHaveAttribute('aria-valuenow');
    await expect(submittedValue(input)).toBe('');
  },
});

export const StaysEmptyOnBlur = meta.story({
  render: InFormRender,
  play: async ({ canvas, userEvent }) => {
    const input = canvas.getByRole<HTMLInputElement>('spinbutton');
    await userEvent.click(input);
    await userEvent.tab();

    await expect(input).toHaveValue('');
    await expect(input).not.toHaveAttribute('aria-valuenow');
    await expect(submittedValue(input)).toBe('');
  },
});

export const ClearingReportsNull = meta.story({
  args: {
    defaultValue: 3,
    onChange: fn(),
  },
  render: InFormRender,
  play: async ({ args, canvas, userEvent }) => {
    const input = canvas.getByRole<HTMLInputElement>('spinbutton');
    await userEvent.clear(input);
    await userEvent.tab();

    await expect(args.onChange).toHaveBeenLastCalledWith(null);
    await expect(input).toHaveValue('');
    await expect(submittedValue(input)).toBe('');
  },
});

export const StepsFromZeroWhenEmpty = meta.story({
  play: async ({ canvas, userEvent }) => {
    const input = canvas.getByRole('spinbutton');
    await userEvent.click(input);
    await userEvent.keyboard('{ArrowDown}');

    await expect(input).toHaveValue('0');
    await expect(input).toHaveAttribute('aria-valuenow', '0');
  },
});

export const StepsFromMinWhenEmptyAndZeroIsBelowMin = meta.story({
  args: {
    min: 5,
    max: 10,
  },
  play: async ({ canvas, userEvent }) => {
    const input = canvas.getByRole('spinbutton');
    await userEvent.click(input);
    await userEvent.keyboard('{ArrowUp}');

    await expect(input).toHaveValue('5');
  },
});

export const StepsFromMaxWhenEmptyAndZeroIsAboveMax = meta.story({
  args: {
    min: -10,
    max: -5,
  },
  play: async ({ canvas, userEvent }) => {
    const input = canvas.getByRole('spinbutton');
    await userEvent.click(input);
    await userEvent.keyboard('{ArrowDown}');

    await expect(input).toHaveValue('-5');
  },
});

export const ResetsToDefaultValue = meta.story({
  args: {
    defaultValue: 5,
  },
  render: InFormRender,
  play: async ({ canvas, userEvent }) => {
    const input = canvas.getByRole<HTMLInputElement>('spinbutton');
    await userEvent.clear(input);
    await userEvent.type(input, '42');
    await userEvent.tab();

    await expect(input).toHaveValue('42');

    input.form?.reset();

    await expect(input).toHaveValue('5');
    await expect(submittedValue(input)).toBe('5');
    await waitFor(() => expect(input).toHaveAttribute('aria-valuenow', '5'));
  },
});

export const ResetsToEmptyWithoutDefaultValue = meta.story({
  render: InFormRender,
  play: async ({ canvas, userEvent }) => {
    const input = canvas.getByRole<HTMLInputElement>('spinbutton');
    await userEvent.type(input, '42');
    await userEvent.tab();

    input.form?.reset();

    await expect(input).toHaveValue('');
    await expect(submittedValue(input)).toBe('');
    await waitFor(() => expect(input).not.toHaveAttribute('aria-valuenow'));
  },
});

export const ReportsResetValueToOnChange = meta.story({
  args: {
    defaultValue: 5,
    onChange: fn(),
  },
  render: InFormRender,
  play: async ({ args, canvas, userEvent }) => {
    const input = canvas.getByRole<HTMLInputElement>('spinbutton');
    await userEvent.clear(input);
    await userEvent.type(input, '42');
    await userEvent.tab();

    input.form?.reset();

    await expect(args.onChange).toHaveBeenLastCalledWith(5);
  },
});

export const ResetsAfterFormAction = meta.story({
  args: {
    defaultValue: 5,
  },
  render: (args) => (
    <form action={async () => {}}>
      <NumberField {...args} name="quantity" />
      <button type="submit">submit</button>
    </form>
  ),
  play: async ({ canvas, userEvent }) => {
    const input = canvas.getByRole('spinbutton');
    await userEvent.clear(input);
    await userEvent.type(input, '42');
    await userEvent.click(canvas.getByRole('button', { name: 'submit' }));

    await waitFor(() => expect(input).toHaveValue('5'));
  },
});

export const KeepsControlledValueOnReset = meta.story({
  args: {
    value: 3,
    onChange: fn(),
  },
  render: InFormRender,
  play: async ({ args, canvas }) => {
    const input = canvas.getByRole<HTMLInputElement>('spinbutton');

    input.form?.reset();

    await expect(input).toHaveValue('3');
    await expect(args.onChange).not.toHaveBeenCalled();
  },
});

const ControlledRender = () => {
  const [value, setValue] = useState<number | null>(3);

  return (
    <div className={styles.column}>
      <NumberField
        aria-label="数量"
        id="number-field-controlled"
        onChange={setValue}
        value={value}
      />
      <button
        onClick={() => {
          setValue(null);
        }}
        type="button"
      >
        clear
      </button>
      <button
        onClick={() => {
          setValue(7);
        }}
        type="button"
      >
        seven
      </button>
    </div>
  );
};

export const FollowsControlledValue = meta.story({
  render: () => <ControlledRender />,
  play: async ({ canvas, userEvent }) => {
    const input = canvas.getByRole('spinbutton');

    await expect(input).toHaveValue('3');

    await userEvent.click(canvas.getByRole('button', { name: 'clear' }));

    await expect(input).toHaveValue('');
    await expect(input).not.toHaveAttribute('aria-valuenow');

    await userEvent.click(canvas.getByRole('button', { name: 'seven' }));

    await expect(input).toHaveValue('7');
    await expect(input).toHaveAttribute('aria-valuenow', '7');
  },
});

export const ShowsControlledValueWhenParentKeepsIt = meta.story({
  args: {
    value: 3,
    onChange: fn(),
  },
  play: async ({ args, canvas, userEvent }) => {
    const input = canvas.getByRole('spinbutton');
    await userEvent.clear(input);
    await userEvent.tab();

    await expect(args.onChange).toHaveBeenLastCalledWith(null);
    await expect(input).toHaveValue('3');
  },
});

export const RequiredIsInvalidWhileEmpty = meta.story({
  args: {
    required: true,
  },
  play: async ({ canvas, userEvent }) => {
    const input = canvas.getByRole('spinbutton');

    await expect(input).toBeInvalid();

    await userEvent.type(input, '1');

    await expect(input).toBeValid();
  },
});

const onSubmitted = fn();

const SubmitOnEnterRender = (args: ComponentProps<typeof NumberField>) => (
  <form
    onSubmit={(event) => {
      event.preventDefault();
      onSubmitted(new FormData(event.currentTarget).get('quantity'));
    }}
  >
    <NumberField {...args} name="quantity" />
  </form>
);

export const OutOfRangeSetsNoMessage = meta.story({
  args: {
    min: 1,
    max: 10,
  },
  render: InFormRender,
  play: async ({ canvas, userEvent }) => {
    const input = canvas.getByRole<HTMLInputElement>('spinbutton');
    await userEvent.type(input, '15');

    await expect(input).toBeValid();
    await expect(input.validationMessage).toBe('');

    await userEvent.tab();

    await expect(input).toHaveValue('10');
  },
});

export const EnterClampsBeforeSubmitting = meta.story({
  args: {
    min: 1,
    max: 10,
    onChange: fn(),
  },
  render: SubmitOnEnterRender,
  play: async ({ args, canvas, userEvent }) => {
    onSubmitted.mockClear();
    const input = canvas.getByRole<HTMLInputElement>('spinbutton');
    await userEvent.type(input, '15');
    await userEvent.keyboard('{Enter}');

    await expect(input).toHaveValue('10');
    await expect(input).toHaveFocus();
    await expect(args.onChange).toHaveBeenLastCalledWith(10);
    await expect(onSubmitted).toHaveBeenCalledOnce();
    await expect(onSubmitted).toHaveBeenCalledWith('10');
  },
});

export const EnterWhileComposingKeepsTheText = meta.story({
  args: {
    min: 1,
    max: 10,
  },
  render: InFormRender,
  play: async ({ canvas, userEvent }) => {
    const input = canvas.getByRole<HTMLInputElement>('spinbutton');
    await userEvent.type(input, '15');
    fireEvent.keyDown(input, { key: 'Enter', isComposing: true });
    fireEvent.keyDown(input, { key: 'Enter', keyCode: 229 });

    await expect(input).toHaveValue('15');

    await userEvent.tab();

    await expect(input).toHaveValue('10');
  },
});

export const ArrowKeysDoNotMoveTheCaret = meta.story({
  args: {
    defaultValue: 5,
  },
  play: async ({ canvas }) => {
    const input = canvas.getByRole('spinbutton');

    await expect(fireEvent.keyDown(input, { key: 'ArrowUp' })).toBe(false);
    await expect(input).toHaveValue('6');
    await expect(fireEvent.keyDown(input, { key: 'ArrowDown' })).toBe(false);
    await expect(input).toHaveValue('5');
  },
});

export const ArrowKeysWhileComposingAreLeftToTheIme = meta.story({
  args: {
    defaultValue: 5,
    onChange: fn(),
  },
  play: async ({ args, canvas }) => {
    const input = canvas.getByRole('spinbutton');

    await expect(
      fireEvent.keyDown(input, { key: 'ArrowDown', isComposing: true }),
    ).toBe(true);
    await expect(
      fireEvent.keyDown(input, { key: 'ArrowUp', isComposing: true }),
    ).toBe(true);
    await expect(input).toHaveValue('5');
    await expect(args.onChange).not.toHaveBeenCalled();
  },
});

export const AcceptsDerivedAttributes = meta.story({
  args: {
    defaultValue: '0.25',
    max: 1,
    min: 0,
    step: 'any',
  },
  render: InFormRender,
  play: async ({ canvas, userEvent }) => {
    const input = canvas.getByRole<HTMLInputElement>('spinbutton');
    await expect(input).toHaveValue('0.25');

    await userEvent.clear(input);
    await userEvent.type(input, '0.125[Tab]');

    await expect(input).toHaveValue('0.125');
    await expect(submittedValue(input)).toBe('0.125');
  },
});

const onFormInput = fn();

// 矢印キーや確定でコードから書き換えた値も input イベントで form に届く。
// この input 自身の onChange は二重に呼ばれない
export const AnnouncesSteppedValueToTheForm = meta.story({
  args: {
    onChange: fn(),
  },
  render: (args) => (
    <form onInput={onFormInput}>
      <NumberField {...args} name="quantity" />
    </form>
  ),
  play: async ({ args, canvas, userEvent }) => {
    onFormInput.mockClear();
    const input = canvas.getByRole('spinbutton');
    await userEvent.click(input);
    await userEvent.keyboard('{ArrowUp}');

    await expect(input).toHaveValue('0');
    await expect(onFormInput).toHaveBeenCalledOnce();
    await expect(args.onChange).toHaveBeenCalledOnce();
  },
});

const order = defineForm({
  fields: {
    count: field.integer({
      required: true,
      min: 1,
      max: 10,
      messages: {
        valueMissing: '数値を入力してください',
        badInput: '数値を入力してください',
        stepMismatch: '整数で入力してください',
        rangeUnderflow: '1以上で入力してください',
        rangeOverflow: '10以下で入力してください',
      },
    }),
    ratio: field.number({
      required: true,
      messages: {
        valueMissing: '数値を入力してください',
        badInput: '数値を入力してください',
      },
    }),
    memo,
  },
});
const orderFields = prepareForm(order);
const received = fn();

const OrderForm = () => (
  <ActionForm definition={order} fields={orderFields} onReceive={received}>
    {(form) => {
      const { count, ratio } = form.fields;
      return (
        <>
          <FormControl
            errorText={count.error}
            label="個数"
            renderInput={(props) => <NumberField {...props} {...count.props} />}
            required={count.required}
          />
          <FormControl
            errorText={ratio.error}
            label="比率"
            renderInput={(props) => <NumberField {...props} {...ratio.props} />}
            required={ratio.required}
          />
          <MemoField field={form.fields.memo} />
        </>
      );
    }}
  </ActionForm>
);

// @k8ordo/form の prepareForm を広げるだけでつながる
export const WithForm = meta.story({
  render: () => <OrderForm />,
  play: async ({ canvas, userEvent }) => {
    const input = (label: string) =>
      canvas.getByLabelText<HTMLInputElement>(label, { exact: false });
    const submit = () =>
      userEvent.click(canvas.getByRole('button', { name: '送信' }));

    await fill(userEvent, input('個数'), '15');
    await expect(input('個数')).toBeValid();

    await userEvent.clear(input('個数'));
    await userEvent.tab();
    await expect(
      await canvas.findByText('数値を入力してください'),
    ).toBeVisible();
    await userEvent.type(input('個数'), '0');
    await waitFor(() =>
      expect(input('個数')).toHaveAttribute('aria-invalid', 'false'),
    );
    await expect(input('個数')).not.toHaveAccessibleDescription();

    // 矢印キーで変えた値を form が知り、reset で描画時の値に戻って isDirty も下りる
    await userEvent.click(canvas.getByRole('button', { name: 'リセット' }));
    await expect(await canvas.findByText('変更なし')).toBeVisible();
    await userEvent.click(input('個数'));
    await userEvent.keyboard('{ArrowUp}');
    await expect(input('個数')).toHaveValue('1');
    await expect(await canvas.findByText('変更あり')).toBeVisible();
    await userEvent.click(canvas.getByRole('button', { name: 'リセット' }));
    await expect(input('個数')).toHaveValue('');
    await expect(await canvas.findByText('変更なし')).toBeVisible();

    // 送信に失敗したら、文字列で返る値を描き直す
    await fill(userEvent, input('個数'), '3');
    await fill(userEvent, input('比率'), '0.25');
    await fill(userEvent, input('メモ'), '却下');
    await submit();
    await expect(await canvas.findByText('却下されました')).toBeVisible();
    await expect(input('個数')).toHaveValue('3');
    await expect(input('比率')).toHaveValue('0.25');

    // step="any" の欄は小数を丸めずに送る
    await fill(userEvent, input('比率'), '1.5');
    await fill(userEvent, input('メモ'), 'よろしく');
    await fill(userEvent, input('個数'), '20');
    await userEvent.keyboard('{Enter}');
    await waitFor(() =>
      expect(received).toHaveBeenLastCalledWith({
        count: 10,
        ratio: 1.5,
        memo: 'よろしく',
      }),
    );
  },
});
