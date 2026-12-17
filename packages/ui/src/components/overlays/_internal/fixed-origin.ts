export type Point = { x: number; y: number };

/**
 * `position: fixed` の要素の包含ブロックの原点を、画面の座標（clientX や
 * getBoundingClientRect と同じ座標）で返す。
 *
 * 画面の座標を left / top にそのまま置くと、ずれることがある。Chromium は
 * 右から左の iframe でルートのスクロールバーの溝を左に置き、fixed の包含
 * ブロックの原点だけを溝の幅だけ右へずらす。
 */
export const fixedOriginOf = (element: HTMLElement): Point => {
  const placed = element.getBoundingClientRect();
  const { left, top } = getComputedStyle(element);
  return {
    x: placed.left - Number.parseFloat(left),
    y: placed.top - Number.parseFloat(top),
  };
};
