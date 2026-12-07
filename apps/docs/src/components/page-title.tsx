import type { FC } from 'react';

/**
 * ページの <title>。React 19 が木のどこにあっても head に持ち上げるので、
 * ページは見出しと同じ場所に書く。ルートレイアウトは title を持たない
 * （同時に画面にあるのは 1 つだけ、が規則）。
 */
export const PageTitle: FC<{ name: string }> = ({ name }) => (
  <title>{`${name} · k8ordo`}</title>
);
