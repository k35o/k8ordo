import { describe, expect, it } from 'vite-plus/test';
import { render } from 'vitest-browser-react';
import { page, userEvent } from 'vitest/browser';

import { RangeSlider } from './range-slider';

import '../../../styles/index.css';

// 押せるかどうかは、どの要素がポインタを受けるかで決まるので、本物のポインタで
// 押す。force は、押せない点を押したときに Playwright が待ち続けないため
describe('RangeSlider のつまみ', () => {
  it('描いたつまみの縁から 4px 外を押しても、そのつまみが動く', async () => {
    await render(
      <div style={{ inlineSize: '320px' }}>
        <RangeSlider aria-label="価格" defaultValue={[20, 80]} />
      </div>,
    );
    const start = page.getByRole('slider', { name: '価格 最小' });
    const end = page.getByRole('slider', { name: '価格 最大' });
    // 幅 320px、つまみ 16px の 20 の中心は 8 + 0.2 × 304 = 68.8px
    await userEvent.click(start, { force: true, position: { x: 81, y: 16 } });

    await expect.element(start).not.toHaveValue('20');
    await expect.element(end).toHaveValue('80');
  });

  it('2 つのつまみから離れた溝を押しても、どちらも動かない', async () => {
    await render(
      <div style={{ inlineSize: '320px' }}>
        <RangeSlider aria-label="価格" defaultValue={[20, 80]} />
      </div>,
    );

    await userEvent.click(page.getByRole('group', { name: '価格' }), {
      force: true,
      position: { x: 160, y: 16 },
    });

    await expect
      .element(page.getByRole('slider', { name: '価格 最小' }))
      .toHaveValue('20');
    await expect
      .element(page.getByRole('slider', { name: '価格 最大' }))
      .toHaveValue('80');
  });
});
