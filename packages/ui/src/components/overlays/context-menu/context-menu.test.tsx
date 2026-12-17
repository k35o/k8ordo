import { describe, expect, it, vi } from 'vite-plus/test';
import { render } from 'vitest-browser-react';
import { page, userEvent } from 'vitest/browser';

import { ContextMenu } from '.';
import { Button } from '../../buttons/button';
import { Dialog } from '../dialog';
import { Popover } from '../popover';

import '../../../styles/index.css';

const FileArea = ({ onChange }: { onChange?: (isOpen: boolean) => void }) => (
  <>
    <p>外側</p>
    <ContextMenu.Root onChange={onChange}>
      <ContextMenu.Trigger
        renderItem={(props) => (
          <div
            {...props}
            style={{ width: '20rem', height: '10rem' }}
            // oxlint-disable-next-line eslint-plugin-jsx-a11y/no-noninteractive-tabindex
            tabIndex={0}
          >
            ここで右クリック
          </div>
        )}
      />
      <ContextMenu.Content>
        <ContextMenu.Item label="コピー" onAction={() => {}} />
        <ContextMenu.SubMenu label="並び替え">
          <ContextMenu.Item label="名前順" onAction={() => {}} />
        </ContextMenu.SubMenu>
      </ContextMenu.Content>
    </ContextMenu.Root>
  </>
);

const item = (name: string) => page.getByRole('menuitem', { name });
const area = () => page.getByText('ここで右クリック');

const openMenu = async () => {
  await userEvent.click(area(), { button: 'right' });
  await expect.element(item('コピー')).toHaveFocus();
};

// macOS と Linux では contextmenu が右ボタンを押したときに届き、離したときの
// pointerup は popover の light dismiss に掛かる。Escape はブラウザの close
// watcher が受ける。どれも合成のイベントでは起きないので、本物の入力で確かめる
describe('ContextMenu', () => {
  it('右ボタンを離しても開いたままで、外側を押すと閉じる', async () => {
    const onChange = vi.fn();
    await render(<FileArea onChange={onChange} />);

    await openMenu();
    await userEvent.click(page.getByText('外側'));

    await expect.element(item('コピー')).not.toBeInTheDocument();
    expect(onChange.mock.calls).toStrictEqual([[true], [false]]);
  });

  it('Escape で閉じ、開く前にいた要素へフォーカスを戻す', async () => {
    const onChange = vi.fn();
    await render(<FileArea onChange={onChange} />);
    await openMenu();

    await userEvent.keyboard('{Escape}');

    await expect.element(item('コピー')).not.toBeInTheDocument();
    await expect.element(area()).toHaveFocus();
    expect(onChange.mock.calls).toStrictEqual([[true], [false]]);
  });

  it('サブメニューを開いているときの Escape は、サブメニューだけを閉じる', async () => {
    await render(<FileArea />);
    await openMenu();
    await userEvent.keyboard('{ArrowDown}{ArrowRight}');
    await expect.element(item('名前順')).toHaveFocus();

    await userEvent.keyboard('{Escape}');
    await expect.element(item('名前順')).not.toBeInTheDocument();
    await expect.element(item('並び替え')).toHaveFocus();

    await userEvent.keyboard('{Escape}');
    await expect.element(item('並び替え')).not.toBeInTheDocument();
  });

  it('指して開いたサブメニューの Escape も、サブメニューだけを閉じる', async () => {
    await render(<FileArea />);
    await openMenu();
    await userEvent.hover(item('並び替え'));
    await expect.element(item('名前順')).toBeVisible();

    await userEvent.keyboard('{Escape}');
    await expect.element(item('名前順')).not.toBeInTheDocument();
    await expect.element(item('並び替え')).toBeVisible();

    await userEvent.keyboard('{Escape}');
    await expect.element(item('並び替え')).not.toBeInTheDocument();
  });

  it('Dialog の中で開いたときの Escape は、メニューだけを閉じる', async () => {
    const onDialogChange = vi.fn();
    await render(
      <Dialog defaultOpen label="設定" onChange={onDialogChange}>
        <FileArea />
      </Dialog>,
    );
    const dialog = page
      .getByRole('dialog', { name: '設定' })
      .element() as HTMLDialogElement;
    await openMenu();

    await userEvent.keyboard('{Escape}');
    await expect.element(item('コピー')).not.toBeInTheDocument();
    await expect.element(area()).toHaveFocus();
    expect(dialog.matches(':modal')).toBe(true);
    expect(onDialogChange).not.toHaveBeenCalled();

    await userEvent.keyboard('{Escape}');
    await expect.poll(() => dialog.open).toBe(false);
    expect(onDialogChange).toHaveBeenCalledExactlyOnceWith(false);
  });

  it('Popover の中で開いたときの Escape は、メニューだけを閉じる', async () => {
    await render(
      <Popover.Root>
        <Popover.Trigger
          renderItem={(props) => <Button {...props}>共有</Button>}
        />
        <Popover.Content label="共有の設定">
          <FileArea />
        </Popover.Content>
      </Popover.Root>,
    );
    const panel = page.getByRole('dialog', { name: '共有の設定' });
    await userEvent.click(page.getByRole('button', { name: '共有' }));
    await expect.element(panel).toBeVisible();
    await openMenu();

    await userEvent.keyboard('{Escape}');
    await expect.element(item('コピー')).not.toBeInTheDocument();
    await expect.element(area()).toHaveFocus();
    await expect.element(panel).toBeVisible();

    await userEvent.keyboard('{Escape}');
    await expect.element(panel).not.toBeInTheDocument();
  });
});
