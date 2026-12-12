'use client';

import { useMemo } from 'react';

import { createSafeContext } from '../../../helpers';
import type { ListNavigation } from '../_internal';

type MenuContext = ListNavigation & {
  // サブメニューの項目から選択したときも、ネスト元をたどってメニュー全体を
  // 閉じられるよう、直近の popover ではなくルートの close を配る。
  closeRoot: () => void;
};

// ContextMenu は DropdownMenu の Content・Item・SubMenu をそのまま使う
export const [MenuContextProvider, useMenuContext] =
  createSafeContext<MenuContext>(
    'DropdownMenu, ContextMenu: no <DropdownMenu.Root> or <ContextMenu.Root> above it',
  );

export const useMenuContent = () => {
  const menu = useMenuContext();

  return useMemo(
    () => ({
      contentProps: menu.getContentProps(),
    }),
    [menu],
  );
};

type RadioGroupContext = {
  value: string;
  busy: boolean;
  change: (next: string) => void;
};

export const [RadioGroupProvider, useRadioGroupContext] =
  createSafeContext<RadioGroupContext>(
    'DropdownMenu.RadioItem: no <DropdownMenu.RadioGroup> above it',
  );

export const useMenuItem = ({
  onAction,
  id,
}: {
  onAction: (() => void) | undefined;
  id: string;
}) => {
  const menu = useMenuContext();
  return useMemo(
    () => ({
      role: 'menuitem' as const,
      ...menu.getItemProps(id),
      onClick: () => {
        onAction?.();
        menu.closeRoot();
      },
    }),
    [id, menu, onAction],
  );
};

export const useMenuRadioItem = ({
  value,
  id,
}: {
  value: string;
  id: string;
}) => {
  const menu = useMenuContext();
  const group = useRadioGroupContext();
  const checked = group.value === value;
  return useMemo(
    () => ({
      checked,
      props: {
        role: 'menuitemradio' as const,
        'aria-checked': checked,
        'aria-disabled': group.busy || undefined,
        ...menu.getItemProps(id),
        onClick: () => {
          if (group.busy) return;
          if (!checked) group.change(value);
          menu.closeRoot();
        },
      },
    }),
    [checked, group, id, menu, value],
  );
};
