'use client';

import { useCallback, useMemo, useRef, useState } from 'react';
import type {
  FC,
  MouseEventHandler,
  PropsWithChildren,
  ReactElement,
} from 'react';

import { createSafeContext } from '../../../helpers/create-safe-context';
import { useClickAway } from '../../../hooks/click-away';
import { useListNavigation } from '../_internal';
import { fixedOriginOf } from '../_internal/fixed-origin';
import type { Point } from '../_internal/fixed-origin';
import { MenuContextProvider } from '../dropdown-menu/hooks';
import { PopoverBase } from '../popover';
import { usePopoverContext, usePopoverToggle } from '../popover/hooks';

import styles from './context-menu.module.css';

const [ContextMenuProvider, useContextMenu] = createSafeContext<{
  openAt: (point: Point, returnFocusTo: HTMLElement | null) => void;
}>('ContextMenu: no <ContextMenu.Root> above it');

type RootBaseProps = PropsWithChildren<{
  onChange?: (isOpen: boolean) => void;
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

// auto の popover にはしない。macOS と Linux では contextmenu が右ボタンを
// 押したときに届き、Firefox と WebKit はそこで開いた auto の popover を、離した
// pointerup の light dismiss で閉じる。外側のクリックと Escape は自分で受ける
export const Root: FC<RootProps> = ({
  children,
  isOpen,
  defaultOpen,
  onChange,
}) => (
  <PopoverBase.Root
    defaultOpen={defaultOpen}
    isOpen={isOpen}
    onChange={onChange}
    placement="bottom-start"
    popover="manual"
    role="menu"
  >
    <MenuRoot>{children}</MenuRoot>
  </PopoverBase.Root>
);

const toAnchorPoint = (anchor: HTMLElement, client: Point): Point => {
  const origin = fixedOriginOf(anchor);
  return { x: client.x - origin.x, y: client.y - origin.y };
};

const MenuRoot: FC<PropsWithChildren> = ({ children }) => {
  const { show, hide, popoverRef, triggerRef, setTriggerRef } =
    usePopoverContext();
  const [point, setPoint] = useState<Point>({ x: 0, y: 0 });
  const returnFocusRef = useRef<HTMLElement | null>(null);
  const [activeId, setActiveId] = useState<string | null>(null);
  const nav = useListNavigation({
    activeId,
    setActiveId,
  });

  // メニューの anchor は見えない点なので、Popover はそこへフォーカスを戻せない。
  // 閉じたときフォーカスがまだメニューの中（隠れた項目）か行き場を失っていたら、
  // 開く前にフォーカスがあった要素へ戻す。外側をクリックして閉じたときは、
  // クリックした先のフォーカスを奪わない
  usePopoverToggle((open) => {
    if (open) {
      nav.activateInitial();
      return;
    }
    nav.reset();
    const active = document.activeElement;
    if (
      active === null ||
      active === document.body ||
      active.closest('[role="menu"]') !== null
    ) {
      returnFocusRef.current?.focus();
    }
  });

  useClickAway(popoverRef, hide);

  const openAt = useCallback(
    (client: Point, returnFocusTo: HTMLElement | null) => {
      returnFocusRef.current = returnFocusTo;
      const anchor = triggerRef.current;
      setPoint(anchor === null ? client : toAnchorPoint(anchor, client));
      show();
    },
    [show, triggerRef],
  );
  const contextValue = useMemo(() => ({ openAt }), [openAt]);

  return (
    <ContextMenuProvider value={contextValue}>
      <MenuContextProvider value={{ ...nav, closeRoot: hide }}>
        {/* メニューを出す点。Popover はここを anchor にし、画面からはみ出せば反転する */}
        <span
          aria-hidden
          className={styles.point}
          data-x={point.x}
          data-y={point.y}
          ref={setTriggerRef}
        />
        {children}
      </MenuContextProvider>
    </ContextMenuProvider>
  );
};

export const Trigger: FC<{
  renderItem: (props: {
    onContextMenu: MouseEventHandler<HTMLElement>;
  }) => ReactElement;
}> = ({ renderItem }) => {
  const { openAt } = useContextMenu();
  return renderItem({
    onContextMenu: (event) => {
      event.preventDefault();
      const active = document.activeElement;
      openAt(
        { x: event.clientX, y: event.clientY },
        active instanceof HTMLElement ? active : null,
      );
    },
  });
};
