import { describe, expect, it } from 'vite-plus/test';
import { render } from 'vitest-browser-react';
import { page, userEvent } from 'vitest/browser';

import { DropdownMenu } from '.';

import '../../../styles/index.css';

const Menu = () => (
  <DropdownMenu.Root>
    <DropdownMenu.Trigger label="操作" />
    <DropdownMenu.Content>
      <DropdownMenu.Item label="編集" onAction={() => {}} />
      <DropdownMenu.Item label="複製" onAction={() => {}} />
      <DropdownMenu.SubMenu label="共有">
        <DropdownMenu.Item label="リンクをコピー" onAction={() => {}} />
        <DropdownMenu.Item label="メールで送る" onAction={() => {}} />
      </DropdownMenu.SubMenu>
      <DropdownMenu.Item label="削除" onAction={() => {}} />
    </DropdownMenu.Content>
  </DropdownMenu.Root>
);

const item = (name: string) => page.getByRole('menuitem', { name });

const openByKeyboard = async () => {
  page.getByRole('button', { name: '操作' }).element().focus();
  await userEvent.keyboard('{Enter}');
  await expect.element(item('編集')).toHaveFocus();
};

const highlight = () => {
  const probe = document.createElement('div');
  probe.style.backgroundColor = 'var(--color-bg-subtle)';
  document.body.append(probe);
  const { backgroundColor } = getComputedStyle(probe);
  probe.remove();
  return backgroundColor;
};

// 地の色の切り替えは transition で動くので、止まってから読む
const highlightedNames = async () => {
  const items = [
    ...document.querySelectorAll<HTMLElement>(
      '[role="menu"] > [role="menuitem"]',
    ),
  ].filter((element) => element.checkVisibility());
  await Promise.all(
    items.flatMap((element) =>
      element.getAnimations().map(async (animation) => animation.finished),
    ),
  );
  const color = highlight();
  return items
    .filter((element) => getComputedStyle(element).backgroundColor === color)
    .map((element) => element.textContent);
};

// ストーリーの play のポインタは合成のイベントで、:hover も付かず、ポインタの
// 移動の順も本物と違うので、本物のマウスで確かめる
describe('DropdownMenu のマウスとキーボード', () => {
  it('マウスを動かして指した項目がアクティブになり、矢印キーはそこから進む', async () => {
    await render(<Menu />);
    await openByKeyboard();

    await userEvent.hover(item('複製'));
    await expect.element(item('複製')).toHaveFocus();

    await userEvent.keyboard('{ArrowDown}');
    await expect.element(item('共有')).toHaveFocus();
  });

  it('止まったポインタの下から矢印キーで離れると、強調は移った先の 1 つだけになる', async () => {
    await render(<Menu />);
    await openByKeyboard();
    await userEvent.hover(item('複製'));
    await expect.element(item('複製')).toHaveFocus();

    await userEvent.keyboard('{ArrowUp}');

    await expect.element(item('編集')).toHaveFocus();
    await expect.poll(highlightedNames).toStrictEqual(['編集']);
  });

  it('マウスで開いて指した項目も、強調されるのはその 1 つだけ', async () => {
    await render(<Menu />);
    await userEvent.click(page.getByRole('button', { name: '操作' }));
    await expect.element(item('編集')).toHaveFocus();

    await userEvent.hover(item('削除'));

    await expect.element(item('削除')).toHaveFocus();
    await expect.poll(highlightedNames).toStrictEqual(['削除']);
  });

  it('サブメニューのトリガーを指すとアクティブになり、ArrowRight で中の先頭へ入る', async () => {
    await render(<Menu />);
    await openByKeyboard();

    await userEvent.hover(item('共有'));
    await expect.element(item('共有')).toHaveFocus();
    await expect.element(item('リンクをコピー')).toBeVisible();

    await userEvent.keyboard('{ArrowRight}');
    await expect.element(item('リンクをコピー')).toHaveFocus();
  });

  it('指して開いたサブメニューは、矢印キーで隣の項目へ移ると閉じる', async () => {
    await render(<Menu />);
    await openByKeyboard();
    await userEvent.hover(item('共有'));
    await expect.element(item('リンクをコピー')).toBeVisible();

    await userEvent.keyboard('{ArrowDown}');

    await expect.element(item('削除')).toHaveFocus();
    await expect.element(item('リンクをコピー')).not.toBeInTheDocument();
    await expect.poll(highlightedNames).toStrictEqual(['削除']);
  });
});
