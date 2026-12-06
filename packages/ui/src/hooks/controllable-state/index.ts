'use client';

import { useCallback, useState } from 'react';

type UseControllableStateProps<T> = {
  value?: T;
  defaultValue: T;
  onChange?: (value: T) => void;
};

/**
 * 3 つ目の syncUncontrolled は、非制御のときだけ値を変え、onChange では知らせない。
 * 要素がすでに持っている値（hydrate の前に打たれた値、再読み込みでブラウザが戻した値）に
 * 描くものを合わせるためのもの。その変更を知らせるのは React の役目で、ここでも知らせると
 * React がそれを送り直すようになったとき onChange が 2 回呼ばれる
 */
export const useControllableState = <T>({
  value,
  defaultValue,
  onChange,
}: UseControllableStateProps<T>): [
  T,
  (next: T | ((prev: T) => T)) => void,
  (next: T) => void,
] => {
  const isControlled = value !== undefined;
  const [internalValue, setInternalValue] = useState(defaultValue);
  const currentValue = isControlled ? value : internalValue;

  const setValue = useCallback(
    (next: T | ((prev: T) => T)) => {
      const nextValue =
        typeof next === 'function'
          ? (next as (prev: T) => T)(currentValue)
          : next;

      if (!isControlled) {
        setInternalValue(nextValue);
      }
      onChange?.(nextValue);
    },
    [currentValue, isControlled, onChange],
  );

  const syncUncontrolled = useCallback(
    (next: T) => {
      if (!isControlled) {
        setInternalValue(next);
      }
    },
    [isControlled],
  );

  return [currentValue, setValue, syncUncontrolled];
};
