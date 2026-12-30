import { useState } from 'react';
import type { ComponentProps } from 'react';
import { expect, fn, waitFor } from 'storybook/test';

import { Toolbar } from '.';
import preview from '../../../../.storybook/preview';
import { tokenColor } from '../../../../.storybook/tokens';
import { CopyIcon } from '../../icons/copy';
import { LinkIcon } from '../../icons/link';
import { ListIcon } from '../../icons/list';
import { TableIcon } from '../../icons/table';
import { Button } from '../button';
import { IconButton } from '../icon-button';

import styles from './toolbar.stories.module.css';

const EditorToolbar = ({
  orientation,
  onSave,
}: Pick<ComponentProps<typeof Toolbar.Root>, 'orientation'> & {
  onSave?: () => void;
}) => {
  const [isList, setIsList] = useState(false);
  return (
    <Toolbar.Root aria-label="書式" orientation={orientation}>
      <Toolbar.Item
        renderItem={(props) => (
          <IconButton {...props} label="コピー" tooltipDisabled>
            <CopyIcon size="sm" />
          </IconButton>
        )}
      />
      <Toolbar.Item
        renderItem={(props) => (
          <IconButton {...props} label="リンク" tooltipDisabled>
            <LinkIcon size="sm" />
          </IconButton>
        )}
      />
      <Toolbar.Item
        renderItem={(props) => (
          <IconButton
            {...props}
            aria-pressed={isList}
            label="箇条書き"
            onClick={() => {
              setIsList((current) => !current);
            }}
            tooltipDisabled
          >
            <ListIcon size="sm" />
          </IconButton>
        )}
      />
      <Toolbar.Item
        renderItem={(props) => (
          <IconButton {...props} disabled label="表" tooltipDisabled>
            <TableIcon size="sm" />
          </IconButton>
        )}
      />
      <Toolbar.Separator />
      <Toolbar.Item
        renderItem={(props) => (
          <Button {...props} onClick={onSave} size="sm">
            保存
          </Button>
        )}
      />
    </Toolbar.Root>
  );
};

const meta = preview.meta({
  title: 'components/buttons/toolbar',
  component: Toolbar.Root,
  decorators: [
    (Story) => (
      <div className={styles.frame}>
        <button type="button">前のボタン</button>
        <Story />
        <button type="button">次のボタン</button>
      </div>
    ),
  ],
});

export const Default = meta.story({
  render: () => <EditorToolbar />,
  play: async ({ canvas, userEvent }) => {
    const toolbar = canvas.getByRole('toolbar', { name: '書式' });
    await expect(toolbar).toHaveAttribute('aria-orientation', 'horizontal');

    // Tab で入れるのは 1 つだけ
    canvas.getByRole('button', { name: '前のボタン' }).focus();
    await userEvent.tab();
    await expect(canvas.getByRole('button', { name: 'コピー' })).toHaveFocus();
    await userEvent.tab();
    await expect(
      canvas.getByRole('button', { name: '次のボタン' }),
    ).toHaveFocus();

    // 中は矢印キーで移る。無効な項目は飛ばし、端では反対の端へ回る
    await userEvent.tab({ shift: true });
    await userEvent.keyboard('{ArrowRight}{ArrowRight}');
    await expect(
      canvas.getByRole('button', { name: '箇条書き' }),
    ).toHaveFocus();
    await userEvent.keyboard('{ArrowRight}');
    await expect(canvas.getByRole('button', { name: '保存' })).toHaveFocus();
    await userEvent.keyboard('{ArrowRight}');
    await expect(canvas.getByRole('button', { name: 'コピー' })).toHaveFocus();
    await userEvent.keyboard('{End}');
    await expect(canvas.getByRole('button', { name: '保存' })).toHaveFocus();
    await userEvent.keyboard('{Home}');
    await expect(canvas.getByRole('button', { name: 'コピー' })).toHaveFocus();

    // 出て戻ると、最後にいた項目へ戻る
    await userEvent.keyboard('{ArrowLeft}');
    await userEvent.tab();
    await userEvent.tab({ shift: true });
    await expect(canvas.getByRole('button', { name: '保存' })).toHaveFocus();
  },
});

export const ToggleButton = meta.story({
  render: () => <EditorToolbar />,
  play: async ({ canvas, userEvent }) => {
    const list = canvas.getByRole('button', { name: '箇条書き' });
    await expect(list).toHaveAttribute('aria-pressed', 'false');

    await userEvent.click(list);

    await expect(list).toHaveAttribute('aria-pressed', 'true');
  },
});

export const Vertical = meta.story({
  render: () => <EditorToolbar orientation="vertical" />,
  play: async ({ canvas, userEvent }) => {
    const toolbar = canvas.getByRole('toolbar', { name: '書式' });
    await expect(toolbar).toHaveAttribute('aria-orientation', 'vertical');
    await expect(canvas.getByRole('separator')).toHaveAttribute(
      'aria-orientation',
      'horizontal',
    );

    canvas.getByRole('button', { name: 'コピー' }).focus();
    await userEvent.keyboard('{ArrowDown}');
    await expect(canvas.getByRole('button', { name: 'リンク' })).toHaveFocus();
    // 縦に並ぶときは左右の矢印では動かない
    await userEvent.keyboard('{ArrowRight}');
    await expect(canvas.getByRole('button', { name: 'リンク' })).toHaveFocus();
  },
});

// 縦書きでも右から左へ書く中では、行が下から上へ進み、次の項目は上にある
export const VerticalWritingRightToLeft = meta.story({
  parameters: { vrt: { skip: true } },
  render: () => (
    <div dir="rtl" style={{ writingMode: 'vertical-rl' }}>
      <EditorToolbar />
    </div>
  ),
  play: async ({ canvas, userEvent }) => {
    const copy = canvas.getByRole('button', { name: 'コピー' });
    const link = canvas.getByRole('button', { name: 'リンク' });
    await expect(link.getBoundingClientRect().top).toBeLessThan(
      copy.getBoundingClientRect().top,
    );

    copy.focus();
    await userEvent.keyboard('{ArrowUp}');
    await expect(link).toHaveFocus();
    await userEvent.keyboard('{ArrowDown}');
    await expect(copy).toHaveFocus();
  },
});

// 縦書きの中で縦に積むと、項目は行の並びと同じく右から左へ並ぶ
export const VerticalInVerticalWriting = meta.story({
  parameters: { vrt: { skip: true } },
  render: () => (
    <div style={{ writingMode: 'vertical-rl' }}>
      <EditorToolbar orientation="vertical" />
    </div>
  ),
  play: async ({ canvas, userEvent }) => {
    const copy = canvas.getByRole('button', { name: 'コピー' });
    const link = canvas.getByRole('button', { name: 'リンク' });
    await expect(link.getBoundingClientRect().left).toBeLessThan(
      copy.getBoundingClientRect().left,
    );

    copy.focus();
    await userEvent.keyboard('{ArrowLeft}');
    await expect(link).toHaveFocus();
    await userEvent.keyboard('{ArrowRight}');
    await expect(copy).toHaveFocus();
  },
});

/**
 * ツールバーは押した項目を濃い地（`bg-emphasize`）で示し、文字をその地と対に
 * なる `fg-base` にする。スケルトンの `Button` がツールバーの外で使う info の
 * 文字色にはしない。無効な項目は無効の見た目のまま。
 */
export const PressedItems = meta.story({
  render: () => (
    <Toolbar.Root aria-label="書式">
      <Toolbar.Item
        renderItem={(props) => (
          <Button {...props} aria-pressed size="sm" variant="skeleton">
            太字
          </Button>
        )}
      />
      <Toolbar.Item
        renderItem={(props) => (
          <IconButton {...props} aria-pressed label="箇条書き" tooltipDisabled>
            <ListIcon size="sm" />
          </IconButton>
        )}
      />
      <Toolbar.Item
        renderItem={(props) => (
          <Button {...props} aria-pressed disabled size="sm" variant="skeleton">
            斜体
          </Button>
        )}
      />
    </Toolbar.Root>
  ),
  play: async ({ canvas }) => {
    const ground = tokenColor('--color-bg-emphasize');
    const text = tokenColor('--color-fg-base');
    const bold = getComputedStyle(canvas.getByRole('button', { name: '太字' }));
    const list = getComputedStyle(
      canvas.getByRole('button', { name: '箇条書き' }),
    );

    await expect(bold.backgroundColor).toBe(ground);
    await expect(bold.color).toBe(text);
    await expect(list.backgroundColor).toBe(ground);
    await expect(list.color).toBe(text);
    await expect(
      getComputedStyle(canvas.getByRole('button', { name: '斜体' })).color,
    ).toBe(tokenColor('--color-fg-mute'));
  },
});

const save = fn();

// 項目はそれぞれ普通のボタンなので、Enter でそのまま押せる
export const ActivatesItems = meta.story({
  render: () => <EditorToolbar onSave={save} />,
  play: async ({ canvas, userEvent }) => {
    canvas.getByRole('button', { name: 'コピー' }).focus();
    await userEvent.keyboard('{End}{Enter}');

    await expect(save).toHaveBeenCalledOnce();
  },
});

const UndoToolbar = () => {
  const [history, setHistory] = useState(1);
  return (
    <Toolbar.Root aria-label="編集">
      <Toolbar.Item
        renderItem={(props) => (
          <Button {...props} size="sm">
            切り取り
          </Button>
        )}
      />
      <Toolbar.Item
        renderItem={(props) => (
          <Button
            {...props}
            disabled={history === 0}
            onClick={() => {
              setHistory((current) => current - 1);
            }}
            size="sm"
          >
            元に戻す
          </Button>
        )}
      />
    </Toolbar.Root>
  );
};

// 最後にいた項目が無効になっても、ツールバーには Tab で入れる
export const ActiveItemDisabled = meta.story({
  render: () => <UndoToolbar />,
  play: async ({ canvas, userEvent }) => {
    const cut = canvas.getByRole('button', { name: '切り取り' });
    const undo = canvas.getByRole('button', { name: '元に戻す' });
    cut.focus();
    await userEvent.keyboard('{ArrowRight}{Enter}');
    await expect(undo).toBeDisabled();

    // 無効になったことは描画のあとで DOM から知るので、付け替えを待つ
    await waitFor(async () => {
      await expect(cut).toHaveAttribute('tabindex', '0');
    });
    canvas.getByRole('button', { name: '前のボタン' }).focus();
    await userEvent.tab();
    await expect(cut).toHaveFocus();
  },
});
