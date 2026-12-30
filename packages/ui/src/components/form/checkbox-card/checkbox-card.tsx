'use client';

import type { FC, FieldsetHTMLAttributes, Ref } from 'react';
import { useId } from 'react';
import { useFormStatus } from 'react-dom';

import { useChangeAction } from '../../_internal/change-action';
import { checkedValuesAround } from '../../_internal/checked-values';
import { cardGroupClass, OptionCard } from '../../_internal/option-card';
import type { CardOption } from '../../_internal/option-card';
import { useRequiredName } from '../../_internal/required-name';

export type CheckboxCardOption = CardOption;

type BaseProps = {
  'aria-labelledby': string;
  invalid?: boolean;
  options: readonly CheckboxCardOption[];
  ref?: Ref<HTMLFieldSetElement>;
  // fieldset にも、1 つのチェックボックスにも「1 つ以上」を求める required は無い。
  // 属性には描かず、グループの名前に必須の文言を足して伝える
  required?: boolean;
} & Omit<
  FieldsetHTMLAttributes<HTMLFieldSetElement>,
  | 'className'
  | 'style'
  | 'children'
  | 'onChange'
  | 'defaultValue'
  | 'aria-labelledby'
  | 'role'
>;

type ControlledProps = {
  value: readonly string[];
  /**
   * Called in a transition with the options checked after the user's change. The cards show it at once and,
   * until a returned promise settles, the group sets `aria-busy` and ignores
   * further changes.
   */
  changeAction: (value: string[]) => void | Promise<void>;
  defaultValue?: never;
};

type UncontrolledProps = {
  defaultValue?: readonly string[];
  value?: never;
  /**
   * Called in a transition with the options checked after the user's change. Until a returned promise settles,
   * the group sets `aria-busy` and ignores further changes.
   */
  changeAction?: (value: string[]) => void | Promise<void>;
};

type Props = BaseProps & (ControlledProps | UncontrolledProps);

export const CheckboxCard: FC<Props> = ({
  'aria-labelledby': labelledbyId,
  name,
  disabled = false,
  invalid = false,
  options,
  value,
  defaultValue,
  changeAction,
  ref,
  required = false,
  ...rest
}) => {
  const groupId = useId();
  const named = useRequiredName(labelledbyId, required);
  const isControlled = value !== undefined;
  const { pending: formPending } = useFormStatus();
  const shown = useChangeAction<readonly string[], string[]>({
    value,
    defaultValue: defaultValue ?? [],
    changeAction,
  });
  const pending = formPending || shown.busy;
  const disabledResolved = disabled || pending;

  return (
    <fieldset
      {...rest}
      aria-busy={shown.busy || undefined}
      aria-labelledby={named.labelledby}
      className={cardGroupClass(disabledResolved)}
      ref={ref}
      role="group"
    >
      {options.map((option) => (
        <OptionCard
          disabled={disabled || option.disabled === true}
          id={`${groupId}-${option.value}`}
          input={{
            // role="group" は aria-invalid を持てないので、ボックスごとに付ける
            'aria-invalid': invalid,
            ...(isControlled
              ? { checked: shown.value.includes(option.value) }
              : { defaultChecked: defaultValue?.includes(option.value) }),
            name,
            onChange: (event) => {
              shown.change(checkedValuesAround(event.currentTarget));
            },
            type: 'checkbox',
          }}
          invalid={invalid}
          key={option.value}
          option={option}
          pending={pending}
        />
      ))}
      {named.wording}
    </fieldset>
  );
};
