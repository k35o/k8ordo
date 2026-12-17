import { clsx } from 'clsx';

import type { Placement } from '../../../types/variables';

import styles from './anchor-positioning.module.css';

const PLACEMENT = {
  top: styles.top,
  'top-start': styles.topStart,
  'top-end': styles.topEnd,
  bottom: styles.bottom,
  'bottom-start': styles.bottomStart,
  'bottom-end': styles.bottomEnd,
  left: styles.left,
  'left-start': styles.leftStart,
  'left-end': styles.leftEnd,
  right: styles.right,
  'right-start': styles.rightStart,
  'right-end': styles.rightEnd,
} as const satisfies Record<Placement, string>;

export const contentAnchorClass = (
  placement: Placement,
  flipDisabled: boolean,
): string =>
  clsx(styles.anchored, PLACEMENT[placement], !flipDisabled && styles.flip);

const WRITING_MODE = new Map([
  ['horizontal-tb', styles.horizontalTb],
  ['vertical-rl', styles.verticalRl],
  ['vertical-lr', styles.verticalLr],
  ['sideways-rl', styles.sidewaysRl],
  ['sideways-lr', styles.sidewaysLr],
]);

export type Flow = {
  direction: 'ltr' | 'rtl';
  writingModeClass: string | undefined;
};

export const flowOf = (element: Element): Flow => {
  const { direction, writingMode } = getComputedStyle(element);
  return {
    direction: direction === 'rtl' ? 'rtl' : 'ltr',
    writingModeClass: WRITING_MODE.get(writingMode),
  };
};
