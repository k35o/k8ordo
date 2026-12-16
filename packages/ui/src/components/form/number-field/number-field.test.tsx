import { describe, expect, it } from 'vite-plus/test';
import { render } from 'vitest-browser-react';
import { page, userEvent } from 'vitest/browser';

import { NumberField } from './number-field';

import '../../../styles/index.css';

// ボタンがフォーカスを取るのは本物のマウスの mousedown の既定の動きなので、
// ストーリーの play の合成のクリックでは確かめられない
describe('NumberField のステッパー', () => {
  it('マウスで押しても、フォーカスは入力欄に残り、続けて矢印キーが効く', async () => {
    await render(<NumberField aria-label="数量" defaultValue={5} />);
    const input = page.getByRole('spinbutton', { name: '数量' });

    await userEvent.click(input);
    await userEvent.click(
      page.getByRole('button', { name: '増やす', includeHidden: true }),
    );

    await expect.element(input).toHaveFocus();
    await expect.element(input).toHaveValue('6');

    await userEvent.keyboard('{ArrowUp}');

    await expect.element(input).toHaveValue('7');
  });

  it('入力欄にフォーカスが無いときにマウスで押すと、入力欄へフォーカスが移る', async () => {
    await render(<NumberField aria-label="数量" defaultValue={5} />);
    const input = page.getByRole('spinbutton', { name: '数量' });

    await userEvent.click(
      page.getByRole('button', { name: '減らす', includeHidden: true }),
    );

    await expect.element(input).toHaveFocus();
    await expect.element(input).toHaveValue('4');

    await userEvent.keyboard('{ArrowDown}');

    await expect.element(input).toHaveValue('3');
  });
});
