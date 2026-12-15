'use client';

import { useId, useState } from 'react';
import type {
  FC,
  KeyboardEvent,
  KeyboardEventHandler,
  PropsWithChildren,
  ReactNode,
} from 'react';

import type { Placement } from '../../../types/variables';
import { useChangeAction } from '../../_internal/change-action';
import { Button } from '../../buttons/button';
import { IconButton } from '../../buttons/icon-button';
import { CheckIcon } from '../../icons/check';
import { ChevronDownIcon } from '../../icons/chevron-down';
import { useListNavigation } from '../_internal';
import { PopoverBase } from '../popover';
import {
  useMenuButton,
  usePopoverContext,
  usePopoverToggle,
} from '../popover/hooks';
import {
  MenuContextProvider,
  RadioGroupProvider,
  useMenuContent,
  useMenuItem,
  useMenuRadioItem,
} from './hooks';
import {
  anchoredClass,
  checkClass,
  itemClass,
  panelClass,
  radioLabelClass,
} from './shared';

type RootBaseProps = PropsWithChildren<{
  placement?: Placement;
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

export const Root: FC<RootProps> = ({
  children,
  placement = 'bottom-start',
  isOpen,
  defaultOpen,
  onChange,
}) => (
  <PopoverBase.Root
    defaultOpen={defaultOpen}
    isOpen={isOpen}
    onChange={onChange}
    placement={placement}
    role="menu"
  >
    <MenuProvider>{children}</MenuProvider>
  </PopoverBase.Root>
);

const MenuProvider: FC<PropsWithChildren> = ({ children }) => {
  const { hide } = usePopoverContext();
  const [activeId, setActiveId] = useState<string | null>(null);

  const nav = useListNavigation({
    activeId,
    setActiveId,
  });
  usePopoverToggle((open) => {
    if (open) {
      nav.activateInitial();
    } else {
      nav.reset();
    }
  });

  return (
    <MenuContextProvider value={{ ...nav, closeRoot: hide }}>
      {children}
    </MenuContextProvider>
  );
};

export const Content: FC<PropsWithChildren> = ({ children }) => {
  const { contentProps } = useMenuContent();

  return (
    <PopoverBase.Content
      anchoredClassName={anchoredClass}
      renderItem={(props) => (
        <div {...props} {...contentProps} className={panelClass}>
          {children}
        </div>
      )}
    />
  );
};

type RenderItemAnchorProps<T extends string> = {
  href: NoInfer<T>;
  className: string;
  children: ReactNode;
  role: 'menuitem';
  onKeyDown: KeyboardEventHandler<HTMLAnchorElement>;
} & Omit<ReturnType<typeof useMenuItem>, 'role'>;

type ActionItemProps = {
  label: string;
  /** 選んだときに呼ぶ。呼んだあとメニューを閉じる。 */
  onAction: () => void;
  href?: never;
  renderAnchor?: never;
};

type LinkItemProps<T extends string> = {
  label: string;
  /** あれば `<a role="menuitem">` を描く。押すとメニューを閉じ、遷移はブラウザに任せる。 */
  href: T;
  /** `<a>` の代わりに描く要素。Next.js の `Link` などに受け取った props を展開する。 */
  renderAnchor?: (props: RenderItemAnchorProps<T>) => ReactNode;
  onAction?: never;
};

// 1 つのジェネリックな union にしないのは、TypeScript がそこから renderAnchor
// の引数の型を推論できないため。項目の形を最後に置くのは、ComponentProps が
// 最後のシグネチャを読むため。
type ItemComponent = {
  <T extends string>(props: LinkItemProps<T>): ReactNode;
  (props: ActionItemProps): ReactNode;
};

// Stable module-level reference so it is not re-created on every render
// (default prop function expressions break referential equality).
const defaultRenderAnchor = ({
  children,
  ...rest
}: RenderItemAnchorProps<string>): ReactNode => <a {...rest}>{children}</a>;

// <a> は Space で押せず、ページをスクロールする。ボタンの項目と同じく、
// Space で選べるようにする
const pressOnSpace = (event: KeyboardEvent<HTMLAnchorElement>) => {
  if (event.key !== ' ') {
    return;
  }
  event.preventDefault();
  event.currentTarget.click();
};

export const Item: ItemComponent = <T extends string>({
  label,
  onAction,
  href,
  renderAnchor = defaultRenderAnchor,
}: ActionItemProps | LinkItemProps<T>): ReactNode => {
  const id = useId();
  const props = useMenuItem({ onAction, id });

  if (href !== undefined) {
    return renderAnchor({
      ...props,
      href,
      className: itemClass,
      children: label,
      onKeyDown: pressOnSpace,
    });
  }

  return (
    <button className={itemClass} type="button" {...props}>
      {label}
    </button>
  );
};

type RadioGroupBaseProps = PropsWithChildren<{
  /** 読み上げ用の名前。 */
  label: string;
  /** 印の付いていない項目を選んだときに、その `value` で呼ぶ。 */
  changeAction?: (next: string) => void | Promise<void>;
}>;

type ControlledRadioGroupProps = {
  /** 印の付いた項目の `value`。`''` はどれにも付いていない。 */
  value: string;
  defaultValue?: never;
};

type UncontrolledRadioGroupProps = {
  defaultValue?: string;
  value?: never;
};

type RadioGroupProps = RadioGroupBaseProps &
  (ControlledRadioGroupProps | UncontrolledRadioGroupProps);

export const RadioGroup: FC<RadioGroupProps> = ({
  label,
  value,
  defaultValue = '',
  changeAction,
  children,
}) => {
  const {
    value: shown,
    busy,
    change,
  } = useChangeAction({
    value,
    defaultValue,
    changeAction,
  });

  return (
    <div aria-busy={busy || undefined} aria-label={label} role="group">
      <RadioGroupProvider value={{ value: shown, busy, change }}>
        {children}
      </RadioGroupProvider>
    </div>
  );
};

export const RadioItem: FC<{
  label: string;
  value: string;
}> = ({ label, value }) => {
  const id = useId();
  const { checked, props } = useMenuRadioItem({ value, id });

  return (
    <button className={itemClass} type="button" {...props}>
      <span className={radioLabelClass}>
        {label}
        {checked && (
          <span className={checkClass}>
            <CheckIcon />
          </span>
        )}
      </span>
    </button>
  );
};

type TriggerLook = {
  /** The visible name, or the accessible name alone with `iconOnly`. */
  label: string;
  size?: 'sm' | 'md' | 'lg';
  color?: 'primary' | 'secondary' | 'base';
};

type LabelTriggerProps = TriggerLook & {
  /** Drawn before the name. */
  icon?: ReactNode;
  iconOnly?: false;
  variant?: 'solid' | 'outline' | 'skeleton';
};

type IconOnlyTriggerProps = TriggerLook & {
  icon: ReactNode;
  /** Draws `icon` alone, as an `IconButton`, and names it with `label`. */
  iconOnly: true;
  variant?: 'solid' | 'skeleton';
};

// iconOnly と variant に既定値を書かないのは、書くと TypeScript が分割代入した
// 変数を iconOnly で絞り込まず、variant に IconButton に無い outline が残るため
export const Trigger: FC<LabelTriggerProps | IconOnlyTriggerProps> = ({
  label,
  icon,
  iconOnly,
  size = 'md',
  variant,
  color = 'base',
}) => {
  const props = useMenuButton();

  if (iconOnly) {
    return (
      <IconButton
        {...props}
        aria-haspopup="menu"
        color={color}
        label={label}
        size={size}
        // IconButton の tooltip は名前を hover とフォーカスで出す。開いた
        // メニューと重なり、項目を覆うので付けない
        tooltipDisabled
        variant={variant ?? 'solid'}
      >
        {icon}
      </IconButton>
    );
  }

  return (
    <Button
      {...props}
      aria-haspopup="menu"
      color={color}
      endIcon={<ChevronDownIcon />}
      size={size}
      startIcon={icon}
      type="button"
      variant={variant ?? 'solid'}
    >
      {label}
    </Button>
  );
};
