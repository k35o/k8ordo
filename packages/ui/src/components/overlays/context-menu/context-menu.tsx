'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type {
  FC,
  MouseEventHandler,
  PointerEventHandler,
  PropsWithChildren,
  ReactElement,
  RefObject,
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
      // 長押しで開いたあとに、ブラウザの contextmenu が届くことがある（Android の
      // Firefox、Windows のタッチ）。開いた点とフォーカスの戻り先はそのまま保つ
      if (popoverRef.current?.matches(':popover-open') === true) return;
      returnFocusRef.current = returnFocusTo;
      const anchor = triggerRef.current;
      setPoint(anchor === null ? client : toAnchorPoint(anchor, client));
      show();
    },
    [popoverRef, show, triggerRef],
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

export type ContextMenuTriggerProps = {
  onContextMenu: MouseEventHandler<HTMLElement>;
  onPointerDown: PointerEventHandler<HTMLElement>;
  onPointerMove: PointerEventHandler<HTMLElement>;
  onPointerUp: PointerEventHandler<HTMLElement>;
  onPointerCancel: PointerEventHandler<HTMLElement>;
};

const LONG_PRESS_MS = 500;
// iOS の長押し（UILongPressGestureRecognizer）が既定で許す指の動き
const LONG_PRESS_SLOP = 10;

type Press = {
  pointerId: number;
  start: Point;
  element: HTMLElement;
  userSelect: string;
  // 開いたあとも、指を離すまでは文字を選ばせないので、押下は残して待つのだけやめる
  timer: ReturnType<typeof setTimeout> | null;
};

const focusedElement = (): HTMLElement | null => {
  const active = document.activeElement;
  return active instanceof HTMLElement ? active : null;
};

const stopWaiting = (press: Press | null) => {
  if (press?.timer == null) return;
  clearTimeout(press.timer);
  press.timer = null;
};

const endPress = (pressRef: RefObject<Press | null>) => {
  const press = pressRef.current;
  if (press === null) return;
  pressRef.current = null;
  stopWaiting(press);
  press.element.style.userSelect = press.userSelect;
};

const useTriggerProps = (): ContextMenuTriggerProps => {
  const { openAt } = useContextMenu();
  const pressRef = useRef<Press | null>(null);
  useEffect(() => () => endPress(pressRef), []);

  const endPressOf: PointerEventHandler<HTMLElement> = (event) => {
    if (event.pointerId === pressRef.current?.pointerId) endPress(pressRef);
  };

  return {
    onContextMenu: (event) => {
      event.preventDefault();
      stopWaiting(pressRef.current);
      openAt({ x: event.clientX, y: event.clientY }, focusedElement());
    },
    onPointerDown: (event) => {
      if (event.pointerType === 'mouse') return;
      endPress(pressRef);
      if (!event.isPrimary) return;
      const element = event.currentTarget;
      const start = { x: event.clientX, y: event.clientY };
      const press: Press = {
        pointerId: event.pointerId,
        start,
        element,
        userSelect: element.style.userSelect,
        timer: null,
      };
      press.timer = setTimeout(() => {
        press.timer = null;
        openAt(start, focusedElement());
      }, LONG_PRESS_MS);
      pressRef.current = press;
      // iOS と Android の Chrome は、長押しで指の下の単語を選ぶ
      element.style.userSelect = 'none';
    },
    onPointerMove: (event) => {
      const press = pressRef.current;
      if (press?.timer == null || event.pointerId !== press.pointerId) return;
      const moved = Math.hypot(
        event.clientX - press.start.x,
        event.clientY - press.start.y,
      );
      if (moved > LONG_PRESS_SLOP) endPress(pressRef);
    },
    onPointerUp: endPressOf,
    onPointerCancel: endPressOf,
  };
};

export const Trigger: FC<{
  renderItem: (props: ContextMenuTriggerProps) => ReactElement;
}> = ({ renderItem }) => renderItem(useTriggerProps());
