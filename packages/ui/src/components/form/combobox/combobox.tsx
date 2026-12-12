'use client';

import { clsx } from 'clsx';
import { useId, useMemo, useRef, useState, useTransition } from 'react';
import type {
  CSSProperties,
  FC,
  InputHTMLAttributes,
  KeyboardEvent,
  Ref,
} from 'react';
import { useFormStatus } from 'react-dom';

import { mergeRefs } from '../../../helpers/merge-refs';
import { useWritingMode } from '../../../hooks';
import { getLocale, getMessages } from '../../../i18n/current';
import type { Option } from '../../../types/variables';
import { useActiveDescendant } from '../../_internal/active-descendant';
import { useChangeAction } from '../../_internal/change-action';
import { isComposing } from '../../_internal/composing';
import { FormValue } from '../../_internal/form-value';
import { IconButton } from '../../buttons/icon-button';
import { ChevronDownIcon } from '../../icons/chevron-down';
import { ChevronUpIcon } from '../../icons/chevron-up';
import { XIcon } from '../../icons/x';

import focusRing from '../../_internal/focus-ring.module.css';
import srOnly from '../../_internal/sr-only.module.css';
import styles from './combobox.module.css';

export type ComboboxSearch = (
  query: string,
  options: { signal: AbortSignal },
) => Promise<readonly Option[]>;

type BaseProps = {
  invalid?: boolean;
  /**
   * 選べる候補。`search` が無ければ、打った文字で表示名を絞り込む。`search`
   * があれば、打つ前に見せる候補と、いまの値の表示名を引く先になる。
   */
  options?: readonly Option[];
  /** 打った文字で候補を探す。打ち直すと前の問い合わせは `signal` で打ち切る。 */
  search?: ComboboxSearch;
  // フォームライブラリの register が入力値を読めるよう、ref は combobox の input に向ける
  ref?: Ref<HTMLInputElement>;
} & Omit<
  InputHTMLAttributes<HTMLInputElement>,
  | 'type'
  | 'role'
  | 'className'
  | 'style'
  | 'value'
  | 'onChange'
  | 'defaultValue'
  | 'multiple'
  | 'children'
  | 'autoComplete'
  | 'aria-autocomplete'
  | 'aria-controls'
  | 'aria-expanded'
  | 'aria-activedescendant'
>;

type SingleProps = {
  multiple?: false;
} & (
  | {
      /** 選んだ候補の `value`。未選択は `''` */
      value: string;
      /**
       * Called in a transition with the option the user chose, or `''` when they
       * cleared the field. The field shows it at once and, until a returned
       * promise settles, sets `aria-busy` and stays read-only.
       */
      changeAction: (value: string) => void | Promise<void>;
      defaultValue?: never;
    }
  | {
      defaultValue?: string;
      value?: never;
      /**
       * Called in a transition with the option the user chose, or `''` when they
       * cleared the field. Until a returned promise settles, the field sets
       * `aria-busy` and stays read-only.
       */
      changeAction?: (value: string) => void | Promise<void>;
    }
);

type MultipleProps = {
  /** Lets the user choose any number of options, shown as removable tags. */
  multiple: true;
} & (
  | {
      /** The `value` of each chosen option, in the order they were chosen. */
      value: readonly string[];
      /**
       * Called in a transition with the chosen options after the user added or
       * removed one. The tags show them at once and, until a returned promise
       * settles, the field sets `aria-busy` and stays read-only.
       */
      changeAction: (value: string[]) => void | Promise<void>;
      defaultValue?: never;
    }
  | {
      defaultValue?: readonly string[];
      value?: never;
      /**
       * Called in a transition with the chosen options after the user added or
       * removed one. Until a returned promise settles, the field sets
       * `aria-busy` and stays read-only.
       */
      changeAction?: (value: string[]) => void | Promise<void>;
    }
);

type Props = BaseProps & (SingleProps | MultipleProps);

type Selection = {
  value: readonly string[] | undefined;
  defaultValue: readonly string[];
  changeAction: ((next: string[]) => void | Promise<void>) | undefined;
};

const NO_OPTIONS: readonly Option[] = [];
const NOTHING: readonly string[] = [];

const valuesOf = (value: string): readonly string[] =>
  value === '' ? NOTHING : [value];

// 1 つを選ぶ欄も中では値を配列で持ち、changeAction へ渡すときだけ 1 つに戻す
const selectionOf = (props: SingleProps | MultipleProps): Selection => {
  if (props.multiple === true) {
    return {
      value: props.value,
      defaultValue: props.defaultValue ?? NOTHING,
      changeAction: props.changeAction,
    };
  }
  const { value, defaultValue = '', changeAction } = props;
  return {
    value: value === undefined ? undefined : valuesOf(value),
    defaultValue: valuesOf(defaultValue),
    changeAction:
      changeAction === undefined
        ? undefined
        : (next) => changeAction(next[0] ?? ''),
  };
};

const matches = (option: Option, text: string, locale: string) =>
  option.label
    .toLocaleLowerCase(locale)
    .includes(text.trim().toLocaleLowerCase(locale));

export const Combobox: FC<Props> = ({
  invalid = false,
  options: optionsProp,
  search,
  name,
  id,
  disabled = false,
  readOnly = false,
  required = false,
  placeholder,
  onBlur,
  onKeyDown,
  ref,
  ...props
}) => {
  const own = selectionOf(props);
  const multiple = props.multiple === true;
  const {
    multiple: _multiple,
    value: _value,
    defaultValue: _defaultValue,
    changeAction: _changeAction,
    ...rest
  } = props;
  const messages = getMessages();
  const locale = getLocale();
  const options = optionsProp ?? NO_OPTIONS;
  const baseId = useId();
  const inputRef = useRef<HTMLInputElement>(null);
  const mergedRef = useMemo(() => mergeRefs(inputRef, ref), [ref]);
  const isControlled = own.value !== undefined;
  const selection = useChangeAction<readonly string[], string[]>(own);
  const values = selection.value;
  // 打っている途中の文字。打っていないあいだは null で、欄は選んだ候補の表示名を見せる
  const [text, setText] = useState<string | null>(null);
  const [isOpen, setIsOpen] = useState(false);
  // search で見つけた候補。まだ探していなければ null
  const [found, setFound] = useState<readonly Option[] | null>(null);
  const [failed, setFailed] = useState(false);
  const [isSearching, startSearch] = useTransition();
  const searchRef = useRef<AbortController>(null);
  // search の結果から選んだ候補は、次の検索で一覧から消えても表示名が要る
  const [picked, setPicked] = useState<readonly Option[]>(NO_OPTIONS);
  const { pending: formPending } = useFormStatus();
  const pending = formPending || selection.busy;
  // 送信中は disabled にしない。Chromium はフォーカスのある要素が無効になると
  // フォーカスを body へ落とすので、Enter で送った人が欄を見失う
  const locked = readOnly || pending;
  const expanded = isOpen && !locked;

  const candidates =
    search === undefined
      ? text === null
        ? options
        : options.filter((option) => matches(option, text, locale))
      : text === null || text.trim() === ''
        ? options
        : (found ?? NO_OPTIONS);
  const nav = useActiveDescendant({ count: candidates.length, loop: false });
  const { listboxId, active } = nav;
  const labelOf = (value: string) =>
    [...options, ...(found ?? []), ...picked].find(
      (option) => option.value === value,
    )?.label ?? value;
  const shownText =
    text ?? (multiple || values[0] === undefined ? '' : labelOf(values[0]));

  // 一覧は CSS Anchor Positioning で欄に追従させ、幅は欄の inline 寸法に合わせる。
  // 縦書きでは inline 軸が物理の高さになるので、anchor-size の物理キーワードを切り替える
  const [anchor, setAnchor] = useState<HTMLDivElement | null>(null);
  const writingMode = useWritingMode(anchor);
  const anchorName = `--ao-combobox-${baseId.replaceAll(/[^a-zA-Z0-9_-]/gu, '')}`;
  const listStyle: CSSProperties = {
    position: 'fixed',
    inset: 'auto',
    margin: 0,
    marginTop: '4px',
    positionAnchor: anchorName,
    positionArea: 'bottom span-right',
    positionTryFallbacks: 'flip-block, flip-inline, flip-block flip-inline',
    inlineSize: `anchor-size(${writingMode === 'vertical' ? 'height' : 'width'})`,
  };

  const runSearch = (query: string) => {
    if (search === undefined) {
      return;
    }
    searchRef.current?.abort();
    if (query.trim() === '') {
      setFound(null);
      setFailed(false);
      return;
    }
    const controller = new AbortController();
    searchRef.current = controller;
    startSearch(async () => {
      try {
        const results = await search(query, { signal: controller.signal });
        if (!controller.signal.aborted) {
          startSearch(() => {
            setFound(results);
            setFailed(false);
          });
        }
      } catch {
        if (!controller.signal.aborted) {
          startSearch(() => {
            setFound(NO_OPTIONS);
            setFailed(true);
          });
        }
      }
    });
  };

  const open = (index?: number) => {
    if (locked) {
      return;
    }
    setIsOpen(true);
    nav.point(index);
  };

  const close = () => {
    setIsOpen(false);
    nav.point(undefined);
  };

  const choose = (option: Option) => {
    if (!picked.some((known) => known.value === option.value)) {
      setPicked([...picked, option]);
    }
    selection.change(
      multiple
        ? values.includes(option.value)
          ? values.filter((value) => value !== option.value)
          : [...values, option.value]
        : [option.value],
    );
    setText(null);
    close();
  };

  // 押したボタンは消えるので、フォーカスを欄へ戻す
  const remove = (next: string[]) => {
    selection.change(next);
    inputRef.current?.focus();
  };

  const selectedIndex = candidates.findIndex((option) =>
    values.includes(option.value),
  );

  const handleKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    onKeyDown?.(event);
    // IME の変換を確定する Enter や、変換候補を選ぶ矢印キーは欄のもの
    if (event.defaultPrevented || isComposing(event)) {
      return;
    }
    const last = candidates.length - 1;
    switch (event.key) {
      case 'ArrowDown': {
        event.preventDefault();
        if (!expanded) {
          open(
            event.altKey ? undefined : selectedIndex === -1 ? 0 : selectedIndex,
          );
          return;
        }
        nav.step(1);
        return;
      }
      case 'ArrowUp': {
        event.preventDefault();
        if (event.altKey) {
          close();
          return;
        }
        if (!expanded) {
          open(selectedIndex === -1 ? last : selectedIndex);
          return;
        }
        nav.step(-1);
        return;
      }
      case 'Enter': {
        const option = active === undefined ? undefined : candidates[active];
        if (!expanded || option === undefined) {
          return;
        }
        // 開いた一覧から選ぶ Enter で、フォームを送らない
        event.preventDefault();
        choose(option);
        return;
      }
      case 'Backspace': {
        if (multiple && !locked && !text && values.length > 0) {
          selection.change(values.slice(0, -1));
        }
        break;
      }
      case 'Escape': {
        if (expanded) {
          event.preventDefault();
          close();
          return;
        }
        if (text !== null) {
          event.preventDefault();
          setText(null);
        }
        break;
      }
      default:
    }
  };

  const status = isSearching
    ? messages.loading
    : failed
      ? messages.comboboxFailed
      : candidates.length === 0
        ? messages.comboboxEmpty
        : null;

  const input = (
    <input
      {...rest}
      aria-activedescendant={expanded ? nav.activeId : undefined}
      aria-autocomplete="list"
      aria-busy={selection.busy || undefined}
      aria-controls={listboxId}
      aria-expanded={expanded}
      aria-invalid={invalid}
      aria-required={required}
      autoComplete="off"
      className={clsx(
        styles.input,
        multiple ? styles.inputWithTags : styles.inputAlone,
      )}
      disabled={disabled}
      id={id}
      onBlur={(event) => {
        // 打ちかけで離れたら選んだ候補の表示名に戻す。空にして離れたら選択を外す
        if (!multiple && text?.trim() === '' && values.length > 0) {
          selection.change([]);
        }
        setText(null);
        close();
        onBlur?.(event);
      }}
      onChange={(event) => {
        setText(event.currentTarget.value);
        open();
        runSearch(event.currentTarget.value);
      }}
      onClick={() => {
        if (!expanded) {
          open(selectedIndex === -1 ? undefined : selectedIndex);
        }
      }}
      onKeyDown={handleKeyDown}
      placeholder={placeholder}
      readOnly={locked}
      ref={mergedRef}
      role="combobox"
      type="text"
      value={shownText}
    />
  );

  return (
    <div
      className={clsx(
        styles.root,
        focusRing.ringWithin,
        (disabled || pending) && styles.disabled,
        readOnly && styles.readOnly,
      )}
      ref={setAnchor}
      style={{ anchorName }}
    >
      <FormValue
        defaultValues={isControlled ? undefined : own.defaultValue}
        disabled={disabled}
        focusTarget={inputRef}
        multiple={multiple}
        name={name}
        onReset={() => {
          setText(null);
          close();
          if (!isControlled) {
            selection.reset(own.defaultValue);
          }
        }}
        required={required}
        values={values}
      />
      {multiple ? (
        <div className={styles.tags}>
          {values.map((value) => (
            <span
              className={clsx(
                styles.tag,
                (disabled || pending) && styles.tagOnDisabled,
              )}
              key={value}
            >
              {labelOf(value)}
              <IconButton
                disabled={disabled || locked}
                label={messages.comboboxRemoveTag}
                onClick={() => {
                  remove(values.filter((other) => other !== value));
                }}
                size="sm"
              >
                <XIcon size="sm" />
              </IconButton>
            </span>
          ))}
          {input}
        </div>
      ) : (
        input
      )}
      {multiple && values.length > 0 ? (
        <IconButton
          disabled={disabled || locked}
          label={messages.comboboxClear}
          onClick={() => {
            remove([]);
          }}
          size="sm"
        >
          <XIcon size="sm" />
        </IconButton>
      ) : null}
      <button
        aria-controls={listboxId}
        aria-expanded={expanded}
        aria-label={messages.comboboxToggle}
        className={styles.toggle}
        disabled={disabled || locked}
        onClick={() => {
          inputRef.current?.focus();
          if (expanded) {
            close();
            return;
          }
          open(selectedIndex === -1 ? undefined : selectedIndex);
        }}
        // 押しても欄からフォーカスを移さない
        onMouseDown={(event) => {
          event.preventDefault();
        }}
        tabIndex={-1}
        type="button"
      >
        {expanded ? <ChevronUpIcon size="sm" /> : <ChevronDownIcon size="sm" />}
      </button>
      <span className={srOnly.srOnly} role="status">
        {expanded ? status : null}
      </span>
      <div
        className={clsx(styles.popup, !expanded && styles.collapsed)}
        // 候補を押しても欄からフォーカスを移さない。離れた扱いになると選ぶ前に閉じる
        onMouseDown={(event) => {
          event.preventDefault();
        }}
        role="presentation"
        style={listStyle}
      >
        {status === null ? null : <p className={styles.status}>{status}</p>}
        <ul
          aria-busy={isSearching || undefined}
          aria-multiselectable={multiple || undefined}
          className={clsx(styles.list, isSearching && styles.searching)}
          // 候補の無い listbox は役割を満たさないので隠す。aria-controls の参照先は残す
          hidden={candidates.length === 0}
          id={listboxId}
          role="listbox"
        >
          {candidates.map((option, index) => {
            const selected = values.includes(option.value);
            return (
              // eslint-disable-next-line jsx-a11y/click-events-have-key-events -- キーボードでは combobox の欄が aria-activedescendant で候補を選ぶ
              <li
                {...nav.getOptionProps(index)}
                aria-selected={selected}
                className={clsx(
                  styles.option,
                  selected && styles.selected,
                  active === index && styles.active,
                )}
                key={option.value}
                onClick={() => {
                  choose(option);
                }}
                role="option"
              >
                {option.label}
              </li>
            );
          })}
        </ul>
      </div>
    </div>
  );
};
