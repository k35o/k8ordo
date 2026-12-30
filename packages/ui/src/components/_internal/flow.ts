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
 * 要素の書字方向から、ブロックが積まれていく向き（一覧の項目が並ぶ向き）と、
 * 行が進む向き（タブが並び、階層が下がり、サブメニューが開く向き）を読む。
 */
export const readFlow = (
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

/** 要素を DOM の並びに揃える比較関数 */
export const compareDocumentOrder = (a: Element, b: Element): number =>
  a.compareDocumentPosition(b) & Node.DOCUMENT_POSITION_FOLLOWING ? -1 : 1;
