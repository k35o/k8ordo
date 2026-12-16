'use client';

import { clsx } from 'clsx';
import { useMemo, useOptimistic, useRef, useState } from 'react';
import type { FC, InputHTMLAttributes, Ref } from 'react';
import { useFormStatus } from 'react-dom';

import { mergeRefs } from '../../../helpers/merge-refs';
import { useHydrated } from '../../../hooks/hydrated';
import { getMessages } from '../../../i18n/current';
import { commitInputValue } from '../../../internal/commit-input-value';
import { useChangeAction } from '../../_internal/change-action';
import { CalendarIcon } from '../../icons/calendar';
import { Popover } from '../../overlays/popover';
import { Calendar } from '../calendar';

import focusRing from '../../_internal/focus-ring.module.css';
import styles from './date-picker.module.css';

type BaseProps = {
  invalid?: boolean;
  /**
   * Called in a transition with the date the user entered or picked
   * (`YYYY-MM-DD`, `''` when cleared). The field shows it at once and, until a
   * returned promise settles, sets `aria-busy` and stays read-only.
   */
  changeAction?: (value: string) => void | Promise<void>;
  ref?: Ref<HTMLInputElement>;
} & Omit<
  InputHTMLAttributes<HTMLInputElement>,
  | 'className'
  | 'style'
  | 'type'
  | 'value'
  | 'defaultValue'
  | 'onChange'
  | 'children'
>;

type ControlledProps = {
  /** `YYYY-MM-DD`。未入力は `''`。 */
  value: string;
  defaultValue?: never;
};

type UncontrolledProps = {
  defaultValue?: string;
  value?: never;
};

type Props = BaseProps & (ControlledProps | UncontrolledProps);

const asDate = (bound: number | string | undefined): string | undefined =>
  bound === undefined ? undefined : String(bound);

export const DatePicker: FC<Props> = ({
  invalid = false,
  value,
  defaultValue,
  changeAction,
  disabled = false,
  readOnly = false,
  min,
  max,
  ref,
  ...rest
}) => {
  const messages = getMessages();
  const { pending: formPending } = useFormStatus();
  const shown = useChangeAction({
    value,
    defaultValue: defaultValue ?? '',
    changeAction,
  });
  const pending = formPending || shown.busy;
  const inputRef = useRef<HTMLInputElement>(null);
  const mergedRef = useMemo(() => mergeRefs(inputRef, ref), [ref]);
  const [isOpen, setIsOpen] = useState(false);
  // カレンダーで選ぶと、その changeAction を待つ transition の中で閉じる。待つ間も
  // 閉じて見せるよう、閉じたことは楽観値で先に出す
  const [isOpenShown, setIsOpenShown] = useOptimistic(isOpen);
  // 開いた時点の入力値。カレンダーは開くたびに作り直し、その値の月から始める
  const [openedWith, setOpenedWith] = useState('');
  const locked = disabled || readOnly || pending;
  const hydrated = useHydrated();

  return (
    <div
      className={clsx(
        styles.root,
        invalid && styles.invalid,
        (disabled || pending) && styles.disabled,
        readOnly && styles.readOnly,
        focusRing.ringWithin,
      )}
    >
      <input
        aria-busy={shown.busy || undefined}
        aria-invalid={invalid}
        className={styles.input}
        {...(value === undefined ? { defaultValue } : { value: shown.value })}
        disabled={disabled}
        max={max}
        min={min}
        onChange={(event) => {
          shown.change(event.target.value);
        }}
        readOnly={pending || readOnly}
        ref={mergedRef}
        {...rest}
        type="date"
      />
      <Popover.Root
        isOpen={isOpenShown}
        onChange={(next) => {
          if (next) {
            setOpenedWith(inputRef.current?.value ?? '');
          }
          setIsOpen(next);
        }}
        placement="bottom-end"
      >
        <Popover.Trigger
          renderItem={(props) => (
            // カレンダーは開いてから描くので、スクリプトが動く前に開くと空になる。
            // 動く前は入力欄自身の日付の選択に任せる
            <button
              {...props}
              aria-label={messages.datePickerOpen}
              popoverTarget={hydrated ? props.popoverTarget : undefined}
              className={clsx(
                styles.trigger,
                focusRing.ringNoBorder,
                locked && styles.locked,
              )}
              disabled={locked}
              type="button"
            >
              <CalendarIcon size="sm" />
            </button>
          )}
        />
        <Popover.Content label={messages.datePickerDialog}>
          <div className={styles.dialog}>
            {isOpenShown ? (
              <Calendar
                changeAction={(next) => {
                  setIsOpenShown(false);
                  setIsOpen(false);
                  const input = inputRef.current;
                  if (input !== null) {
                    commitInputValue(input, next);
                  }
                  return shown.run(next);
                }}
                defaultValue={openedWith}
                max={asDate(max)}
                min={asDate(min)}
              />
            ) : null}
          </div>
        </Popover.Content>
      </Popover.Root>
    </div>
  );
};
