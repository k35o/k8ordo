'use client';

import type { FC, FieldsetHTMLAttributes, Ref } from 'react';
import { useId } from 'react';
import { useFormStatus } from 'react-dom';

import { useChangeAction } from '../../_internal/change-action';
import { cardGroupClass, OptionCard } from '../../_internal/option-card';
import type { CardOption } from '../../_internal/option-card';

export type RadioCardOption = CardOption;

type BaseProps = {
  'aria-labelledby': string;
  invalid?: boolean;
  required?: boolean;
  options: readonly RadioCardOption[];
  ref?: Ref<HTMLFieldSetElement>;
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
  value: string;
  /**
   * Called in a transition with the option the user chose. The cards show it at once and,
   * until a returned promise settles, the group sets `aria-busy` and ignores
   * further changes.
   */
  changeAction: (value: string) => void | Promise<void>;
  defaultValue?: never;
};

type UncontrolledProps = {
  defaultValue?: string;
  value?: never;
  /**
   * Called in a transition with the option the user chose. Until a returned promise settles,
   * the group sets `aria-busy` and ignores further changes.
   */
  changeAction?: (value: string) => void | Promise<void>;
};

type Props = BaseProps & (ControlledProps | UncontrolledProps);

export const RadioCard: FC<Props> = ({
  'aria-labelledby': labelledbyId,
  name,
  disabled = false,
  invalid = false,
  required = false,
  options,
  value,
  defaultValue,
  changeAction,
  ref,
  ...rest
}) => {
  const groupId = useId();
  const isControlled = value !== undefined;
  const { pending: formPending } = useFormStatus();
  const shown = useChangeAction({
    value,
    defaultValue: defaultValue ?? '',
    changeAction,
  });
  const pending = formPending || shown.busy;
  const disabledResolved = disabled || pending;

  return (
    <fieldset
      {...rest}
      aria-busy={shown.busy || undefined}
      aria-invalid={invalid}
      aria-labelledby={labelledbyId}
      className={cardGroupClass(disabledResolved)}
      ref={ref}
      role="radiogroup"
    >
      {options.map((option) => (
        <OptionCard
          disabled={disabled || option.disabled === true}
          id={`${groupId}-${option.value}`}
          input={{
            ...(isControlled
              ? { checked: shown.value === option.value }
              : { defaultChecked: defaultValue === option.value }),
            // 矢印キーのローミングと単一選択はブラウザが name 単位で束ねる。
            // name 未指定でも束ねるために一意な名前を割り当てる。
            name: name ?? groupId,
            onChange: () => {
              shown.change(option.value);
            },
            required,
            type: 'radio',
          }}
          invalid={invalid}
          key={option.value}
          option={option}
          pending={pending}
        />
      ))}
    </fieldset>
  );
};
