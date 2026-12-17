'use client';

import { clsx } from 'clsx';
import {
  useCallback,
  useEffect,
  useEffectEvent,
  useId,
  useLayoutEffect,
  useRef,
  useState,
} from 'react';
import type {
  FC,
  FocusEvent,
  PropsWithChildren,
  ReactElement,
  ReactNode,
} from 'react';

import { readWritingMode } from '../../../hooks';
import type { WritingMode } from '../../../hooks';
import { usePopoverFocus } from '../../../internal/popover-focus';
import type { Placement } from '../../../types/variables';
import { contentAnchorClass, flowOf } from './anchor-positioning';
import type { Flow } from './anchor-positioning';
import {
  PopoverProvider,
  popoverIdOf,
  usePopoverContent,
  usePopoverContext,
  usePopoverTrigger,
} from './hooks';
import type { PopoverContentProps, PopoverTriggerProps } from './hooks';

import highContrast from '../../_internal/high-contrast.module.css';
import styles from './popover.module.css';

export type { PopoverTriggerProps } from './hooks';

export const Root: FC<
  PropsWithChildren<{
    placement?: Placement;
    role?: 'dialog' | 'menu' | 'listbox';
    flipDisabled?: boolean;
    popover?: 'auto' | 'manual' | 'hint';
    moveFocus?: boolean;
    isOpen?: boolean;
    defaultOpen?: boolean;
    onChange?: (isOpen: boolean) => void;
  }>
> = ({
  children,
  role = 'menu',
  placement = 'bottom-start',
  flipDisabled = false,
  popover = 'auto',
  moveFocus = true,
  isOpen,
  defaultOpen = false,
  onChange,
}) => {
  const id = useId();
  const popoverRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLElement | null>(null);
  const setTriggerRef = useCallback((node: HTMLElement | null) => {
    triggerRef.current = node;
  }, []);

  // 現在の表示状態を :popover-open で確かめてから呼ぶ。showPopover /
  // hidePopover は既にその状態のときに InvalidStateError を投げる。
  // source に trigger を渡すと、trigger が content の暗黙のアンカーになる。
  // trigger に anchor-name を書き込まないので、同じ要素を trigger にする
  // 別の Popover や Tooltip、利用者の anchor-name と取り合わない。
  const show = useCallback(() => {
    const element = popoverRef.current;
    if (element && !element.matches(':popover-open')) {
      element.showPopover({ source: triggerRef.current ?? undefined });
    }
  }, []);
  const hide = useCallback(() => {
    const element = popoverRef.current;
    if (element?.matches(':popover-open') === true) {
      element.hidePopover();
    }
  }, []);

  return (
    <PopoverProvider
      value={{
        rootId: id,
        role,
        popover,
        moveFocus,
        isOpen,
        defaultOpen,
        onChange,
        placement,
        flipDisabled,
        popoverRef,
        triggerRef,
        setTriggerRef,
        show,
        hide,
      }}
    >
      {children}
    </PopoverProvider>
  );
};

export const Content: FC<{
  renderItem: (props: PopoverContentProps) => ReactElement;
  // 開閉アニメーション。scale=ポップ（既定）、fade=フェード（Tooltip 用）。
  animation?: 'scale' | 'fade';
  // 位置を決める popover の要素そのものに付けるクラス。暗黙のアンカーを
  // 継ぐ疑似要素（Tooltip のブリッジ）を描くためにだけ使う。
  anchoredClassName?: string;
}> = ({ renderItem, animation = 'scale', anchoredClassName }) => {
  const {
    rootId,
    popover,
    moveFocus,
    isOpen,
    defaultOpen,
    onChange,
    placement,
    flipDisabled,
    popoverRef,
    triggerRef,
    show,
    hide,
  } = usePopoverContext();
  const itemProps = usePopoverContent();

  // content は popover で top-layer に出すため、trigger 側の writing-mode を
  // 継承しない。中の部品は親の --writing を style クエリで読むので、縦書きなら
  // .writing-v を付けて writing-mode と --writing を渡す。trigger は中身に合わせて縮むことが多く、書字方向が
  // 切り替わってもサイズの変化では検出できないので、開く瞬間に読む。
  const [writingMode, setWritingMode] = useState<WritingMode>('horizontal');
  const writingClass = writingMode === 'vertical' ? 'writing-v' : undefined;

  // Firefox は position-area とその揃えを、包含ブロック（画面）ではなく DOM の
  // 親の書字方向で解く（https://bugzilla.mozilla.org/show_bug.cgi?id=2019601）。
  // ページの一部だけを縦書きや右から左にした中では、物理のキーワードでも左右に
  // ずれる。popover を画面と同じ向き（body の向き）の箱で包み、popover 自身には
  // トリガーの向きを戻す
  const [flows, setFlows] = useState<{ page: Flow; trigger: Flow } | null>(
    null,
  );

  // 開け閉めの途中（beforetoggle から toggle まで）は、ブラウザが向かっている
  // 状態。beforetoggle で知らせた onChange で isOpen を変えると、その描画が
  // beforetoggle の中で走り、開け閉めの途中の popover をもう一度開け閉めしようと
  // して InvalidStateError になる。途中は手を出さず、toggle で isOpen に合わせ直す
  const headingRef = useRef<'open' | 'closed' | null>(null);
  // isOpen に合わせたときと <Activity> で隠れたときは、自分で開け閉めしたので
  // onChange で知らせない。知らせるのはブラウザで起きた開閉だけ
  const quietRef = useRef(false);
  const drive = useCallback(
    (open: boolean) => {
      if (
        headingRef.current !== null ||
        popoverRef.current?.matches(':popover-open') === open
      ) {
        return;
      }
      quietRef.current = true;
      try {
        if (open) {
          show();
        } else {
          hide();
        }
      } finally {
        quietRef.current = false;
      }
    },
    [popoverRef, show, hide],
  );

  // manual の popover には close watcher が無いので、自分で 1 つ持つ。
  // 開いた直後の Escape にも間に合うよう、toggle ではなく beforetoggle で作る
  const closeWatcherRef = useRef<CloseWatcher | null>(null);
  const destroyCloseWatcher = useCallback(() => {
    closeWatcherRef.current?.destroy();
    closeWatcherRef.current = null;
  }, []);

  // 閉じたことは beforetoggle のその場で知らせる。後のタスクで届く toggle を
  // 待つと、閉じた直後に <Activity> で隠れたときに知らせが届かない
  const handleBeforeToggle = useEffectEvent((event: ToggleEvent) => {
    const element = popoverRef.current;
    if (!element) {
      return;
    }
    headingRef.current = event.newState === 'open' ? 'open' : 'closed';
    if (event.newState === 'open') {
      const trigger = triggerRef.current;
      if (trigger) {
        setWritingMode(readWritingMode(trigger));
        setFlows({
          page: flowOf(trigger.ownerDocument.body),
          trigger: flowOf(trigger),
        });
      }
      if (popover === 'manual') {
        destroyCloseWatcher();
        const watcher = new CloseWatcher();
        watcher.addEventListener('close', hide);
        closeWatcherRef.current = watcher;
      }
    } else if (popover === 'manual') {
      destroyCloseWatcher();
      // manual の popover は、中で開いた auto の popover（サブメニュー）を
      // 道連れに閉じない
      for (const nested of element.querySelectorAll<HTMLElement>(
        ':popover-open',
      )) {
        nested.hidePopover();
      }
    }
    if (!quietRef.current) {
      onChange?.(event.newState === 'open');
    }
  });

  const handleToggle = useEffectEvent(() => {
    headingRef.current = null;
    if (isOpen !== undefined) {
      drive(isOpen);
    }
  });

  // 非制御の開閉はブラウザだけが持つ。<Activity> で隠れると後始末で閉じるので、
  // 表示し直したときに開き直せるよう、閉じる直前の状態だけを覚えておく
  const reopenRef = useRef(defaultOpen);
  const reopen = useEffectEvent(() => {
    if (isOpen === undefined && reopenRef.current) {
      drive(true);
    }
  });
  // 描いた直後のイベント（ContextMenu を開く右クリック）で開いても beforetoggle を
  // 聞き逃さないよう、commit と同時に付ける
  useLayoutEffect(() => {
    const element = popoverRef.current;
    if (!element) {
      return undefined;
    }
    const beforeToggle = (event: ToggleEvent) => {
      handleBeforeToggle(event);
    };
    const toggle = () => {
      handleToggle();
    };
    element.addEventListener('beforetoggle', beforeToggle);
    element.addEventListener('toggle', toggle);
    reopen();
    return () => {
      element.removeEventListener('beforetoggle', beforeToggle);
      element.removeEventListener('toggle', toggle);
      headingRef.current = null;
      destroyCloseWatcher();
      reopenRef.current = element.matches(':popover-open');
      if (reopenRef.current) {
        element.hidePopover();
      }
    };
  }, [popoverRef, destroyCloseWatcher]);

  useEffect(() => {
    if (isOpen !== undefined) {
      drive(isOpen);
    }
  }, [isOpen, drive]);

  usePopoverFocus(popoverRef, triggerRef, moveFocus);

  // Tab でメニュー外へ抜けたら閉じる。ブラウザはフォーカスが外れても popover を
  // 閉じない。relatedTarget が null のケース（外側クリックや hidePopover で焦点が
  // body へ落ちる）は Tab 移動と区別できないので閉じず、外側クリックは
  // light dismiss（manual では使う側）に任せる。
  const handleFocusOut = (event: FocusEvent<HTMLDivElement>) => {
    const next = event.relatedTarget;
    if (
      next === null ||
      event.currentTarget.contains(next) ||
      triggerRef.current?.contains(next) === true
    ) {
      return;
    }
    hide();
  };

  return (
    <div
      className={clsx(styles.flow, flows?.page.writingModeClass)}
      dir={flows?.page.direction}
    >
      <div
        className={clsx(
          styles.root,
          animation === 'fade' ? styles.fade : styles.scale,
          contentAnchorClass(placement, flipDisabled),
          writingClass,
          flows?.trigger.writingModeClass,
          anchoredClassName,
        )}
        dir={flows?.trigger.direction}
        id={popoverIdOf(rootId)}
        onBlur={moveFocus ? handleFocusOut : undefined}
        popover={popover}
        ref={popoverRef}
      >
        {renderItem(itemProps)}
      </div>
    </div>
  );
};

export const Trigger: FC<{
  renderItem: (props: PopoverTriggerProps) => ReactElement;
}> = ({ renderItem }) => renderItem(usePopoverTrigger());

type PublicRootBaseProps = PropsWithChildren<{
  placement?: Placement;
  flipDisabled?: boolean;
  onChange?: (isOpen: boolean) => void;
}>;

type ControlledPublicRootProps = {
  isOpen: boolean;
  defaultOpen?: never;
};

type UncontrolledPublicRootProps = {
  defaultOpen?: boolean;
  isOpen?: never;
};

type PublicRootProps = PublicRootBaseProps &
  (ControlledPublicRootProps | UncontrolledPublicRootProps);

export const PublicRoot: FC<PublicRootProps> = ({
  children,
  placement = 'bottom-start',
  flipDisabled = false,
  isOpen,
  defaultOpen = false,
  onChange,
}) => (
  <Root
    defaultOpen={defaultOpen}
    flipDisabled={flipDisabled}
    isOpen={isOpen}
    onChange={onChange}
    placement={placement}
    role="dialog"
  >
    {children}
  </Root>
);

export const PublicContent: FC<{
  /** パネルの名前。`aria-label` になる。 */
  label: string;
  children: ReactNode;
}> = ({ label, children }) => (
  <Content
    renderItem={({ id }) => (
      <div
        aria-label={label}
        className={clsx(styles.surface, highContrast.edge)}
        id={id}
        role="dialog"
      >
        {children}
      </div>
    )}
  />
);
