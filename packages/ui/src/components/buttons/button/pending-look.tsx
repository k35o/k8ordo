'use client';

import type { FC } from 'react';
import { useEffect, useState } from 'react';

import { Spinner } from '../../feedback/spinner/spinner';

import styles from './pending-look.module.css';

// すぐ終わる処理で見た目が瞬かないよう、出すまで待つ
const SHOW_AFTER_MS = 200;
// 出してすぐ消すと瞬いて見えるので、出したら最低これだけ残す
const SHOW_AT_LEAST_MS = 500;

/** 見た目だけに使う。aria-busy や押下の無視は、遅らせずに保留そのものに従わせる。 */
export const usePendingLook = (isPending: boolean): boolean => {
  const [shownSince, setShownSince] = useState<number | null>(null);

  useEffect(() => {
    if (isPending && shownSince === null) {
      const timer = setTimeout(() => {
        setShownSince(performance.now());
      }, SHOW_AFTER_MS);
      return () => {
        clearTimeout(timer);
      };
    }
    if (!isPending && shownSince !== null) {
      const timer = setTimeout(
        () => {
          setShownSince(null);
        },
        Math.max(0, shownSince + SHOW_AT_LEAST_MS - performance.now()),
      );
      return () => {
        clearTimeout(timer);
      };
    }
    return undefined;
  }, [isPending, shownSince]);

  return shownSince !== null;
};

/** ボタンの上に重ねるスピナー。ボタンに `host`、中身に `concealed`（pending-look.module.css）を付けて使う。 */
export const PendingSpinner: FC<{ size: 'sm' | 'md' }> = ({ size }) => (
  // 名前はボタンの中身から作られるので、スピナーの名前が混ざらないよう隠す。
  // 待っていることは aria-busy が伝える
  <span aria-hidden className={styles.overlay}>
    <Spinner size={size} />
  </span>
);
