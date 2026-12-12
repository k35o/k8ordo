import { describe, expect, it } from 'vite-plus/test';
import { render } from 'vitest-browser-react';
import { page, userEvent } from 'vitest/browser';

import { Combobox } from './combobox';

import '../../../styles/index.css';

const options = Array.from({ length: 30 }, (_, index) => ({
  value: `v${String(index + 1)}`,
  label: `候補 ${String(index + 1)}`,
}));

const pointedLabel = (input: Element) =>
  document.querySelector(
    `#${CSS.escape(input.getAttribute('aria-activedescendant') ?? '')}`,
  )?.textContent;

const nextFrame = () =>
  new Promise((resolve) => {
    requestAnimationFrame(resolve);
  });

// 一覧の下に止まったポインタと、それを流れる行は、ストーリーの play の合成の
// ポインタでは起きない。ここだけ本物のポインタで動かす
describe('Combobox の一覧', () => {
  it('矢印キーで送った一覧が止まったポインタの下を流れても、指す行はキーで決まる', async () => {
    await render(<Combobox aria-label="候補" options={options} />);
    const input = page.getByRole('combobox', { name: '候補' });

    await userEvent.click(input);
    await userEvent.hover(page.getByRole('option', { name: '候補 3' }));
    await expect.poll(() => pointedLabel(input.element())).toBe('候補 3');

    for (let step = 0; step < 15; step += 1) {
      await userEvent.keyboard('{ArrowDown}');
    }
    await nextFrame();
    await nextFrame();

    expect(pointedLabel(input.element())).toBe('候補 18');
  });
});
