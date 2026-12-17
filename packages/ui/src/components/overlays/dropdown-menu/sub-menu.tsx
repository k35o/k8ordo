'use client';

import { clsx } from 'clsx';
import {
  useEffectEvent,
  useId,
  useLayoutEffect,
  useRef,
  useState,
} from 'react';
import type {
  FC,
  FocusEvent,
  KeyboardEvent,
  PointerEvent,
  PropsWithChildren,
} from 'react';

import { mergeRefs } from '../../../helpers';
import type { Placement } from '../../../types/variables';
import { ChevronRightIcon } from '../../icons/chevron-right';
import { useCanHover, useHoverIntent, useListNavigation } from '../_internal';
import {
  arrowKeyOf,
  oppositeOf,
  readListFlow,
} from '../_internal/use-list-navigation';
import { PopoverBase } from '../popover';
import {
  popoverIdOf,
  usePopoverContext,
  usePopoverToggle,
} from '../popover/hooks';
import { MenuContextProvider, useMenuContext } from './hooks';
import { anchoredClass, itemClass, panelClass } from './shared';
import { useSafeTriangle } from './use-safe-triangle';

import styles from './sub-menu.module.css';

const SUBMENU_CLOSE_DELAY = 150;

export type SubMenuProps = PropsWithChildren<{
  label: string;
}>;

// サブメニューは行の終わり側に開き、その側の矢印キーで開いて、反対側で閉じる。
// 右から左の一覧では左右が、縦書きでは上下が、その向きになる
const openKeyOf = (element: Element): string =>
  arrowKeyOf(readListFlow(element).inlineEnd);

const closeKeyOf = (element: Element): string =>
  arrowKeyOf(oppositeOf(readListFlow(element).inlineEnd));

export const SubMenu: FC<SubMenuProps> = ({ label, children }) => {
  // メニューの外に置かれたとき、共有のポップオーバーの文ではなくメニューの文で
  // 拒むよう、親のメニューを先に読む
  const parentMenu = useMenuContext();
  const [placement, setPlacement] = useState<Placement>('right-start');
  // hover で開いたときにフォーカスを奪わない。キーボードで開いたときだけ
  // 先頭の項目へ送る
  return (
    <PopoverBase.Root moveFocus={false} placement={placement} role="menu">
      <SubMenuInner
        label={label}
        onPlacement={setPlacement}
        parentMenu={parentMenu}
      >
        {children}
      </SubMenuInner>
    </PopoverBase.Root>
  );
};

const SubMenuInner: FC<
  PropsWithChildren<{
    label: string;
    onPlacement: (placement: Placement) => void;
    parentMenu: ReturnType<typeof useMenuContext>;
  }>
> = ({ label, onPlacement, parentMenu, children }) => {
  const id = useId();
  const popover = usePopoverContext();
  const canHover = useCanHover('(hover: hover) and (pointer: fine)');
  const triggerRef = useRef<HTMLButtonElement | null>(null);
  const panelRef = useRef<HTMLDivElement | null>(null);
  const safeTriangleRef = useRef<HTMLSpanElement | null>(null);

  const intent = useHoverIntent({
    onOpen: popover.show,
    onClose: popover.hide,
    closeDelay: SUBMENU_CLOSE_DELAY,
    enabled: canHover,
  });

  const [activeId, setActiveId] = useState<string | null>(null);
  const nav = useListNavigation({
    activeId,
    setActiveId,
  });

  // moveFocus を使わない（hover 開時にフォーカスを奪わせないため）ので、
  // 閉じたときにフォーカスがサブメニュー内で行き場を失っていたらトリガーへ戻す。
  // 復帰はキーボードで開いた（＝フォーカスを送り込んだ）場合に限る。閉じた後の
  // フォーカスは Chromium では body へ落ちるが、Safari はクリックでボタンに
  // フォーカスを当てないので body を「喪失」とみなすと hover だけの操作でも
  // 奪ってしまう。
  const openedByKeyboardRef = useRef(false);
  usePopoverToggle((open) => {
    if (open) {
      return;
    }
    intent.cancel();
    nav.reset();
    const byKeyboard = openedByKeyboardRef.current;
    openedByKeyboardRef.current = false;
    if (!byKeyboard) {
      return;
    }
    const active = document.activeElement;
    if (
      active === null ||
      active === document.body ||
      (panelRef.current?.contains(active) ?? false)
    ) {
      triggerRef.current?.focus();
    }
  });

  // 開く側は書字方向で決まるので、開く直前に読む。beforetoggle の中の更新は
  // 描く前に反映されるので、逆側に一瞬出ることはない
  const { popoverRef } = popover;
  const handleBeforeToggle = useEffectEvent((event: ToggleEvent) => {
    const trigger = triggerRef.current;
    if (event.newState === 'open' && trigger !== null) {
      onPlacement(`${readListFlow(trigger).inlineEnd}-start`);
    }
  });
  useLayoutEffect(() => {
    const element = popoverRef.current;
    if (element === null) {
      return undefined;
    }
    const listener = (event: ToggleEvent) => {
      handleBeforeToggle(event);
    };
    element.addEventListener('beforetoggle', listener);
    return () => {
      element.removeEventListener('beforetoggle', listener);
    };
  }, [popoverRef]);

  const openByKeyboard = () => {
    openedByKeyboardRef.current = true;
    popover.show();
    nav.activateFirst();
  };

  const handleTriggerKeyDown = (event: KeyboardEvent<HTMLButtonElement>) => {
    if (
      event.key === 'Enter' ||
      event.key === ' ' ||
      event.key === openKeyOf(event.currentTarget)
    ) {
      event.preventDefault();
      openByKeyboard();
    }
  };

  const navContentProps = nav.getContentProps();
  const handlePanelKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.key === closeKeyOf(event.currentTarget)) {
      event.preventDefault();
      event.stopPropagation();
      popover.hide();
      return;
    }
    navContentProps.onKeyDown(event);
    // サブメニューで受けたキー（移動と typeahead）で、親メニューのリスト
    // ナビゲーションまで動かさない。
    if (event.isDefaultPrevented()) {
      event.stopPropagation();
    }
  };

  const updateSafeTriangle = useSafeTriangle(panelRef, safeTriangleRef);

  // mouseenter で開くと、キーで送ったメニューが止まったポインタの下を流れた
  // だけで開いてしまう。項目と同じく、ポインタを動かしたときだけ開く
  const handleTriggerPointerMove = (event: PointerEvent<HTMLButtonElement>) => {
    if (event.pointerType === 'mouse') {
      intent.hoverStart();
    }
    updateSafeTriangle(event);
  };

  // 指して開いたまま矢印キーで隣の項目へ移ると、開いたトリガーと移った先が
  // 両方強調される。サブメニューの中へ移ったとき以外は閉じる
  const handleTriggerBlur = (event: FocusEvent<HTMLButtonElement>) => {
    const next = event.relatedTarget;
    if (next === null || (panelRef.current?.contains(next) ?? false)) {
      return;
    }
    popover.hide();
  };

  const parentItemProps = parentMenu.getItemProps(id);

  return (
    <>
      <button
        aria-haspopup="menu"
        className={clsx(itemClass, styles.trigger)}
        onBlur={handleTriggerBlur}
        onKeyDown={handleTriggerKeyDown}
        onMouseLeave={intent.hoverEnd}
        onPointerMove={handleTriggerPointerMove}
        popoverTarget={popoverIdOf(popover.rootId)}
        // hover で開いた直後のクリックで閉じてしまわないよう、クリックは開く専用。
        // 閉じる操作は light dismiss / Escape / 閉じる側の矢印キーが担う。
        popoverTargetAction="show"
        role="menuitem"
        type="button"
        {...parentItemProps}
        ref={mergeRefs(triggerRef, popover.setTriggerRef, parentItemProps.ref)}
      >
        <span>{label}</span>
        <span className={styles.chevron}>
          <ChevronRightIcon size="sm" />
        </span>
        {canHover && (
          <span
            className={styles.safeTriangle}
            data-safe-triangle=""
            ref={safeTriangleRef}
          />
        )}
      </button>
      <MenuContextProvider value={{ ...nav, closeRoot: parentMenu.closeRoot }}>
        <PopoverBase.Content
          anchoredClassName={anchoredClass}
          renderItem={(props) => (
            <div
              {...props}
              className={panelClass}
              onKeyDown={handlePanelKeyDown}
              onMouseEnter={intent.hoverStart}
              onMouseLeave={intent.hoverEnd}
              onPointerMove={navContentProps.onPointerMove}
              ref={panelRef}
              role="menu"
              tabIndex={-1}
            >
              {children}
            </div>
          )}
        />
      </MenuContextProvider>
    </>
  );
};
