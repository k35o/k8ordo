import { clsx } from 'clsx';
import type { ComponentPropsWithoutRef, FC, ReactNode } from 'react';

import { CheckIcon } from '../icons/check';
import { ignoreClick } from './ignore-changes';

import styles from './option-card.module.css';
import srOnly from './sr-only.module.css';

export type CardOption = Readonly<{
  value: string;
  label: string;
  description?: string;
  visual?: ReactNode;
  disabled?: boolean;
}>;

export const cardGroupClass = (disabled: boolean): string =>
  clsx(styles.root, disabled && styles.rootDisabled);

/** CheckboxCard と RadioCard の 1 枚。違うのは input と印だけ */
export const OptionCard: FC<{
  option: CardOption;
  id: string;
  invalid: boolean;
  disabled: boolean;
  pending: boolean;
  input: ComponentPropsWithoutRef<'input'> & { type: 'checkbox' | 'radio' };
}> = ({ option, id, invalid, disabled, pending, input }) => {
  const hasDescription =
    option.description !== undefined && option.description !== '';
  const hasVisual = option.visual !== undefined && option.visual !== null;
  return (
    <label
      className={clsx(
        styles.card,
        invalid && styles.invalid,
        (disabled || pending) && styles.disabled,
      )}
      id={id}
      onClickCapture={pending ? ignoreClick : undefined}
    >
      <input
        {...input}
        aria-describedby={hasDescription ? `${id}-description` : undefined}
        aria-disabled={pending || undefined}
        aria-labelledby={`${id}-label`}
        className={clsx(srOnly.srOnly, styles.input)}
        disabled={disabled}
        value={option.value}
      />
      {hasVisual ? (
        <span aria-hidden className={styles.visual}>
          {option.visual}
        </span>
      ) : null}
      <span className={styles.text}>
        <span className={styles.label} id={`${id}-label`}>
          {option.label}
        </span>
        {hasDescription ? (
          <span className={styles.description} id={`${id}-description`}>
            {option.description}
          </span>
        ) : null}
      </span>
      <span
        aria-hidden
        className={clsx(
          styles.mark,
          input.type === 'radio' ? styles.round : styles.box,
        )}
      >
        {input.type === 'radio' ? (
          <span className={styles.dot} />
        ) : (
          <CheckIcon size="sm" />
        )}
      </span>
    </label>
  );
};
