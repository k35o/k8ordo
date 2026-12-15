import { describe, expect, it, vi } from 'vite-plus/test';
import { render } from 'vitest-browser-react';
import { page, userEvent } from 'vitest/browser';

import { Dialog } from '.';

import '../../../styles/index.css';

const backdropCorner = { coords: { x: 4, y: 4 } };

// 押してから離すまでの間に要素をまたぐ操作は、ストーリーの合成のポインタでは
// 起きない（click の届き先をブラウザが決めない）ので、本物の入力で確かめる。
describe('Dialog の背景を押して閉じる', () => {
  it('背景で押して背景で離すと閉じ、onChange で知らせる', async () => {
    const onChange = vi.fn();
    await render(
      <Dialog defaultOpen onChange={onChange} title="設定">
        <p>本文の段落</p>
      </Dialog>,
    );
    const dialog = page.getByRole('dialog', { name: '設定' });
    await expect.element(dialog).toBeVisible();

    await userEvent.pointer([
      { ...backdropCorner, keys: '[MouseLeft>]' },
      { ...backdropCorner, keys: '[/MouseLeft]' },
    ]);

    await expect.element(dialog).not.toBeInTheDocument();
    expect(onChange).toHaveBeenCalledExactlyOnceWith(false);
  });

  it('中の文字で押して背景で離しても閉じない', async () => {
    await render(
      <Dialog defaultOpen title="設定">
        <p>本文の段落</p>
      </Dialog>,
    );
    const dialog = page.getByRole('dialog', { name: '設定' });
    await expect.element(dialog).toBeVisible();

    await userEvent.pointer([
      { target: page.getByText('本文の段落'), keys: '[MouseLeft>]' },
      { ...backdropCorner, keys: '[/MouseLeft]' },
    ]);

    expect((dialog.element() as HTMLDialogElement).open).toBe(true);
  });

  it('背景で押して中で離しても閉じない', async () => {
    await render(
      <Dialog defaultOpen title="設定">
        <p>本文の段落</p>
      </Dialog>,
    );
    const dialog = page.getByRole('dialog', { name: '設定' });
    await expect.element(dialog).toBeVisible();

    await userEvent.pointer([
      { ...backdropCorner, keys: '[MouseLeft>]' },
      { target: page.getByText('本文の段落'), keys: '[/MouseLeft]' },
    ]);

    expect((dialog.element() as HTMLDialogElement).open).toBe(true);
  });

  it('alertdialog は背景で押して離しても閉じない', async () => {
    const onChange = vi.fn();
    await render(
      <Dialog
        defaultOpen
        onChange={onChange}
        role="alertdialog"
        title="ファイルを削除しますか"
      >
        <p>削除したファイルは戻せません。</p>
      </Dialog>,
    );
    const dialog = page.getByRole('alertdialog', {
      name: 'ファイルを削除しますか',
    });
    await expect.element(dialog).toBeVisible();

    await userEvent.pointer([
      { ...backdropCorner, keys: '[MouseLeft>]' },
      { ...backdropCorner, keys: '[/MouseLeft]' },
    ]);

    expect((dialog.element() as HTMLDialogElement).open).toBe(true);
    expect(onChange).not.toHaveBeenCalled();
  });
});
