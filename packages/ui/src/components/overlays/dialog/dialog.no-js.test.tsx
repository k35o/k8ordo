import type { ReactNode } from 'react';
import { renderToString } from 'react-dom/server';
import { describe, expect, it, onTestFinished } from 'vite-plus/test';
import { page, userEvent } from 'vitest/browser';

import { Dialog } from '.';
import { Button } from '../../buttons/button';
import { Drawer } from '../drawer';

import '../../../styles/index.css';

const drawWithoutScript = (node: ReactNode) => {
  const container = document.createElement('div');
  container.innerHTML = renderToString(node);
  document.body.append(container);
  onTestFinished(() => {
    container.remove();
  });
};

describe('JavaScript が動く前の Dialog', () => {
  it('起動ボタンでモーダルとして開き、閉じるボタンで閉じる', async () => {
    drawWithoutScript(
      <Dialog
        renderTrigger={(trigger) => <Button {...trigger}>削除する</Button>}
        title="削除の確認"
      >
        <p>元に戻せません。</p>
      </Dialog>,
    );
    const trigger = page.getByRole('button', { name: '削除する' });
    const dialog = page.getByRole('dialog', { name: '削除の確認' });

    await userEvent.click(trigger);
    await expect.element(dialog).toBeVisible();
    expect(dialog.element().matches(':modal')).toBe(true);

    await userEvent.click(page.getByRole('button', { name: '閉じる' }));
    await expect.element(dialog).not.toBeInTheDocument();
  });

  it('起動ボタンから Enter で開き、Escape で閉じると起動ボタンにフォーカスが戻る', async () => {
    drawWithoutScript(
      <Dialog
        label="お知らせ"
        renderTrigger={(trigger) => <Button {...trigger}>お知らせ</Button>}
      >
        <p>メンテナンスの予定です。</p>
      </Dialog>,
    );

    const trigger = page.getByRole('button', { name: 'お知らせ' });

    trigger.element().focus();
    await userEvent.keyboard('{Enter}');
    await expect.element(page.getByRole('dialog')).toBeVisible();
    await userEvent.keyboard('{Escape}');
    await expect.element(page.getByRole('dialog')).not.toBeInTheDocument();
    await expect.element(trigger).toHaveFocus();
  });
});

describe('JavaScript が動く前の Drawer', () => {
  it('起動ボタンでモーダルとして開き、閉じるボタンで閉じる', async () => {
    drawWithoutScript(
      <Drawer
        renderTrigger={(trigger) => <Button {...trigger}>メニュー</Button>}
        side="left"
        title="サイトのメニュー"
      >
        <a href="/">ホーム</a>
      </Drawer>,
    );
    const drawer = page.getByRole('dialog', { name: 'サイトのメニュー' });

    await userEvent.click(page.getByRole('button', { name: 'メニュー' }));
    await expect.element(drawer).toBeVisible();
    expect(drawer.element().matches(':modal')).toBe(true);

    await userEvent.click(page.getByRole('button', { name: '閉じる' }));
    await expect.element(drawer).not.toBeInTheDocument();
  });
});
