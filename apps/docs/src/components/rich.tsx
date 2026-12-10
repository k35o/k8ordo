import { Code } from '@k8ordo/ui';
import type { FC } from 'react';

import styles from './rich.module.css';

/** 文言を `code` の所で分ける。奇数番目が code 部分になる。 */
export const splitCode = (text: string): string[] => text.split(/`([^`]+)`/u);

export const InlineCode: FC<{ children: string }> = ({ children }) => (
  <span className={styles.code}>
    <Code>{children}</Code>
  </span>
);

/**
 * 文言中の `code` をインラインコードとして描画する（奇数番目が code 部分）。
 * 文言そのものは呼ぶ側が `text()` で引いて渡す。Server Component からも
 * Client Component からも同じに使える。
 */
export const Rich: FC<{ children: string }> = ({ children: text }) =>
  splitCode(text).map((part, index) =>
    index % 2 === 1 ? (
      // 一つの文字列を分割した断片で、並び替わることがないので位置が鍵になる
      // oxlint-disable-next-line react/no-array-index-key
      <InlineCode key={String(index)}>{part}</InlineCode>
    ) : (
      part
    ),
  );
