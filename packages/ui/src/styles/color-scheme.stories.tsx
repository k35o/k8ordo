import { expect } from 'storybook/test';

import preview from '../../.storybook/preview';

import styles from './color-scheme.stories.module.css';

const meta = preview.meta({
  title: 'styles/color-scheme',
  render: () => (
    <div className={styles.column}>
      <p className={styles.text}>ページの配色に従う</p>
      <div className={styles.island} data-color-scheme="dark">
        <p className={styles.text}>dark に固定した領域</p>
      </div>
    </div>
  ),
});

const colorSchemeOf = (element: Element): string =>
  getComputedStyle(element).colorScheme;

const colorOf = (element: Element): string => getComputedStyle(element).color;

// 変数の文字列は light-dark() のまま継がれて配色によらず同じなので、輪を
// 描いた box-shadow を読む。スナップショットに残らないよう、読んだらすぐ外す
const focusRingOf = (element: Element): string => {
  const probe = document.createElement('span');
  probe.style.boxShadow = 'var(--shadow-ring-info)';
  element.append(probe);
  const { boxShadow } = getComputedStyle(probe);
  probe.remove();
  return boxShadow;
};

export const LightPage = meta.story({
  parameters: { theme: 'light' },
  play: async ({ canvas }) => {
    const page = canvas.getByText('ページの配色に従う');
    const island = canvas.getByText('dark に固定した領域');

    await expect(colorSchemeOf(document.documentElement)).toBe('light');
    await expect(colorSchemeOf(island)).toBe('dark');
    await expect(colorOf(island)).not.toBe(colorOf(page));
    await expect(focusRingOf(island)).not.toBe(focusRingOf(page));
  },
});

export const DarkPage = meta.story({
  parameters: { theme: 'dark' },
  play: async ({ canvas }) => {
    const page = canvas.getByText('ページの配色に従う');
    const island = canvas.getByText('dark に固定した領域');

    await expect(colorSchemeOf(document.documentElement)).toBe('dark');
    await expect(colorOf(island)).toBe(colorOf(page));
    await expect(focusRingOf(island)).toBe(focusRingOf(page));
  },
});
