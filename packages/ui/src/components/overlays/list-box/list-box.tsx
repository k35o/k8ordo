'use client';

import { useId, useState } from 'react';
import type { FC, PropsWithChildren, ReactElement } from 'react';

import { useControllableState } from '../../../hooks/controllable-state';
import { useHydrated } from '../../../hooks/hydrated';
import type { Option, Placement } from '../../../types/variables';
import { Button } from '../../buttons/button';
import { IconButton } from '../../buttons/icon-button';
import { CheckIcon } from '../../icons/check';
import { ChevronDownIcon } from '../../icons/chevron-down';
import { useListNavigation } from '../_internal/use-list-navigation';
import { PopoverBase } from '../popover';
import {
  listIdOf,
  useMenuButton,
  usePopoverContext,
  usePopoverToggle,
} from '../popover/hooks';
import {
  MenuContextProvider,
  useMenuContent,
  useMenuItem,
  useMenuTrigger,
} from './hooks';

import srOnly from '../../_internal/sr-only.module.css';
import styles from './list-box.module.css';

type Size = 'sm' | 'md' | 'lg';

export const ListBox: FC<{
  options: readonly Option[];
  value?: Option['value'];
  defaultValue?: Option['value'];
  onChange?: (value: Option['value']) => void;
  /** 読み上げ用の名前。トリガーの名前は「label と今の値」になる。 */
  label?: string;
  size?: Size;
  /** あれば、今の値を文字で出すボタンの代わりにアイコンのボタンを描く。 */
  icon?: ReactElement;
  /** リストの上に出す補足。リストの説明として結ぶ。 */
  helpContent?: ReactElement;
  placement?: Placement;
}> = ({
  options,
  value,
  defaultValue,
  onChange,
  label,
  size = 'md',
  icon,
  helpContent,
  placement = 'bottom',
}) => {
  const [selectedValue, setSelectedValue] = useControllableState<
    Option['value'] | undefined
  >({
    value,
    defaultValue,
    // 未選択（undefined）は初期状態としてのみ存在し、選択操作からは必ず値が来る。
    // 利用者に undefined を通知しないよう内部状態の型とは分けている
    onChange: (next) => {
      if (next !== undefined) {
        onChange?.(next);
      }
    },
  });

  return (
    <PopoverBase.Root flipDisabled placement={placement} role="listbox">
      <MenuProvider
        onChange={setSelectedValue}
        options={options}
        value={selectedValue}
      >
        {icon === undefined ? (
          <Trigger label={label} size={size} />
        ) : (
          <IconTrigger icon={icon} label={label} size={size} />
        )}
        <Content helpContent={helpContent} />
      </MenuProvider>
    </PopoverBase.Root>
  );
};

const MenuProvider: FC<
  PropsWithChildren<{
    options: readonly Option[];
    value: Option['value'] | undefined;
    onChange: (value: Option['value']) => void;
  }>
> = ({ children, options, onChange, value }) => {
  const selectedIndex = options.findIndex((option) => option.value === value);
  const [activeId, setActiveId] = useState<string | null>(null);

  const nav = useListNavigation({
    activeId,
    setActiveId,
    selectedIndex,
  });

  // 開閉はブラウザの popover が持つ。combobox の役割は aria-expanded を属性で
  // 求める（ARIA と axe）ので、起動ボタンに書くためにだけ写す
  const [expanded, setExpanded] = useState(false);
  usePopoverToggle((open) => {
    setExpanded(open);
    if (open) {
      nav.activateInitial();
    } else {
      nav.reset();
    }
  });

  const handleSelect = (index: number) => {
    const next = options[index]?.value;
    if (next !== undefined && next !== '') {
      onChange(next);
    }
  };

  return (
    <MenuContextProvider
      value={{ ...nav, options, selectedIndex, handleSelect, expanded }}
    >
      {children}
    </MenuContextProvider>
  );
};

const Content: FC<{
  helpContent: ReactElement | undefined;
}> = ({ helpContent }) => {
  const { options, contentProps } = useMenuContent();
  const helpId = useId();

  return (
    <PopoverBase.Content
      // helpContent は role="listbox" の直下に置くと aria-required-children 違反に
      // なるため listbox の外へ出す。
      renderItem={(listProps) => (
        <div className={styles.panel}>
          {helpContent === undefined ? null : (
            <div id={helpId}>{helpContent}</div>
          )}
          <div
            {...listProps}
            {...contentProps}
            // listbox の外に出した helpContent を読み上げに繋ぎ直す。
            // トリガー側から参照すると閉じている間は空参照になるため listbox に付ける
            aria-describedby={helpContent === undefined ? undefined : helpId}
            className={styles.list}
          >
            {options.map(({ value, label }, idx) => (
              <Item index={idx} key={value} label={label} />
            ))}
          </div>
        </div>
      )}
    />
  );
};

const Item: FC<{
  label: Option['label'];
  index: number;
}> = ({ label, index }) => {
  const id = useId();
  const { props, selected } = useMenuItem(index, id);

  return (
    <button className={styles.item} type="button" {...props}>
      {label}
      {selected && (
        <span className={styles.check}>
          <CheckIcon />
        </span>
      )}
    </button>
  );
};

// role="combobox" は「内容から名前を取る」ことができないため、現在値は
// 参照用の要素に包んで aria-labelledby で明示的に名前へ組み込む。
// label があれば「ラベル + 現在値」、無ければ従来どおり現在値だけが名前になる。
const useTrigger = (label: string | undefined) => {
  const { valueLabel, expanded } = useMenuTrigger();
  const { rootId } = usePopoverContext();
  const { popoverTarget, ...button } = useMenuButton();
  const hydrated = useHydrated();
  const labelId = useId();
  const valueId = useId();

  const props = {
    ...button,
    // 選ぶのはスクリプトなので、動く前に開いても選べない一覧になる
    popoverTarget: hydrated ? popoverTarget : undefined,
    role: 'combobox' as const,
    'aria-haspopup': 'listbox' as const,
    'aria-expanded': expanded,
    'aria-controls': listIdOf(rootId),
    'aria-labelledby': label === undefined ? valueId : `${labelId} ${valueId}`,
  };

  return { props, valueLabel, labelId, valueId };
};

const Trigger: FC<{
  size: Size;
  label: string | undefined;
}> = ({ size, label }) => {
  const { props, valueLabel, labelId, valueId } = useTrigger(label);

  return (
    <>
      {label !== undefined && (
        <span className={srOnly.srOnly} id={labelId}>
          {label}
        </span>
      )}
      <Button
        {...props}
        color="base"
        endIcon={<ChevronDownIcon />}
        width="full"
        size={size}
        type="button"
        variant="solid"
      >
        <span id={valueId}>{valueLabel}</span>
      </Button>
    </>
  );
};

const IconTrigger: FC<{
  size: Size;
  icon: ReactElement;
  label: string | undefined;
}> = ({ size, icon, label }) => {
  const { props, valueLabel, labelId, valueId } = useTrigger(label);

  return (
    <>
      {label !== undefined && (
        <span className={srOnly.srOnly} id={labelId}>
          {label}
        </span>
      )}
      <IconButton
        label={label ?? valueLabel}
        size={size}
        tooltipDisabled
        {...props}
      >
        {icon}
        {/* アイコンには可視テキストが無いので、現在値は読み上げ専用テキストで持つ */}
        <span className={srOnly.srOnly} id={valueId}>
          {valueLabel}
        </span>
      </IconButton>
    </>
  );
};
