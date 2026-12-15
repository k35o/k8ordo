'use client';

import { useLayoutEffect, useMemo } from 'react';
import type {
  FC,
  FocusEvent,
  FocusEventHandler,
  MouseEventHandler,
  PropsWithChildren,
  ReactElement,
  RefCallback,
} from 'react';

import { createSafeContext } from '../../../helpers';
import type { Placement } from '../../../types/variables';
import { useCanHover, useHoverIntent } from '../_internal';
import type { HoverIntent } from '../_internal';
import { PopoverBase } from '../popover';
import {
  listIdOf,
  usePopoverContext,
  usePopoverToggle,
} from '../popover/hooks';
import { bridgeClass } from './bridge';
import { delayGroup } from './delay-group';

import styles from './tooltip.module.css';

const [TooltipIntentProvider, useTooltipIntent] =
  createSafeContext<HoverIntent>('Tooltip: no <Tooltip.Root> above it');

export type TooltipTriggerProps = {
  ref: RefCallback<HTMLElement>;
  onMouseEnter: MouseEventHandler<HTMLElement>;
  onMouseLeave: MouseEventHandler<HTMLElement>;
  onFocus: FocusEventHandler<HTMLElement>;
  onBlur: FocusEventHandler<HTMLElement>;
  'aria-describedby': string;
};

const useTooltipTriggerProps = (): TooltipTriggerProps => {
  // Root の外に置かれたとき、共有のポップオーバーの文ではなく Tooltip の文で
  // 拒むよう、Tooltip 自身の context を先に読む（Content も同じ順）
  const intent = useTooltipIntent();
  const popover = usePopoverContext();
  return useMemo(
    () => ({
      ref: popover.setTriggerRef,
      onMouseEnter: intent.hoverStart,
      onMouseLeave: intent.hoverEnd,
      // キーボード操作は hover と違い誤爆しないため、遅延を挟まず即時に開閉する。
      onFocus: (e: FocusEvent<HTMLElement>) => {
        if (e.target.matches(':focus-visible')) {
          intent.cancel();
          popover.show();
        }
      },
      onBlur: () => {
        intent.cancel();
        popover.hide();
      },
      'aria-describedby': listIdOf(popover.rootId),
    }),
    [popover, intent],
  );
};

const IntentProvider: FC<
  PropsWithChildren<{ openDelay: number; closeDelay: number }>
> = ({ openDelay, closeDelay, children }) => {
  const { show, hide } = usePopoverContext();
  const canHover = useCanHover();
  const intent = useHoverIntent({
    onOpen: show,
    onClose: hide,
    openDelay,
    closeDelay,
    enabled: canHover,
  });
  // useHoverIntent の開く猶予は 1 つの値なので、直前までほかの Tooltip が
  // 出ていたときは、猶予を通さずにここで開く
  const grouped = useMemo<HoverIntent>(
    () => ({
      ...intent,
      hoverStart: () => {
        if (canHover && delayGroup.isWarm()) {
          intent.cancel();
          show();
        } else {
          intent.hoverStart();
        }
      },
    }),
    [intent, canHover, show],
  );
  return (
    <TooltipIntentProvider value={grouped}>{children}</TooltipIntentProvider>
  );
};

type RootBaseProps = PropsWithChildren<{
  placement?: Placement;
  onChange?: (isOpen: boolean) => void;
  /**
   * hover で開くまでの猶予(ms)。ポインタが通過しただけの誤表示を防ぐ。
   * ほかの Tooltip が出ているあいだと、閉じてから 300ms のあいだは待たずに開く。
   */
  openDelay?: number;
  /**
   * hover が外れてから閉じるまでの猶予(ms)。ブリッジ（隙間の当たり判定）が
   * 守れない「content の中央へ斜めに向かう軌跡」を時間側でカバーする。
   */
  closeDelay?: number;
}>;

type ControlledRootProps = {
  isOpen: boolean;
  defaultOpen?: never;
};

type UncontrolledRootProps = {
  defaultOpen?: boolean;
  isOpen?: never;
};

type RootProps = RootBaseProps & (ControlledRootProps | UncontrolledRootProps);

export const Root: FC<RootProps> = ({
  children,
  placement = 'bottom',
  isOpen,
  defaultOpen,
  onChange,
  openDelay = 500,
  closeDelay = 150,
}) => (
  // hint の popover と interestfor は Baseline に無い。auto の popover は、開くと
  // ほかのメニューやポップオーバーを閉じてしまう
  <PopoverBase.Root
    defaultOpen={defaultOpen}
    isOpen={isOpen}
    moveFocus={false}
    onChange={onChange}
    placement={placement}
    popover="manual"
    role="dialog"
  >
    <IntentProvider closeDelay={closeDelay} openDelay={openDelay}>
      {children}
    </IntentProvider>
  </PopoverBase.Root>
);

export const Trigger: FC<{
  renderItem: (props: TooltipTriggerProps) => ReactElement;
}> = ({ renderItem }) => renderItem(useTooltipTriggerProps());

export const Content: FC<PropsWithChildren> = ({ children }) => {
  const intent = useTooltipIntent();
  const popover = usePopoverContext();
  const { popoverRef } = popover;

  usePopoverToggle((isOpen) => {
    const element = popoverRef.current;
    if (element === null) {
      return;
    }
    if (isOpen) {
      delayGroup.opened(element);
    } else {
      delayGroup.closed(element);
    }
  });
  // 開いたまま外れたとき（<Activity> で隠れたときも）は、閉じた toggle を聞く前に
  // 聞き手が外れる
  useLayoutEffect(() => {
    const element = popoverRef.current;
    return () => {
      if (element !== null) {
        delayGroup.closed(element);
      }
    };
  }, [popoverRef]);

  return (
    <PopoverBase.Content
      anchoredClassName={bridgeClass(popover.placement)}
      animation="fade"
      renderItem={({ id }) => (
        // eslint-disable-next-line jsx-a11y/no-noninteractive-element-interactions -- WCAG 1.4.13 のため tooltip 自身へのホバー/フォーカス中は表示を維持する
        <div
          className={styles.content}
          id={id}
          onBlur={popover.hide}
          onFocus={popover.show}
          onMouseEnter={intent.hoverStart}
          onMouseLeave={intent.hoverEnd}
          role="tooltip"
        >
          {children}
        </div>
      )}
    />
  );
};
