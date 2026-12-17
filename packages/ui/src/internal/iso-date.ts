/**
 * `YYYY-MM-DD`（`<input type="date">` の value と `@k8ordo/form` の `field.date()` の値の形）のまま
 * 暦日を扱う。
 */

export type IsoDate = string;

const ISO_DATE = /^(?<year>\d{4})-(?<month>\d{2})-(?<day>\d{2})$/u;

const parseIsoDate = (value: string): Temporal.PlainDate | null => {
  // PlainDate.from は文字列なら `20230101` や `+002023-01-01` も受け付けるので、形は正規表現で決める
  const groups = ISO_DATE.exec(value)?.groups;
  if (groups === undefined) {
    return null;
  }
  try {
    return Temporal.PlainDate.from(
      {
        year: Number(groups.year),
        month: Number(groups.month),
        day: Number(groups.day),
      },
      { overflow: 'reject' },
    );
  } catch (error) {
    if (error instanceof RangeError) {
      return null;
    }
    throw error;
  }
};

export const isIsoDate = (value: string): boolean =>
  parseIsoDate(value) !== null;

export const toPlainDate = (value: IsoDate): Temporal.PlainDate => {
  const date = parseIsoDate(value);
  if (date === null) {
    throw new TypeError(
      `Calendar: ${JSON.stringify(value)} is not a YYYY-MM-DD calendar date`,
    );
  }
  return date;
};

export const addDays = (value: IsoDate, days: number): IsoDate =>
  toPlainDate(value).add({ days }).toString();

/** 月をまたいでも日は繰り越さず、移った先の月末で止める（1/31 の翌月は 2/28）。 */
export const addMonths = (value: IsoDate, months: number): IsoDate =>
  toPlainDate(value).add({ months }).toString();

export const startOfMonth = (value: IsoDate): IsoDate =>
  toPlainDate(value).with({ day: 1 }).toString();

export const endOfMonth = (value: IsoDate): IsoDate => {
  const date = toPlainDate(value);
  return date.with({ day: date.daysInMonth }).toString();
};

/**
 * 週の始まりの曜日（`Intl.Locale#getWeekInfo` の firstDay と同じ 1 = 月 … 7 = 日）から数えて、
 * その日を含む週の初日。
 */
export const startOfWeek = (value: IsoDate, firstDay: number): IsoDate => {
  const date = toPlainDate(value);
  return date
    .subtract({ days: (date.dayOfWeek - firstDay + 7) % 7 })
    .toString();
};

export const isSameMonth = (a: IsoDate, b: IsoDate): boolean =>
  a.slice(0, 7) === b.slice(0, 7);

/** 4 桁の年の `YYYY-MM-DD` は文字列の順がそのまま日付の順になる。 */
export const clampDate = (
  value: IsoDate,
  min: IsoDate | undefined,
  max: IsoDate | undefined,
): IsoDate => {
  if (min !== undefined && value < min) {
    return min;
  }
  if (max !== undefined && value > max) {
    return max;
  }
  return value;
};

export const isWithin = (
  value: IsoDate,
  min: IsoDate | undefined,
  max: IsoDate | undefined,
): boolean =>
  (min === undefined || value >= min) && (max === undefined || value <= max);

/**
 * 月の表に並べる 6 週ぶんの日付。月の外の日も含む。行数を月ごとに変えないのは、
 * 月を送ったときに高さが変わってポップオーバーの下の縁が跳ねないようにするため。
 */
export const monthWeeks = (month: IsoDate, firstDay: number): IsoDate[][] => {
  const start = startOfWeek(startOfMonth(month), firstDay);
  return Array.from({ length: 6 }, (_, week) =>
    Array.from({ length: 7 }, (_day, weekday) =>
      addDays(start, week * 7 + weekday),
    ),
  );
};

/** 閲覧者のタイムゾーンでの今日。サーバーでは閲覧者の今日が分からないので、ブラウザでだけ呼ぶ。 */
export const localToday = (): IsoDate => Temporal.Now.plainDateISO().toString();

/** 閲覧者のタイムゾーンで日付が変わるたびに `onChange` を呼ぶ。返す関数で購読をやめる。 */
export const subscribeToDateChange = (onChange: () => void): (() => void) => {
  let timer: ReturnType<typeof setTimeout> | undefined;
  const schedule = () => {
    const now = Temporal.Now.zonedDateTimeISO();
    const tomorrow = now.add({ days: 1 }).startOfDay();
    timer = setTimeout(() => {
      onChange();
      schedule();
    }, tomorrow.epochMilliseconds - now.epochMilliseconds);
  };
  schedule();
  return () => {
    clearTimeout(timer);
  };
};

if (import.meta.vitest) {
  const { afterEach, describe, expect, it, vi } = import.meta.vitest;

  describe('isIsoDate', () => {
    it('YYYY-MM-DD のほかの形は受け付けない', () => {
      expect(isIsoDate('2023-1-01')).toBe(false);
      expect(isIsoDate('')).toBe(false);
      expect(isIsoDate('20230101')).toBe(false);
      expect(isIsoDate('+002023-01-01')).toBe(false);
      expect(isIsoDate('2023-01-01T00:00')).toBe(false);
    });

    it('実在しない日付は受け付けない', () => {
      expect(isIsoDate('2023-02-29')).toBe(false);
      expect(isIsoDate('2024-02-29')).toBe(true);
      expect(isIsoDate('2023-13-01')).toBe(false);
      expect(isIsoDate('2023-01-00')).toBe(false);
    });
  });

  describe('addDays', () => {
    it('実在しない日付は英語の TypeError にする', () => {
      expect(() => addDays('2023-02-30', 1)).toThrow(
        new TypeError(
          'Calendar: "2023-02-30" is not a YYYY-MM-DD calendar date',
        ),
      );
    });

    it('月と年の境目をまたぐ', () => {
      expect(addDays('2023-01-31', 1)).toBe('2023-02-01');
      expect(addDays('2023-01-01', -1)).toBe('2022-12-31');
      expect(addDays('2024-02-28', 1)).toBe('2024-02-29');
    });

    it('0〜99 年をずらさない', () => {
      expect(addDays('0050-06-01', 1)).toBe('0050-06-02');
    });
  });

  describe('addMonths', () => {
    it('移った先に同じ日が無ければ月末で止める', () => {
      expect(addMonths('2023-01-31', 1)).toBe('2023-02-28');
      expect(addMonths('2024-03-31', -1)).toBe('2024-02-29');
      expect(addMonths('2023-12-15', 1)).toBe('2024-01-15');
      expect(addMonths('2023-01-15', -12)).toBe('2022-01-15');
    });
  });

  describe('startOfWeek', () => {
    it('週の始まりの曜日に合わせて戻る', () => {
      // 2023-01-04 は水曜
      expect(startOfWeek('2023-01-04', 7)).toBe('2023-01-01');
      expect(startOfWeek('2023-01-04', 1)).toBe('2023-01-02');
      expect(startOfWeek('2023-01-01', 1)).toBe('2022-12-26');
    });
  });

  describe('monthWeeks', () => {
    it('月の 1 日を含む週から 6 週ぶん並べる', () => {
      // 2023 年 2 月 1 日は水曜
      const weeks = monthWeeks('2023-02-14', 7);

      expect(weeks).toHaveLength(6);
      expect(weeks[0]).toStrictEqual([
        '2023-01-29',
        '2023-01-30',
        '2023-01-31',
        '2023-02-01',
        '2023-02-02',
        '2023-02-03',
        '2023-02-04',
      ]);
      expect(weeks[5]?.[6]).toBe('2023-03-11');
    });

    it('月曜始まりでは列がずれる', () => {
      expect(monthWeeks('2023-02-14', 1)[0]?.[0]).toBe('2023-01-30');
    });
  });

  describe('localToday', () => {
    afterEach(() => {
      vi.useRealTimers();
    });

    it('閲覧者のタイムゾーンでの日付を返す', () => {
      vi.useFakeTimers({ now: new Date(2023, 0, 2, 23, 59, 59) });

      expect(localToday()).toBe('2023-01-02');
    });
  });

  describe('subscribeToDateChange', () => {
    afterEach(() => {
      vi.useRealTimers();
    });

    it('閲覧者のタイムゾーンで日付が変わるたびに知らせる', () => {
      vi.useFakeTimers({ now: new Date(2023, 0, 2, 23, 59, 59) });
      const onChange = vi.fn<() => void>();
      subscribeToDateChange(onChange);

      vi.advanceTimersByTime(999);
      expect(onChange).not.toHaveBeenCalled();
      vi.advanceTimersByTime(1);
      expect(onChange).toHaveBeenCalledTimes(1);
      vi.advanceTimersByTime(24 * 60 * 60 * 1000);
      expect(onChange).toHaveBeenCalledTimes(2);
    });

    it('購読をやめたら知らせない', () => {
      vi.useFakeTimers({ now: new Date(2023, 0, 2, 23, 59, 59) });
      const onChange = vi.fn<() => void>();
      const unsubscribe = subscribeToDateChange(onChange);

      unsubscribe();
      vi.advanceTimersByTime(24 * 60 * 60 * 1000);
      expect(onChange).not.toHaveBeenCalled();
    });
  });

  describe('clampDate', () => {
    it('範囲の外を端に寄せる', () => {
      expect(clampDate('2023-01-01', '2023-02-01', undefined)).toBe(
        '2023-02-01',
      );
      expect(clampDate('2023-03-01', undefined, '2023-02-01')).toBe(
        '2023-02-01',
      );
      expect(clampDate('2023-02-10', '2023-02-01', '2023-02-28')).toBe(
        '2023-02-10',
      );
    });
  });
}
