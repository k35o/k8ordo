import { describe, expect, it, onTestFinished } from 'vite-plus/test';
import { render } from 'vitest-browser-react';
import { page } from 'vitest/browser';

import { Drawer } from '.';

import '../../../styles/index.css';

const inlineEdges = (element: Element) => {
  const { left, right } = element.getBoundingClientRect();
  return { left, right };
};

describe('24rem より狭いページの Drawer', () => {
  it.each([
    ['ltr', 'right'],
    ['ltr', 'left'],
    ['rtl', 'right'],
    ['rtl', 'left'],
  ] as const)(
    '%s の文書で %s から出す面は、ページの幅に収まる',
    async (dir, side) => {
      const { innerWidth, innerHeight } = window;
      await page.viewport(360, 640);
      document.documentElement.dir = dir;
      onTestFinished(async () => {
        document.documentElement.removeAttribute('dir');
        await page.viewport(innerWidth, innerHeight);
      });
      await render(
        <Drawer defaultOpen label="メニュー" side={side}>
          <p>本文の段落</p>
        </Drawer>,
      );
      const drawer = page.getByRole('dialog', { name: 'メニュー' });
      await expect.element(drawer).toBeVisible();

      expect(inlineEdges(drawer.element())).toStrictEqual(
        inlineEdges(document.body),
      );
    },
  );
});
