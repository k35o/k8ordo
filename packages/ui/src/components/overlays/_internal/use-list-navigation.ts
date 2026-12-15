'use client';

import { useEffect, useRef } from 'react';
import type {
  Dispatch,
  KeyboardEvent,
  PointerEvent,
  SetStateAction,
} from 'react';

import { isComposing } from '../../_internal/composing';

export type ListItemProps = {
  id: string;
  ref: (node: HTMLElement | null) => (() => void) | undefined;
  tabIndex: number;
  onFocus: () => void;
};

export type ListNavigation = {
  getContentProps: () => {
    onKeyDown: (event: KeyboardEvent<HTMLElement>) => void;
    onPointerMove: (event: PointerEvent<HTMLElement>) => void;
  };
  /** `id` は項目自身の `useId`。項目の順番は DOM の並びで決まる */
  getItemProps: (id: string) => ListItemProps;
  /** 先頭の項目をアクティブにする。キーボードで開いたときに呼ぶ */
  activateFirst: () => void;
  /** アクティブな項目が無ければ先頭をアクティブにする。開いたときに呼ぶ */
  activateInitial: () => void;
  /** アクティブな項目を無くす。閉じたときに呼ぶ */
  reset: () => void;
};

export type Side = 'top' | 'right' | 'bottom' | 'left';

const OPPOSITE: Record<Side, Side> = {
  top: 'bottom',
  right: 'left',
  bottom: 'top',
  left: 'right',
};

export const oppositeOf = (side: Side): Side => OPPOSITE[side];

const ARROW_KEY: Record<Side, string> = {
  top: 'ArrowUp',
  right: 'ArrowRight',
  bottom: 'ArrowDown',
  left: 'ArrowLeft',
};

/** その向きを指す矢印キーの `key` */
export const arrowKeyOf = (side: Side): string => ARROW_KEY[side];

/**
 * 一覧の項目が並んでいく向き（ブロック方向の終わり）と、行が進む向き
 * （インライン方向の終わり）を、要素の書字方向から読む。項目は前者の矢印キーで
 * 進み、サブメニューは後者の側に開く。
 */
export const readListFlow = (
  element: Element,
): { blockEnd: Side; inlineEnd: Side } => {
  const { writingMode, direction } = getComputedStyle(element);
  const rtl = direction === 'rtl';
  if (writingMode === 'horizontal-tb') {
    return { blockEnd: 'bottom', inlineEnd: rtl ? 'left' : 'right' };
  }
  // sideways-lr だけは、行が下から上へ進む
  const upward = (writingMode === 'sideways-lr') !== rtl;
  return {
    blockEnd: writingMode.endsWith('-lr') ? 'right' : 'left',
    inlineEnd: upward ? 'top' : 'bottom',
  };
};

// 続けて打った文字をつなぐ間隔
const TYPEAHEAD_TIMEOUT = 500;

// Space は項目を選ぶキーなので、探す文字にしない
const isTypeaheadKey = (event: KeyboardEvent<HTMLElement>): boolean =>
  /^\S$/u.test(event.key) &&
  !event.ctrlKey &&
  !event.altKey &&
  !event.metaKey &&
  !isComposing(event);

const inDocumentOrder = (items: ReadonlySet<HTMLElement>): HTMLElement[] =>
  [...items].toSorted((a, b) =>
    a.compareDocumentPosition(b) & Node.DOCUMENT_POSITION_FOLLOWING ? -1 : 1,
  );

/**
 * 矢印キーによる roving-tabindex のリストナビゲーション。
 *
 * コンテンツの書字方向に追従してキーを割り当てる:
 * - 横書き: ↑=前 / ↓=次
 * - 縦書き(vertical-rl, 項目は右→左に並ぶ): ←=次 / →=前（↑/↓ も保険として有効）
 *
 * roving-tabindex: アクティブな項目だけ tabIndex=0、他は -1。アクティブ変更時に
 * その項目へフォーカスを移す。開閉はブラウザの popover が持つので、開いた・
 * 閉じたあとに呼び出し側が activateInitial と reset を呼ぶ。hover で開く
 * サブメニューのようにフォーカスを奪ってはいけない場合は activateInitial を呼ばず、
 * キーボード開時だけ activateFirst する。
 *
 * マウスを動かして指した項目もアクティブにする（フォーカスを移す）ので、強調
 * される項目と矢印キーの起点はいつも 1 つになる。キーで送った一覧が止まった
 * ポインタの下を流れても項目を奪わないよう、mouseenter ではなくポインタの移動で
 * 指す。
 *
 * 文字キーでは、打った文字で始まる項目へ移る（typeahead）。大文字と小文字は
 * 区別しない。
 *
 * 項目は index を受け取らない。子を合成するメニューでは、項目が自分の位置を
 * 知るには親が数えて注入するしかなく、条件付きで出し入れすると数え直しになる。
 * 登録された要素を DOM の順に並べ直せば、描かれた並びがそのまま順番になる。
 */
export const useListNavigation = ({
  activeId,
  setActiveId,
}: {
  activeId: string | null;
  setActiveId: Dispatch<SetStateAction<string | null>>;
}): ListNavigation => {
  const itemElementsRef = useRef(new Set<HTMLElement>());
  const typedRef = useRef({ text: '', at: Number.NEGATIVE_INFINITY });

  useEffect(() => {
    if (activeId === null) {
      return;
    }
    for (const item of itemElementsRef.current) {
      if (item.id === activeId && document.activeElement !== item) {
        item.focus();
      }
    }
  }, [activeId]);

  const activateAt = (
    pick: (items: HTMLElement[]) => HTMLElement | undefined,
  ) => {
    setActiveId(pick(inDocumentOrder(itemElementsRef.current))?.id ?? null);
  };

  const move = (delta: 1 | -1) => {
    const items = inDocumentOrder(itemElementsRef.current);
    const total = items.length;
    if (total === 0) {
      return;
    }
    setActiveId((prev) => {
      const current = items.findIndex((item) => item.id === prev);
      const base = current === -1 ? (delta === 1 ? -1 : total) : current;
      const next = base + delta;
      return items[(next + total) % total]?.id ?? prev;
    });
  };

  const typeahead = (event: KeyboardEvent<HTMLElement>) => {
    const previous = typedRef.current;
    const key = event.key.toLocaleLowerCase();
    const text =
      (event.timeStamp - previous.at <= TYPEAHEAD_TIMEOUT
        ? previous.text
        : '') + key;
    typedRef.current = { text, at: event.timeStamp };
    // 同じ文字を重ねたときは、その 1 文字で始まる項目を今の項目の次から順に回る。
    // 別の文字を打ち足したときは今の項目から探し、打ち足しても今の項目に留まる
    const cycling = text.replaceAll(key, '') === '';
    const search = cycling ? key : text;
    const items = inDocumentOrder(itemElementsRef.current);
    setActiveId((prev) => {
      const current = items.findIndex((item) => item.id === prev);
      const start = cycling ? current + 1 : Math.max(current, 0);
      const match = [...items.slice(start), ...items.slice(0, start)].find(
        (item) =>
          item.textContent.trim().toLocaleLowerCase().startsWith(search),
      );
      return match?.id ?? prev;
    });
  };

  const onKeyDown = (event: KeyboardEvent<HTMLElement>) => {
    const { blockEnd } = readListFlow(event.currentTarget);
    switch (event.key) {
      case arrowKeyOf(blockEnd):
        event.preventDefault();
        move(1);
        break;
      case arrowKeyOf(oppositeOf(blockEnd)):
        event.preventDefault();
        move(-1);
        break;
      case 'Home':
        event.preventDefault();
        activateAt((items) => items.at(0));
        break;
      case 'End':
        event.preventDefault();
        activateAt((items) => items.at(-1));
        break;
      default:
        if (isTypeaheadKey(event)) {
          event.preventDefault();
          typeahead(event);
        }
        break;
    }
  };

  // 項目ごとではなく一覧で受ける。項目の props は renderAnchor に渡す公開の形で、
  // 増やすと自前のリンクの部品がそれを展開し忘れる
  const onPointerMove = (event: PointerEvent<HTMLElement>) => {
    const { target } = event;
    if (event.pointerType !== 'mouse' || !(target instanceof Node)) {
      return;
    }
    for (const item of itemElementsRef.current) {
      if (item.contains(target) && document.activeElement !== item) {
        // 指しただけでページやパネルをスクロールさせない
        item.focus({ preventScroll: true });
      }
    }
  };

  return {
    getContentProps: () => ({ onKeyDown, onPointerMove }),
    getItemProps: (id) => ({
      id,
      ref: (node) => {
        if (node === null) {
          return undefined;
        }
        itemElementsRef.current.add(node);
        return () => {
          itemElementsRef.current.delete(node);
        };
      },
      tabIndex: activeId === id ? 0 : -1,
      onFocus: () => {
        setActiveId(id);
      },
    }),
    activateFirst: () => {
      activateAt((items) => items.at(0));
    },
    activateInitial: () => {
      const items = inDocumentOrder(itemElementsRef.current);
      setActiveId((prev) => prev ?? items[0]?.id ?? null);
    },
    reset: () => {
      setActiveId(null);
    },
  };
};
