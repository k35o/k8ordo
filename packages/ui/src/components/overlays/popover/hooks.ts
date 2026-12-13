'use client';

import { useEffectEvent, useLayoutEffect, useMemo } from 'react';
import type { KeyboardEvent, RefCallback, RefObject } from 'react';

import type { Placement } from '../../../types/variables';
import { createSafeContext } from './../../../helpers/create-safe-context';

type PopoverContext = {
  rootId: string;
  role: 'dialog' | 'menu' | 'listbox';
  popover: 'auto' | 'manual';
  moveFocus: boolean;
  isOpen: boolean | undefined;
  defaultOpen: boolean;
  onChange: ((isOpen: boolean) => void) | undefined;

  // 要求された placement。位置決めは CSS Anchor Positioning が行うため、
  // flip 後の解決値ではなく利用側が指定した値をそのまま保持する。
  placement: Placement;
  flipDisabled: boolean;
  popoverRef: RefObject<HTMLDivElement | null>;
  triggerRef: RefObject<HTMLElement | null>;
  setTriggerRef: (node: HTMLElement | null) => void;
  show: () => void;
  hide: () => void;
};

// Tooltip とメニューの部品もこの context を読むが、どれも自分の context を先に
// 読む。Root の外に置かれて最初にここで拒まれる公開の部品は、Popover の部品と
// DropdownMenu の Trigger・IconTrigger だけなので、その 2 つを名指す
export const [PopoverProvider, usePopoverContext] =
  createSafeContext<PopoverContext>(
    'Popover, DropdownMenu: no <Popover.Root> or <DropdownMenu.Root> above it',
  );

/**
 * Calls `listener` after the popover opens or closes, whoever opened or
 * closed it. Every part that uses it sits under a `Content` that is always
 * drawn.
 */
export const usePopoverToggle = (listener: (isOpen: boolean) => void) => {
  const { popoverRef } = usePopoverContext();
  const onToggle = useEffectEvent(listener);
  // 描いたその commit で開いた popover（defaultOpen）の toggle も受けるよう、
  // commit と同時に付ける
  useLayoutEffect(() => {
    const popover = popoverRef.current;
    if (!popover) {
      return undefined;
    }
    const handleToggle = (event: ToggleEvent) => {
      // 開いてすぐ閉じたときは、1 つにまとまった toggle が届く
      if (event.oldState !== event.newState) {
        onToggle(event.newState === 'open');
      }
    };
    popover.addEventListener('toggle', handleToggle);
    return () => {
      popover.removeEventListener('toggle', handleToggle);
    };
  }, [popoverRef]);
};

export type PopoverContentProps = {
  id: string;
  role: 'dialog' | 'menu' | 'listbox';
  'aria-orientation'?: 'vertical';
};

export const listIdOf = (rootId: string): string => `${rootId}_list`;

export const popoverIdOf = (rootId: string): string => `${rootId}_popover`;

export const usePopoverContent = (): PopoverContentProps => {
  const { rootId, role } = usePopoverContext();
  return useMemo(() => {
    const id = listIdOf(rootId);
    switch (role) {
      case 'dialog':
        return { id, role: 'dialog' };
      case 'menu':
        return { id, role: 'menu', 'aria-orientation': 'vertical' };
      case 'listbox':
        return { id, role: 'listbox' };
      default: {
        const exhaustive: never = role;
        return exhaustive;
      }
    }
  }, [rootId, role]);
};

export type PopoverTriggerProps = {
  ref: RefCallback<HTMLElement>;
  /**
   * The popover the trigger opens and closes with the browser's own
   * `popovertarget`, before JavaScript runs too. The browser also tells
   * assistive technology whether it is open, so the trigger carries no
   * `aria-expanded`.
   */
  popoverTarget: string;
  'aria-haspopup': 'dialog';
};

export const usePopoverTrigger = (): PopoverTriggerProps => {
  const { rootId, setTriggerRef } = usePopoverContext();
  return useMemo(
    () => ({
      ref: setTriggerRef,
      popoverTarget: popoverIdOf(rootId),
      'aria-haspopup': 'dialog',
    }),
    [rootId, setTriggerRef],
  );
};

export type MenuButtonProps = {
  ref: RefCallback<HTMLElement>;
  popoverTarget: string;
  onKeyDown: (event: KeyboardEvent<HTMLElement>) => void;
};

// メニューボタン（DropdownMenu）の起動ボタン。Enter と Space はボタンの
// popovertarget が開け閉めする
export const useMenuButton = (): MenuButtonProps => {
  const { rootId, setTriggerRef, show } = usePopoverContext();
  return useMemo(
    () => ({
      ref: setTriggerRef,
      popoverTarget: popoverIdOf(rootId),
      onKeyDown: (event: KeyboardEvent<HTMLElement>) => {
        if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
          event.preventDefault();
          show();
        }
      },
    }),
    [rootId, setTriggerRef, show],
  );
};
