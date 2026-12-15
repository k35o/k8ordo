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
import { MenuContextProvider } from '../dropdown-menu/hooks';
import { PopoverBase } from '../popover';
import { usePopoverContext, usePopoverToggle } from '../popover/hooks';

type Point = { x: number; y: number };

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

const MenuRoot: FC<PropsWithChildren> = ({ children }) => {
  const { show, hide, popoverRef, setTriggerRef } = usePopoverContext();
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
    (next: Point, returnFocusTo: HTMLElement | null) => {
      returnFocusRef.current = returnFocusTo;
      setPoint(next);
      show();
    },
    [show],
  );
  const contextValue = useMemo(() => ({ openAt }), [openAt]);

  return (
    <ContextMenuProvider value={contextValue}>
      <MenuContextProvider value={{ ...nav, closeRoot: hide }}>
        {/* メニューを出す点。Popover はここを anchor にし、画面からはみ出せば反転する */}
        <span
          aria-hidden
          ref={setTriggerRef}
          style={{ position: 'fixed', left: point.x, top: point.y }}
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
