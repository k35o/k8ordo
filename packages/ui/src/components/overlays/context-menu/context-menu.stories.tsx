import { useState } from 'react';
import { expect, fireEvent, fn, waitFor } from 'storybook/test';

import { ContextMenu } from '.';
import preview from '../../../../.storybook/preview';

import styles from './context-menu.stories.module.css';

const copy = fn();
const remove = fn();
const sortByName = fn();
const changed = fn();

const FileArea = () => (
  <ContextMenu.Root onChange={changed}>
    <ContextMenu.Trigger
      renderItem={(props) => (
        // キーボードからも Shift+F10 で開けるよう、フォーカスを受けられる領域にする
        <div
          {...props}
          className={styles.area}
          // oxlint-disable-next-line eslint-plugin-jsx-a11y/no-noninteractive-tabindex
          tabIndex={0}
        >
          ここで右クリック
        </div>
      )}
    />
    <ContextMenu.Content>
      <ContextMenu.Item label="コピー" onAction={copy} />
      <ContextMenu.SubMenu label="並び替え">
        <ContextMenu.Item label="名前順" onAction={sortByName} />
        <ContextMenu.Item label="日付順" onAction={() => {}} />
      </ContextMenu.SubMenu>
      <ContextMenu.Item label="削除" onAction={remove} />
    </ContextMenu.Content>
  </ContextMenu.Root>
);

const meta = preview.meta({
  title: 'components/overlays/context-menu',
  component: ContextMenu.Root,
  render: () => <FileArea />,
  decorators: [
    (Story) => (
      <div className={styles.frame}>
        <Story />
      </div>
    ),
  ],
});

const areaOf = (canvas: { getByText: (text: string) => HTMLElement }) =>
  canvas.getByText('ここで右クリック');

// 開くときは少し拡大しながら出るので、位置は動きが止まってから測る
const settledRect = async (menu: HTMLElement) => {
  await Promise.all(
    menu.parentElement
      ?.getAnimations()
      .map((animation) => animation.finished) ?? [],
  );
  return menu.getBoundingClientRect();
};

// 右クリックした点にメニューを出し、先頭の項目へフォーカスを移す
export const OpensAtThePointer = meta.story({
  play: async ({ canvas }) => {
    const area = areaOf(canvas);
    const rect = area.getBoundingClientRect();
    fireEvent.contextMenu(area, {
      clientX: rect.left + 40,
      clientY: rect.top + 30,
    });

    const menu = await canvas.findByRole('menu');
    await waitFor(async () => {
      await expect(
        canvas.getByRole('menuitem', { name: 'コピー' }),
      ).toHaveFocus();
    });
    const menuRect = await settledRect(menu);
    await expect(Math.round(menuRect.left)).toBe(Math.round(rect.left + 40));
    await expect(menuRect.top).toBeGreaterThanOrEqual(rect.top + 30);
    await expect(menuRect.top).toBeLessThan(rect.top + 30 + 16);
  },
});

// 右から左の文書では、メニューは指した点から左へ広がる。Firefox は、左から右の
// 文書の一部だけを右から左にするとアンカーの位置をずらすので、文書ごと切り替える
export const OpensAtThePointerRightToLeft = meta.story({
  beforeEach: () => {
    const root = document.documentElement;
    const previous = root.dir;
    root.dir = 'rtl';
    return () => {
      root.dir = previous;
    };
  },
  play: async ({ canvas }) => {
    const area = areaOf(canvas);
    const rect = area.getBoundingClientRect();
    // 左右どちらにも開ける位置で指す。片側にしか入らないと、反転しただけで通る
    const pointerX = rect.left + 100;
    fireEvent.contextMenu(area, {
      clientX: pointerX,
      clientY: rect.top + 30,
    });

    const menu = await canvas.findByRole('menu');
    const menuRect = await settledRect(menu);
    await expect(Math.round(menuRect.right)).toBe(Math.round(pointerX));
  },
});

type Point = { x: number; y: number };

const touch = (point: Point, init: { isPrimary?: boolean } = {}) => ({
  pointerType: 'touch',
  pointerId: init.isPrimary === false ? 2 : 1,
  isPrimary: init.isPrimary ?? true,
  clientX: point.x,
  clientY: point.y,
});

export const OpensOnALongPress = meta.story({
  play: async ({ canvas }) => {
    const area = areaOf(canvas);
    const rect = area.getBoundingClientRect();
    const point = { x: rect.left + 40, y: rect.top + 30 };

    fireEvent.pointerDown(area, touch(point));
    await expect(canvas.queryByRole('menu')).not.toBeInTheDocument();
    await expect(area.style.userSelect).toBe('none');
    fireEvent.pointerMove(area, touch({ x: point.x + 6, y: point.y + 6 }));

    const menu = await canvas.findByRole('menu');
    await waitFor(async () => {
      await expect(
        canvas.getByRole('menuitem', { name: 'コピー' }),
      ).toHaveFocus();
    });
    const menuRect = await settledRect(menu);
    await expect(Math.round(menuRect.left)).toBe(Math.round(point.x));
    await expect(area.style.userSelect).toBe('none');

    fireEvent.pointerUp(area, touch(point));
    await expect(area.style.userSelect).toBe('');
    await expect(canvas.getByRole('menu')).toBeVisible();
    await expect(changed.mock.calls).toStrictEqual([[true]]);
  },
});

// 取り消した長押しが残っていれば、最後の長押しより先にその点で開くので、
// 開いた位置で取り消せたかを確かめる
export const CancelsALongPress = meta.story({
  play: async ({ canvas }) => {
    const area = areaOf(canvas);
    const rect = area.getBoundingClientRect();
    const at = (x: number, y: number) => ({
      x: rect.left + x,
      y: rect.top + y,
    });

    fireEvent.pointerDown(area, touch(at(20, 20)));
    fireEvent.pointerMove(area, touch(at(28, 27)));
    await expect(area.style.userSelect).toBe('');
    fireEvent.pointerUp(area, touch(at(28, 27)));

    fireEvent.pointerDown(area, touch(at(40, 20)));
    fireEvent.pointerUp(area, touch(at(40, 20)));

    fireEvent.pointerDown(area, touch(at(60, 20)));
    fireEvent.pointerCancel(area, touch(at(60, 20)));
    await expect(area.style.userSelect).toBe('');

    fireEvent.pointerDown(area, touch(at(80, 20)));
    fireEvent.pointerDown(area, touch(at(90, 60), { isPrimary: false }));
    fireEvent.pointerUp(area, touch(at(90, 60), { isPrimary: false }));
    fireEvent.pointerUp(area, touch(at(80, 20)));

    fireEvent.pointerDown(area, {
      ...touch(at(100, 20)),
      pointerType: 'mouse',
    });
    await expect(area.style.userSelect).toBe('');

    const point = at(140, 30);
    fireEvent.pointerDown(area, touch(point));
    const menu = await canvas.findByRole('menu');
    const menuRect = await settledRect(menu);
    await expect(Math.round(menuRect.left)).toBe(Math.round(point.x));
    await expect(changed.mock.calls).toStrictEqual([[true]]);
  },
});

export const OpensOnceWithTheBrowsersContextMenu = meta.story({
  play: async ({ canvas, userEvent }) => {
    const area = areaOf(canvas);
    area.focus();
    const rect = area.getBoundingClientRect();

    // 止め損ねた長押しは、閉じたあとにこの点で開き直す
    const first = { x: rect.left + 40, y: rect.top + 30 };
    fireEvent.pointerDown(area, touch(first));
    fireEvent.contextMenu(area, { clientX: first.x, clientY: first.y });
    await canvas.findByRole('menu');
    fireEvent.pointerUp(area, touch(first));
    await userEvent.keyboard('{Escape}');
    await waitFor(async () => {
      await expect(canvas.queryByRole('menu')).not.toBeInTheDocument();
    });

    const second = { x: rect.left + 120, y: rect.top + 30 };
    fireEvent.pointerDown(area, touch(second));
    const menu = await canvas.findByRole('menu');
    fireEvent.contextMenu(area, { clientX: second.x + 40, clientY: second.y });
    fireEvent.pointerUp(area, touch(second));
    const menuRect = await settledRect(menu);
    await expect(Math.round(menuRect.left)).toBe(Math.round(second.x));
    await expect(changed.mock.calls).toStrictEqual([[true], [false], [true]]);

    await userEvent.keyboard('{Escape}');
    await waitFor(async () => {
      await expect(canvas.queryByRole('menu')).not.toBeInTheDocument();
    });
    await expect(area).toHaveFocus();
  },
});

export const RunsAnItemAndReturnsFocus = meta.story({
  play: async ({ canvas, userEvent }) => {
    const area = areaOf(canvas);
    area.focus();
    fireEvent.contextMenu(area, { clientX: 100, clientY: 100 });
    await canvas.findByRole('menu');

    await userEvent.keyboard('{ArrowDown}{ArrowDown}');
    await expect(canvas.getByRole('menuitem', { name: '削除' })).toHaveFocus();
    await userEvent.keyboard('{Enter}');

    await expect(remove).toHaveBeenCalledOnce();
    await waitFor(async () => {
      await expect(canvas.queryByRole('menu')).not.toBeInTheDocument();
    });
    // 見えない点に出したメニューなので、開く前にいた要素へ戻す
    await expect(area).toHaveFocus();
  },
});

export const EscapeCloses = meta.story({
  play: async ({ canvas, userEvent }) => {
    const area = areaOf(canvas);
    area.focus();
    fireEvent.contextMenu(area, { clientX: 100, clientY: 100 });
    await canvas.findByRole('menu');

    await userEvent.keyboard('{Escape}');

    await waitFor(async () => {
      await expect(canvas.queryByRole('menu')).not.toBeInTheDocument();
    });
    await expect(area).toHaveFocus();
  },
});

const ControlledFileArea = () => {
  const [isOpen, setIsOpen] = useState(false);
  return (
    <>
      <ContextMenu.Root isOpen={isOpen} onChange={setIsOpen}>
        <ContextMenu.Trigger
          renderItem={(props) => (
            <div
              {...props}
              className={styles.area}
              // oxlint-disable-next-line eslint-plugin-jsx-a11y/no-noninteractive-tabindex
              tabIndex={0}
            >
              ここで右クリック
            </div>
          )}
        />
        <ContextMenu.Content>
          <ContextMenu.Item label="コピー" onAction={copy} />
        </ContextMenu.Content>
      </ContextMenu.Root>
      <p data-testid="state">{isOpen ? '開' : '閉'}</p>
    </>
  );
};

export const Controlled = meta.story({
  render: () => <ControlledFileArea />,
  play: async ({ canvas, userEvent }) => {
    const area = areaOf(canvas);
    area.focus();
    fireEvent.contextMenu(area, { clientX: 100, clientY: 100 });
    await canvas.findByRole('menu');
    await waitFor(async () => {
      await expect(canvas.getByTestId('state')).toHaveTextContent('開');
    });

    await userEvent.keyboard('{Escape}');
    await waitFor(async () => {
      await expect(canvas.getByTestId('state')).toHaveTextContent('閉');
    });
    await expect(canvas.queryByRole('menu')).not.toBeInTheDocument();
  },
});

export const OpensASubMenu = meta.story({
  play: async ({ canvas, userEvent }) => {
    const area = areaOf(canvas);
    fireEvent.contextMenu(area, { clientX: 100, clientY: 100 });
    await canvas.findByRole('menu');

    await userEvent.keyboard('{ArrowDown}{ArrowRight}');
    await waitFor(async () => {
      await expect(
        canvas.getByRole('menuitem', { name: '名前順' }),
      ).toHaveFocus();
    });
    await userEvent.keyboard('{Enter}');

    await expect(sortByName).toHaveBeenCalledOnce();
  },
});
