import type { CSSProperties } from 'react';

import type { Placement } from '../../../types/variables';

/**
 * CSS Anchor Positioning による配置ヘルパー。
 *
 * placement を position-area / position-try-fallbacks / 対向辺マージン（offset 相当）へ
 * 変換する。
 */

// Placement を position-area へ写像する。
// `span-*` は anchor 中央から該当方向へ伸びる領域を指し、その先頭辺に揃うため、
// `-start` は開始辺揃え（span を終わり側へ）、`-end` は終了辺揃えになる。
// 出す側（top など）は物理のまま、揃える辺は popover 自身の書字方向で決める
// （self-）。右から左の文書では `-start` が右端に揃う。self- の付かない x-start
// などは包含ブロック（画面）の向きで決まり、ページの一部だけを右から左にした
// ときに効かない
const POSITION_AREA: Record<Placement, string> = {
  top: 'top',
  'top-start': 'top span-self-x-end',
  'top-end': 'top span-self-x-start',
  bottom: 'bottom',
  'bottom-start': 'bottom span-self-x-end',
  'bottom-end': 'bottom span-self-x-start',
  left: 'left',
  'left-start': 'left span-self-y-end',
  'left-end': 'left span-self-y-start',
  right: 'right',
  'right-start': 'right span-self-y-end',
  'right-end': 'right span-self-y-start',
};

export type Flow = Pick<CSSProperties, 'direction' | 'writingMode'>;

const WRITING_MODES = [
  'horizontal-tb',
  'vertical-rl',
  'vertical-lr',
  'sideways-rl',
  'sideways-lr',
] as const;

export const flowOf = (element: Element): Flow => {
  const { direction, writingMode } = getComputedStyle(element);
  return {
    direction: direction === 'rtl' ? 'rtl' : 'ltr',
    writingMode: WRITING_MODES.find((mode) => mode === writingMode),
  };
};

// offset(8) 相当。anchor と対向する辺にだけ余白を付けて 8px の隙間を作る。
const GAP = '8px';
const sideGap = (side: string): CSSProperties => {
  switch (side) {
    case 'top':
      return { marginBottom: GAP };
    case 'bottom':
      return { marginTop: GAP };
    case 'left':
      return { marginRight: GAP };
    case 'right':
      return { marginLeft: GAP };
    default:
      return {};
  }
};

/**
 * Popover content（位置決め対象）に適用する style。アンカーは
 * `showPopover({ source })` で渡した trigger（暗黙のアンカー）。
 * `flipDisabled` のときは position-try-fallbacks を付けず、はみ出しても反転しない。
 */
export const getContentAnchorStyle = (
  placement: Placement,
  flipDisabled: boolean,
): CSSProperties => {
  const side = placement.split('-')[0] ?? 'bottom';
  return {
    position: 'fixed',
    // UA の `[popover]` は inset:0 / margin:auto で中央寄せするため、
    // position-area で配置できるよう打ち消す。
    inset: 'auto',
    margin: 0,
    // UA の `[popover] { overflow: auto }` は内側の影・角丸をクリップするため visible に戻す。
    overflow: 'visible',
    // UA の `[popover]` 既定 `background-color: Canvas`（OS のカラースキームに追従し
    // アプリの data-color-scheme と一致しない）/ `border: solid` / `padding: 0.25em` を打ち消す。
    // 見た目（背景・余白・角丸）は内側の renderItem 側が持つため、ラッパーは透明にする。
    background: 'transparent',
    border: 0,
    padding: 0,
    ...sideGap(side),
    // 初期値（normal）に頼らず auto と書く。初期値を none として扱う
    // Chromium（144〜150）は、暗黙のアンカーを使わずに配置するため。
    positionAnchor: 'auto',
    positionArea: POSITION_AREA[placement],
    ...(flipDisabled
      ? {}
      : {
          positionTryFallbacks:
            'flip-block, flip-inline, flip-block flip-inline',
        }),
  };
};
