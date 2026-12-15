/**
 * 要素がポインタを受ける幅と高さ。WCAG 2.5.8 の 24 × 24 CSS px は押せる
 * 範囲のことなので、描いた大きさ（getBoundingClientRect）ではなく
 * elementFromPoint で、要素の中心を通る横と縦の線の上を 1px ごとに数える。
 */
export const targetSize = (
  element: Element,
): { width: number; height: number } => {
  const rect = element.getBoundingClientRect();
  const centerX = rect.left + rect.width / 2;
  const centerY = rect.top + rect.height / 2;
  const hits = (point: (offset: number) => [number, number]): number => {
    let count = 0;
    for (let offset = -48; offset <= 48; offset += 1) {
      const hit = document.elementFromPoint(...point(offset));
      if (hit !== null && element.contains(hit)) {
        count += 1;
      }
    }
    return count;
  };
  return {
    width: hits((offset) => [centerX + offset, centerY]),
    height: hits((offset) => [centerX, centerY + offset]),
  };
};
