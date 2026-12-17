import { expect } from 'storybook/test';

import preview from '../../../../.storybook/preview';
import { Skeleton } from './skeleton';

const meta = preview.meta({
  title: 'components/feedback/skeleton',
  component: Skeleton,
});

export const Default = meta.story();

export const Circle = meta.story({
  args: {
    shape: 'circle',
  },
});

/**
 * 動きを減らす設定では明滅させず、地だけを描く。テストは
 * `prefers-reduced-motion: reduce` で走る。
 */
export const ReducedMotion = meta.story({
  render: () => <Skeleton data-testid="skeleton" />,
  play: async ({ canvas }) => {
    const skeleton = canvas.getByTestId('skeleton');

    await expect(skeleton.getAnimations()).toHaveLength(0);
    await expect(getComputedStyle(skeleton).opacity).toBe('1');
  },
});
