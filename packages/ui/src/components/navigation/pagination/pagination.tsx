'use client';

import type { FC, HTMLAttributes, Ref } from 'react';
import { startTransition, useOptimistic } from 'react';

import { getMessages } from '../../../i18n/current';
import { useChangeAction } from '../../_internal/change-action';
import { Button } from '../../buttons/button';
import { Spinner } from '../../feedback/spinner';
import { ChevronLeftIcon } from '../../icons/chevron-left';
import { ChevronRightIcon } from '../../icons/chevron-right';

import styles from './pagination.module.css';

type BaseProps = {
  totalPages: number;
  /**
   * Called in a transition with the page the user moved to. The status shows
   * it at once and, until a returned promise settles, the pressed button
   * shows a spinner and ignores presses, and the other one is disabled.
   */
  changeAction?: (page: number) => void | Promise<void>;
  disabled?: boolean;
  prevLabel?: string;
  nextLabel?: string;
  label?: string;
  ref?: Ref<HTMLElement>;
} & Omit<
  HTMLAttributes<HTMLElement>,
  | 'className'
  | 'style'
  | 'onChange'
  | 'children'
  | 'aria-label'
  | 'defaultValue'
>;

type ControlledProps = {
  /** The page shown, from 1 (controlled). */
  value: number;
  defaultValue?: never;
};

type UncontrolledProps = {
  /** The page shown first, from 1 (uncontrolled). */
  defaultValue?: number;
  value?: never;
};

type Props = BaseProps & (ControlledProps | UncontrolledProps);

export const Pagination: FC<Props> = ({
  totalPages,
  value,
  defaultValue,
  changeAction,
  disabled = false,
  prevLabel,
  nextLabel,
  label,
  ref,
  ...rest
}) => {
  const messages = getMessages();
  const page = useChangeAction({
    value,
    defaultValue: defaultValue ?? 1,
    changeAction,
  });
  // 待つ間はもう一方だけを disabled にする。押した方を disabled にすると、
  // Chromium がフォーカスを body へ落とす
  const [pressed, setPressed] = useOptimistic<'previous' | 'next' | null>(null);
  const safeTotal = Math.max(1, totalPages);
  const safeCurrent = Math.min(Math.max(1, page.value), safeTotal);
  const isFirst = safeCurrent <= 1;
  const isLast = safeCurrent >= safeTotal;
  const go = (direction: 'previous' | 'next', next: number) => {
    if (page.busy) return;
    startTransition(() => {
      setPressed(direction);
      return page.run(next);
    });
  };
  const iconOf = (direction: 'previous' | 'next') =>
    page.busy && pressed === direction ? (
      <Spinner size="sm" />
    ) : (
      <span className={styles.chevron}>
        {direction === 'previous' ? (
          <ChevronLeftIcon size="sm" />
        ) : (
          <ChevronRightIcon size="sm" />
        )}
      </span>
    );

  return (
    <nav
      {...rest}
      aria-busy={page.busy || undefined}
      aria-label={label ?? messages.paginationLabel}
      ref={ref}
    >
      <div className={styles.row}>
        <Button
          aria-disabled={isFirst}
          color="base"
          disabled={disabled || (page.busy && pressed !== 'previous')}
          onClick={() => {
            go('previous', safeCurrent - 1);
          }}
          size="sm"
          startIcon={iconOf('previous')}
          variant="skeleton"
        >
          {prevLabel ?? messages.paginationPrevious}
        </Button>
        <p aria-live="polite" className={styles.status}>
          <span className={styles.current}>{safeCurrent}</span>
          <span className={styles.slash}>/</span>
          <span>{safeTotal}</span>
        </p>
        <Button
          aria-disabled={isLast}
          color="base"
          disabled={disabled || (page.busy && pressed !== 'next')}
          endIcon={iconOf('next')}
          onClick={() => {
            go('next', safeCurrent + 1);
          }}
          size="sm"
          variant="skeleton"
        >
          {nextLabel ?? messages.paginationNext}
        </Button>
      </div>
    </nav>
  );
};
