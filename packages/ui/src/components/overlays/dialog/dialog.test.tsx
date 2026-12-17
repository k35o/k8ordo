import { describe, expect, it, onTestFinished, vi } from 'vite-plus/test';
import { render } from 'vitest-browser-react';
import { page, userEvent } from 'vitest/browser';

import { Dialog } from '.';
import { Button } from '../../buttons/button';

import '../../../styles/index.css';

const backdropCorner = { coords: { x: 4, y: 4 } };

const LongPage = () => (
  <>
    <Dialog
      label="設定"
      renderTrigger={(trigger) => <Button {...trigger}>設定を開く</Button>}
    >
      <p>本文の段落</p>
    </Dialog>
    <div style={{ blockSize: '300vh' }}>長い本文</div>
  </>
);

const waitForScrolling = async () => {
  await new Promise((resolve) => {
    setTimeout(resolve, 300);
  });
};

describe('Dialog を開いたページ', () => {
  it('スクロールを止めたビューポートに、スクロールバーの溝を残す', async () => {
    // 試験のブラウザはビューポートのスクロールバーに幅を取らない（Chromium は隠し、
    // macOS の Firefox と WebKit は重ねて描く）ので、開く前後の幅は比べられない。
    // ビューポートに効くのはルート要素の overflow と scrollbar-gutter なので、そこを読む
    await render(<LongPage />);

    await userEvent.click(page.getByRole('button', { name: '設定を開く' }));
    await expect
      .element(page.getByRole('dialog', { name: '設定' }))
      .toBeVisible();

    const root = getComputedStyle(document.documentElement);
    expect({
      overflow: root.overflow,
      scrollbarGutter: root.scrollbarGutter,
    }).toStrictEqual({ overflow: 'hidden', scrollbarGutter: 'stable' });
  });

  it('開いている間はページがスクロールせず、閉じるとまたスクロールする', async () => {
    await render(<LongPage />);
    onTestFinished(() => {
      window.scrollTo(0, 0);
    });
    const dialog = page.getByRole('dialog', { name: '設定' });
    await userEvent.click(page.getByRole('button', { name: '設定を開く' }));
    await expect.element(dialog).toBeVisible();

    await userEvent.wheel(dialog, { delta: { y: 200 } });
    await waitForScrolling();
    expect(window.scrollY).toBe(0);

    await userEvent.keyboard('{Escape}');
    await expect.element(dialog).not.toBeInTheDocument();
    await userEvent.wheel(page.getByText('長い本文'), { delta: { y: 200 } });
    await expect.poll(() => window.scrollY).toBeGreaterThan(0);
  });
});

const inlineEdges = (element: Element) => {
  const { left, right } = element.getBoundingClientRect();
  return { left, right };
};

describe('下から出す Dialog', () => {
  // ページの幅はウィンドウからルートのスクロールバーの溝を引いた幅なので、
  // ウィンドウではなく body の端と比べる。溝が幅を持つのは CI の Linux の Chromium
  it.each(['ltr', 'rtl'] as const)(
    '%s の文書で、ページの幅に収まる',
    async (dir) => {
      document.documentElement.dir = dir;
      onTestFinished(() => {
        document.documentElement.removeAttribute('dir');
      });
      await render(
        <Dialog defaultOpen label="設定" side="bottom">
          <p>本文の段落</p>
        </Dialog>,
      );
      const dialog = page.getByRole('dialog', { name: '設定' });
      await expect.element(dialog).toBeVisible();

      expect(inlineEdges(dialog.element())).toStrictEqual(
        inlineEdges(document.body),
      );
    },
  );
});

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
