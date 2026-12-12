'use client';

import { useId, useState } from 'react';

// 指した行だけに渡す ref。関数を 1 つにしておくと、指す行が変わったときにだけ呼ばれる
const scrollIntoView = (node: HTMLElement | null) => {
  node?.scrollIntoView({ block: 'nearest' });
};

export type ActiveDescendant = {
  listboxId: string;
  active: number | undefined;
  activeId: string | undefined;
  point: (index: number | undefined) => void;
  step: (delta: 1 | -1) => void;
  getOptionProps: (index: number) => {
    id: string;
    onMouseMove: () => void;
    ref: ((node: HTMLElement | null) => void) | undefined;
  };
};

/**
 * 絞り込みで行が減っても実在する行を指すよう、指す行は番号で持って描画のたびに
 * `count` に収める。マウスは動かしたときだけ行を指す。キーで送った一覧が止まった
 * ポインタの下を流れても、指している行は動かさない。
 */
export const useActiveDescendant = ({
  count,
  loop,
  initial,
}: {
  count: number;
  loop: boolean;
  initial?: number;
}): ActiveDescendant => {
  const id = useId();
  const [pointed, setPointed] = useState(initial);
  const active =
    pointed === undefined || count === 0
      ? undefined
      : Math.min(pointed, count - 1);
  const optionId = (index: number) => `${id}-option-${String(index)}`;

  return {
    listboxId: `${id}-listbox`,
    active,
    activeId: active === undefined ? undefined : optionId(active),
    point: setPointed,
    step: (delta) => {
      if (active === undefined) {
        setPointed(delta === 1 ? 0 : Math.max(count - 1, 0));
        return;
      }
      const next = active + delta;
      setPointed(
        loop ? (next + count) % count : Math.min(Math.max(next, 0), count - 1),
      );
    },
    getOptionProps: (index) => ({
      id: optionId(index),
      onMouseMove: () => {
        setPointed(index);
      },
      ref: active === index ? scrollIntoView : undefined,
    }),
  };
};
