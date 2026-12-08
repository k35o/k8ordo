import { describe, expect, it, vi } from 'vite-plus/test';
import { render } from 'vitest-browser-react';
import { page, userEvent } from 'vitest/browser';

import { DatePicker } from './date-picker';

import '../../../styles/index.css';

// カレンダーを閉じる Escape はブラウザの close watcher が受けるので、ストーリーの
// play の合成のキーでは閉じない。ここだけ本物のキーで押す
describe('DatePicker のカレンダー', () => {
  it('Escape で閉じても値は変わらず、起動ボタンへフォーカスが戻る', async () => {
    const changeAction = vi.fn();
    await render(
      <DatePicker
        aria-label="開催日"
        defaultValue="2023-03-15"
        changeAction={changeAction}
      />,
    );
    const trigger = page.getByRole('button', { name: 'カレンダーから選ぶ' });

    await userEvent.click(trigger);
    const dialog = page.getByRole('dialog');
    await expect
      .poll(() => dialog.element().contains(document.activeElement))
      .toBe(true);

    await userEvent.keyboard('{ArrowRight}{Escape}');

    await expect.element(page.getByRole('dialog')).not.toBeInTheDocument();
    await expect
      .element(page.getByLabelText('開催日'))
      .toHaveValue('2023-03-15');
    expect(changeAction).not.toHaveBeenCalled();
    await expect.element(trigger).toHaveFocus();
  });
});
