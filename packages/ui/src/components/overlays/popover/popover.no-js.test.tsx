import type { ReactNode } from 'react';
import { renderToString } from 'react-dom/server';
import { describe, expect, it, onTestFinished } from 'vite-plus/test';
import { page, userEvent } from 'vitest/browser';

import { Popover } from '.';
import { Button } from '../../buttons/button';
import { DatePicker } from '../../form/date-picker';
import { DropdownMenu } from '../dropdown-menu';
import { ListBox } from '../list-box';

import '../../../styles/index.css';

const drawWithoutScript = (node: ReactNode) => {
  const container = document.createElement('div');
  container.innerHTML = renderToString(node);
  document.body.append(container);
  onTestFinished(() => {
    container.remove();
  });
};

describe('JavaScript が動く前の Popover', () => {
  it('起動ボタンで起動ボタンの下に開き、もう一度押すと閉じる', async () => {
    drawWithoutScript(
      <Popover.Root placement="bottom-start">
        <Popover.Trigger
          renderItem={(props) => <Button {...props}>共有</Button>}
        />
        <Popover.Content label="共有の設定">
          <a href="/share">リンクをコピーする</a>
        </Popover.Content>
      </Popover.Root>,
    );
    const trigger = page.getByRole('button', { name: '共有' });
    const panel = page.getByRole('dialog', { name: '共有の設定' });

    await userEvent.click(trigger);
    await expect.element(panel).toBeVisible();
    const triggerBox = trigger.element().getBoundingClientRect();
    const panelBox = panel.element().getBoundingClientRect();
    expect(panelBox.top).toBeGreaterThanOrEqual(triggerBox.bottom);
    expect(Math.round(panelBox.left)).toBe(Math.round(triggerBox.left));

    await userEvent.click(trigger);
    await expect.element(panel).not.toBeInTheDocument();
  });
});

describe('JavaScript が動く前の DropdownMenu', () => {
  it('起動ボタンでメニューを開き、リンクの項目をたどれる', async () => {
    drawWithoutScript(
      <DropdownMenu.Root>
        <DropdownMenu.Trigger label="アカウント" />
        <DropdownMenu.Content>
          <DropdownMenu.Item href="/settings" label="設定" />
        </DropdownMenu.Content>
      </DropdownMenu.Root>,
    );

    await userEvent.click(page.getByRole('button', { name: 'アカウント' }));
    await expect
      .element(page.getByRole('menuitem', { name: '設定' }))
      .toHaveAttribute('href', '/settings');
  });
});

describe('JavaScript が無いと選べない中身は開かない', () => {
  it('DatePicker のカレンダーのボタンは、空の箱を開かない', async () => {
    drawWithoutScript(<DatePicker aria-label="日付" />);

    await userEvent.click(
      page.getByRole('button', { name: 'カレンダーから選ぶ' }),
    );
    expect(document.querySelector(':popover-open')).toBeNull();
  });

  it('ListBox の起動ボタンは、選べない一覧を開かない', async () => {
    drawWithoutScript(
      <ListBox
        label="並び順"
        options={[
          { value: 'new', label: '新しい順' },
          { value: 'old', label: '古い順' },
        ]}
        value="new"
      />,
    );

    await userEvent.click(page.getByRole('combobox', { name: /並び順/u }));
    expect(document.querySelector(':popover-open')).toBeNull();
  });
});
