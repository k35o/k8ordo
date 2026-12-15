'use client';

import { clsx } from 'clsx';
import { useCallback, useId, useMemo } from 'react';
import type { ChangeEvent, FC, InputHTMLAttributes, Ref } from 'react';
import { useFormStatus } from 'react-dom';

import { mergeRefs } from '../../../helpers/merge-refs';
import { getMessages } from '../../../i18n/current';
import { useChangeAction } from '../../_internal/change-action';
import {
  describedByWith,
  FieldMessage,
  hasErrorText,
} from '../../_internal/field-message';
import { ignoreClick } from '../../_internal/ignore-changes';
import { CheckIcon } from '../../icons/check';
import { MinusIcon } from '../../icons/minus';

import fieldMessage from '../../_internal/field-message.module.css';
import requiredMark from '../../_internal/required-mark.module.css';
import srOnly from '../../_internal/sr-only.module.css';
import styles from './checkbox.module.css';

type BaseProps = {
  errorText?: string;
  helpText?: string;
  indeterminate?: boolean;
  invalid?: boolean;
  label: string;
  labelHidden?: boolean;
  ref?: Ref<HTMLInputElement>;
  value?: string;
} & Omit<
  InputHTMLAttributes<HTMLInputElement>,
  | 'type'
  | 'className'
  | 'style'
  | 'value'
  | 'onChange'
  | 'defaultChecked'
  | 'checked'
  | 'children'
>;

type ControlledProps = {
  checked: boolean;
  /**
   * Called in a transition with the state the user checked. The box shows it
   * at once and, until a returned promise settles, sets `aria-busy` and
   * ignores further checking.
   */
  changeAction: (checked: boolean) => void | Promise<void>;
  defaultChecked?: never;
};

type UncontrolledProps = {
  defaultChecked?: boolean;
  checked?: never;
  /**
   * Called in a transition with the state the user checked. Until a returned
   * promise settles, the box sets `aria-busy` and ignores further checking.
   */
  changeAction?: (checked: boolean) => void | Promise<void>;
};

type Props = BaseProps & (ControlledProps | UncontrolledProps);

export const Checkbox: FC<Props> = ({
  checked,
  defaultChecked,
  changeAction,
  ...rest
}) => {
  const { value, busy, change } = useChangeAction({
    value: checked,
    defaultValue: defaultChecked ?? false,
    changeAction,
  });
  return (
    <CheckboxField
      {...rest}
      {...(checked === undefined ? { defaultChecked } : { checked: value })}
      aria-busy={busy || undefined}
      busy={busy}
      onChange={(event) => {
        change(event.target.checked);
      }}
    />
  );
};

type FieldProps = BaseProps & {
  checked?: boolean;
  defaultChecked?: boolean;
  busy: boolean;
  onChange: (event: ChangeEvent<HTMLInputElement>) => void;
};

// 箱の集まり（CheckboxGroup、DataTable の行の選択）が、集まりの changeAction を
// 待つ間の印を各箱に渡すための中身
export const CheckboxField: FC<FieldProps> = ({
  'aria-describedby': describedby,
  disabled = false,
  errorText,
  helpText,
  indeterminate = false,
  invalid = false,
  label,
  labelHidden = false,
  required = false,
  checked,
  defaultChecked,
  busy,
  onChange,
  ref,
  ...rest
}) => {
  const messages = getMessages();
  const { pending: formPending } = useFormStatus();
  const pending = formPending || busy;
  const messageId = useId();
  const message = { id: messageId, errorText, helpText };

  // indeterminate は属性ではなく DOM のプロパティにしか無い
  const indeterminateRef = useCallback(
    (input: HTMLInputElement | null) => {
      if (input !== null) input.indeterminate = indeterminate;
    },
    [indeterminate],
  );
  const mergedRef = useMemo(
    () => mergeRefs(ref, indeterminateRef),
    [ref, indeterminateRef],
  );

  const disabledResolved = disabled || pending;
  const invalidResolved = invalid || hasErrorText(errorText);

  return (
    <span className={fieldMessage.field}>
      <label
        className={clsx(
          styles.root,
          labelHidden ? styles.labelHidden : styles.withLabel,
          disabledResolved && styles.disabled,
        )}
        onClickCapture={pending ? ignoreClick : undefined}
      >
        <input
          {...rest}
          {...(checked === undefined ? { defaultChecked } : { checked })}
          aria-describedby={describedByWith(describedby, message)}
          aria-disabled={pending || undefined}
          aria-invalid={invalidResolved}
          className={clsx(srOnly.srOnly, styles.input)}
          disabled={disabled}
          onChange={onChange}
          ref={mergedRef}
          required={required}
          type="checkbox"
        />
        <span
          aria-hidden
          className={clsx(styles.box, invalidResolved && styles.invalid)}
        >
          {indeterminate ? <MinusIcon size="sm" /> : <CheckIcon size="sm" />}
        </span>
        <span className={labelHidden ? srOnly.srOnly : styles.label}>
          {label}
          {required && !labelHidden && (
            <span aria-hidden className={requiredMark.mark}>
              {messages.required}
            </span>
          )}
        </span>
      </label>
      <FieldMessage {...message} />
    </span>
  );
};
