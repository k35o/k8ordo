'use client';

import { clsx } from 'clsx';
import {
  Suspense,
  use,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
} from 'react';
import type { FC, KeyboardEvent } from 'react';
import { browser } from 'react-dom';

import { getLocale, getMessages } from '../../../i18n/current';
import {
  addDays,
  addMonths,
  clampDate,
  endOfMonth,
  formatDate,
  isIsoDate,
  isSameMonth,
  isWithin,
  localToday,
  monthWeeks,
  startOfMonth,
  startOfWeek,
  subscribeToDateChange,
} from '../../../internal/iso-date';
import { useChangeAction } from '../../_internal/change-action';
import { IconButton } from '../../buttons/icon-button';
import { ChevronLeftIcon } from '../../icons/chevron-left';
import { ChevronRightIcon } from '../../icons/chevron-right';

import focusRing from '../../_internal/focus-ring.module.css';
import styles from './calendar.module.css';

type Props = {
  /** `YYYY-MM-DD`。制御モードで未選択を表すときは `null`。 */
  value?: string | null;
  defaultValue?: string;
  /**
   * Called in a transition with the day the user picked (`YYYY-MM-DD`). The
   * calendar shows it at once and, until a returned promise settles, sets
   * `aria-busy` on the grid and ignores further picks.
   */
  changeAction?: (value: string) => void | Promise<void>;
  /** これより前の日は選べない（`YYYY-MM-DD`）。 */
  min?: string;
  /** これより後の日は選べない（`YYYY-MM-DD`）。 */
  max?: string;
};

export const Calendar: FC<Props> = (props) => (
  <Suspense
    fallback={
      <div aria-hidden className={clsx('writing-h', styles.fallback)} />
    }
  >
    <CalendarBody {...props} />
  </Suspense>
);

const orUndefined = (value: string | undefined): string | undefined =>
  value !== undefined && isIsoDate(value) ? value : undefined;

const readToday = () => localToday(new Date());

const CalendarBody: FC<Props> = ({
  value,
  defaultValue,
  changeAction,
  min: minProp,
  max: maxProp,
}) => {
  // 「今日」は閲覧者のタイムゾーンでしか決まらないので、サーバーでは描かない
  use(browser("Calendar: decides today in the visitor's time zone"));
  const messages = getMessages();
  const labelId = useId();
  const gridRef = useRef<HTMLTableElement>(null);

  const locale = getLocale();
  // Intl のフォーマッタはロケールの解決を伴って作るのが重いので、日を移すたびの
  // 描き直しで作り直さない
  const {
    firstDay,
    monthFormat,
    dayFormat,
    weekdayShort,
    weekdayLong,
    dayNumber,
  } = useMemo(
    () => ({
      // getWeekInfo の firstDay は ISO の表し方（1 = 月 … 7 = 日）。iso-date.ts の
      // 表し方（Date#getUTCDay と同じ 0 = 日 … 6 = 土）に合わせる
      firstDay: new Intl.Locale(locale).getWeekInfo().firstDay % 7,
      monthFormat: new Intl.DateTimeFormat(locale, {
        year: 'numeric',
        month: 'long',
        timeZone: 'UTC',
      }),
      dayFormat: new Intl.DateTimeFormat(locale, {
        dateStyle: 'full',
        timeZone: 'UTC',
      }),
      weekdayShort: new Intl.DateTimeFormat(locale, {
        weekday: 'short',
        timeZone: 'UTC',
      }),
      weekdayLong: new Intl.DateTimeFormat(locale, {
        weekday: 'long',
        timeZone: 'UTC',
      }),
      dayNumber: new Intl.NumberFormat(locale, { useGrouping: false }),
    }),
    [locale],
  );

  const min = orUndefined(minProp);
  const max = orUndefined(maxProp);
  // 今日は時計という外部の値なので、描画の中で読み捨てずに購読し、日付が変わったら描き直す
  const today = useSyncExternalStore(subscribeToDateChange, readToday);
  const shown = useChangeAction<string | null>({
    value,
    defaultValue: defaultValue ?? null,
    changeAction:
      changeAction === undefined
        ? undefined
        : (next) => (next === null ? undefined : changeAction(next)),
  });
  const selectedDate =
    shown.value !== null && isIsoDate(shown.value) ? shown.value : null;

  const [focused, setFocused] = useState(() =>
    clampDate(selectedDate ?? today, min, max),
  );
  // 選択が外から変わったら、その日のある月を開く
  const [shownSelection, setShownSelection] = useState(selectedDate);
  if (shownSelection !== selectedDate) {
    setShownSelection(selectedDate);
    if (selectedDate !== null) {
      setFocused(selectedDate);
    }
  }

  // キーボードで日を移したときだけ、描き直した先のボタンへフォーカスを追わせる。
  // 月送りのボタンで移したときはフォーカスをボタンに残す
  const followFocus = useRef(false);
  useEffect(() => {
    if (!followFocus.current) {
      return;
    }
    followFocus.current = false;
    gridRef.current
      ?.querySelector<HTMLButtonElement>(`[data-date="${focused}"]`)
      ?.focus();
  }, [focused]);

  const previousMonth = addMonths(focused, -1);
  const nextMonth = addMonths(focused, 1);
  const canGoPrevious = min === undefined || endOfMonth(previousMonth) >= min;
  const canGoNext = max === undefined || startOfMonth(nextMonth) <= max;

  const weeks = monthWeeks(focused, firstDay);
  const weekdays = Array.from({ length: 7 }, (_, index) =>
    formatDate(addDays(startOfWeek(today, firstDay), index)),
  );

  const handleKeyDown = (event: KeyboardEvent<HTMLTableElement>) => {
    const rtl = getComputedStyle(event.currentTarget).direction === 'rtl';
    const forward = rtl ? -1 : 1;
    const moves: Record<string, () => string> = {
      ArrowRight: () => addDays(focused, forward),
      ArrowLeft: () => addDays(focused, -forward),
      ArrowDown: () => addDays(focused, 7),
      ArrowUp: () => addDays(focused, -7),
      Home: () => startOfWeek(focused, firstDay),
      End: () => addDays(startOfWeek(focused, firstDay), 6),
      PageUp: () => addMonths(focused, event.shiftKey ? -12 : -1),
      PageDown: () => addMonths(focused, event.shiftKey ? 12 : 1),
    };
    const move = moves[event.key];
    if (move === undefined) {
      return;
    }
    event.preventDefault();
    followFocus.current = true;
    setFocused(clampDate(move(), min, max));
  };

  return (
    <div className={clsx('writing-h', styles.root)}>
      <div className={styles.header}>
        <IconButton
          aria-disabled={!canGoPrevious}
          label={messages.calendarPreviousMonth}
          onClick={() => {
            setFocused(clampDate(previousMonth, min, max));
          }}
          size="sm"
          tooltipDisabled
        >
          <ChevronLeftIcon size="sm" />
        </IconButton>
        <p aria-live="polite" className={styles.month} id={labelId}>
          {monthFormat.format(formatDate(focused))}
        </p>
        <IconButton
          aria-disabled={!canGoNext}
          label={messages.calendarNextMonth}
          onClick={() => {
            setFocused(clampDate(nextMonth, min, max));
          }}
          size="sm"
          tooltipDisabled
        >
          <ChevronRightIcon size="sm" />
        </IconButton>
      </div>
      <table
        aria-busy={shown.busy || undefined}
        aria-labelledby={labelId}
        className={styles.grid}
        onKeyDown={handleKeyDown}
        ref={gridRef}
        role="grid"
      >
        <thead>
          <tr>
            {weekdays.map((weekday) => (
              <th
                abbr={weekdayLong.format(weekday)}
                className={styles.weekday}
                key={weekday.getTime()}
                scope="col"
              >
                {weekdayShort.format(weekday)}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {weeks.map((week) => (
            <tr key={week[0]}>
              {week.map((date) => {
                if (!isSameMonth(date, focused)) {
                  return (
                    // 月の外の日は空欄にする。押せる日が隣の月にもあると、どの月を見ているのかが曖昧になる
                    <td className={styles.blank} key={date} role="gridcell" />
                  );
                }
                const isSelected = date === selectedDate;
                const isFocused = date === focused;
                const selectable = isWithin(date, min, max);
                return (
                  <td
                    aria-selected={isSelected}
                    className={styles.cell}
                    key={date}
                    role="gridcell"
                  >
                    <button
                      aria-current={date === today ? 'date' : undefined}
                      aria-disabled={
                        selectable && !shown.busy ? undefined : true
                      }
                      aria-label={dayFormat.format(formatDate(date))}
                      className={clsx(
                        styles.day,
                        focusRing.ringNoBorder,
                        date === today && styles.today,
                        isSelected && styles.selected,
                        !selectable && styles.unselectable,
                      )}

                      data-autofocus={isFocused ? '' : undefined}
                      data-date={date}
                      onClick={() => {
                        if (selectable) {
                          shown.change(date);
                        }
                      }}
                      onFocus={() => {
                        setFocused(date);
                      }}
                      tabIndex={isFocused ? 0 : -1}
                      type="button"
                    >
                      {dayNumber.format(Number(date.slice(8)))}
                    </button>
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};
