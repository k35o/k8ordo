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
