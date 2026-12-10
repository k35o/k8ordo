'use client';

import { clsx } from 'clsx';
import { useCallback, useId, useMemo, useRef, useState } from 'react';
import type { FC, KeyboardEvent, Ref } from 'react';

import { mergeRefs } from '../../../helpers/merge-refs';
import { getLocale, getMessages } from '../../../i18n/current';
import { isComposing } from '../../_internal/composing';
import { Kbd } from '../../data-display/kbd';
import { Modal } from '../modal';

import styles from './command-palette.module.css';

export type CommandPaletteItem = Readonly<{
  id: string;
  label: string;
  onAction: () => void;
  /** 見出しの付いたまとまり。同じ `group` の項目は最初に現れた位置にまとめる */
  group?: string;
  /** 表示名のほかに、検索で当てる語 */
  keywords?: readonly string[];
  /** 添えて見せるキー。1 つずつ `Kbd` で描く */
  shortcut?: readonly string[];
}>;

type Props = {
  items: readonly CommandPaletteItem[];
  isOpen?: boolean;
  defaultOpen?: boolean;
  /**
   * Called with what the browser did: `false` when the palette closes
   * (Escape, a run item, a press outside it), `true` when `showModal()`
   * opens it. Never called when `isOpen` changes or an `<Activity>` hides
   * it. With `isOpen`, a change it does not take up is undone.
   */
  onChange?: (isOpen: boolean) => void;
  placeholder?: string;
  label?: string;
  ref?: Ref<HTMLDialogElement>;
};

type Section = {
  group: string | undefined;
  entries: Array<{ item: CommandPaletteItem; index: number }>;
};

const matches = (item: CommandPaletteItem, needle: string, locale: string) =>
  [item.label, ...(item.keywords ?? [])].some((text) =>
    text.toLocaleLowerCase(locale).includes(needle),
  );

// 一致した順を保ったまま、まとまりごとに集める。まとめると並びが入れ替わる
// ことがあるので、行の番号は画面に並ぶ順で振る
const sectionsOf = (items: readonly CommandPaletteItem[]): Section[] => {
  let offset = 0;
  return [...Map.groupBy(items, (item) => item.group)].map(
    ([group, members]) => {
      const start = offset;
      offset += members.length;
      return {
        group,
        entries: members.map((item, position) => ({
          item,
          index: start + position,
        })),
      };
    },
  );
};

export const CommandPalette: FC<Props> = ({
  items,
  isOpen,
  defaultOpen,
  onChange,
  placeholder,
  label,
  ref,
}) => {
  const messages = getMessages();
  const locale = getLocale();
  const baseId = useId();
  const listboxId = `${baseId}-listbox`;
  const dialogRef = useRef<HTMLDialogElement>(null);
  const mergedRef = useMemo(() => mergeRefs(dialogRef, ref), [ref]);
  const [query, setQuery] = useState('');
  const [activeIndex, setActiveIndex] = useState(0);

  const needle = query.trim().toLocaleLowerCase(locale);
  const matched =
    needle === ''
      ? items
      : items.filter((item) => matches(item, needle, locale));
  const sections = sectionsOf(matched);
  const ordered = sections.flatMap((section) =>
    section.entries.map(({ item }) => item),
  );
  const active =
    ordered.length === 0
      ? undefined
      : Math.min(activeIndex, ordered.length - 1);
  const optionId = (index: number) => `${baseId}-option-${String(index)}`;

  const scrollIntoView = useCallback((node: HTMLDivElement | null) => {
    node?.scrollIntoView({ block: 'nearest' });
  }, []);

  // 閉じるのは dialog 自身に任せる。閉じたことは Modal の onChange で届く
  const run = (item: CommandPaletteItem) => {
    dialogRef.current?.close();
    item.onAction();
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (isComposing(event) || active === undefined) {
      return;
    }
    const last = ordered.length - 1;
    const next = {
      ArrowDown: active === last ? 0 : active + 1,
      ArrowUp: active === 0 ? last : active - 1,
    }[event.key];
    if (next !== undefined) {
      event.preventDefault();
      setActiveIndex(next);
      return;
    }
    const item = ordered[active];
    if (event.key === 'Enter' && item !== undefined) {
      event.preventDefault();
      run(item);
    }
  };

  const renderOption = ({
    item,
    index,
  }: {
    item: CommandPaletteItem;
    index: number;
  }) => (
    // eslint-disable-next-line jsx-a11y/click-events-have-key-events, jsx-a11y/interactive-supports-focus -- フォーカスは検索欄に置いたまま、aria-activedescendant で項目を指す
    <div
      aria-selected={active === index}
      className={clsx(styles.option, active === index && styles.active)}
      id={optionId(index)}
      key={item.id}
      onClick={() => {
        run(item);
      }}
      // マウスを動かしたときだけ追う。キーで送った一覧が止まったポインタの下を
      // 流れても、選んでいる項目は動かさない
      onMouseMove={() => {
        setActiveIndex(index);
      }}
      ref={active === index ? scrollIntoView : undefined}
      role="option"
    >
      <span>{item.label}</span>
      {item.shortcut === undefined ? null : (
        <span className={styles.shortcut}>
          {item.shortcut.map((key) => (
            <Kbd key={key}>{key}</Kbd>
          ))}
        </span>
      )}
    </div>
  );

  return (
    <Modal
      defaultOpen={defaultOpen}
      isOpen={isOpen}
      label={label ?? messages.commandPalette}
      onChange={(next) => {
        if (!next) {
          // 次に開いたときは空の検索から始める
          setQuery('');
          setActiveIndex(0);
        }
        onChange?.(next);
      }}
      ref={mergedRef}
    >
      <div className={styles.root}>
        <input
          aria-activedescendant={
            active === undefined ? undefined : optionId(active)
          }
          aria-autocomplete="list"
          aria-controls={listboxId}
          aria-expanded
          aria-label={messages.commandPaletteSearch}
          autoComplete="off"
          className={styles.search}
          onChange={(event) => {
            setQuery(event.currentTarget.value);
            setActiveIndex(0);
          }}
          onKeyDown={handleKeyDown}
          placeholder={placeholder ?? messages.commandPaletteSearch}
          role="combobox"
          spellCheck={false}
          type="text"
          value={query}
        />
        <div className={styles.results}>
          {ordered.length === 0 ? (
            <p className={styles.empty} role="status">
              {messages.commandPaletteEmpty}
            </p>
          ) : null}
          <div
            aria-label={label ?? messages.commandPalette}
            // 項目の無い listbox は役割を満たさないので隠す。aria-controls の参照先は残す
            hidden={ordered.length === 0}
            id={listboxId}
            role="listbox"
          >
            {sections.map((section, sectionIndex) =>
              section.group === undefined ? (
                section.entries.map(renderOption)
              ) : (
                <div
                  aria-labelledby={`${baseId}-group-${String(sectionIndex)}`}
                  key={section.group}
                  role="group"
                >
                  <div
                    className={styles.groupLabel}
                    id={`${baseId}-group-${String(sectionIndex)}`}
                    role="presentation"
                  >
                    {section.group}
                  </div>
                  {section.entries.map(renderOption)}
                </div>
              ),
            )}
          </div>
        </div>
      </div>
    </Modal>
  );
};
