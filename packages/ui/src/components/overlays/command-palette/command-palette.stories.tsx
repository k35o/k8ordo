import { Activity, useEffect, useState } from 'react';
import { expect, fireEvent, fn, waitFor } from 'storybook/test';

import preview from '../../../../.storybook/preview';
import { Button } from '../../buttons/button';
import { CommandPalette } from './command-palette';
import type { CommandPaletteItem } from './command-palette';

const openFile = fn();
const newFile = fn();
const toggleTheme = fn();

const ITEMS: readonly CommandPaletteItem[] = [
  {
    id: 'new-file',
    label: '新しいファイル',
    group: 'ファイル',
    keywords: ['create'],
    shortcut: ['⌘', 'N'],
    onAction: newFile,
  },
  {
    id: 'open-file',
    label: 'ファイルを開く',
    group: 'ファイル',
    shortcut: ['⌘', 'O'],
    onAction: openFile,
  },
  {
    id: 'toggle-theme',
    label: 'テーマを切り替える',
    group: '表示',
    keywords: ['dark', 'light'],
    onAction: toggleTheme,
  },
  {
    id: 'zoom-in',
    label: '拡大する',
    group: '表示',
    shortcut: ['⌘', '+'],
    onAction: fn(),
  },
];

const meta = preview.meta({
  title: 'components/overlays/command-palette',
  component: CommandPalette,
  parameters: {
    // Dialog と同じく、開くときの透明度の変化を axe がコントラスト不足と読み違える
    a11y: {
      options: {
        rules: {
          'color-contrast': { enabled: false },
        },
      },
    },
  },
  args: { defaultOpen: true, items: ITEMS },
  beforeEach: () => {
    openFile.mockClear();
    newFile.mockClear();
    toggleTheme.mockClear();
  },
});

export const Default = meta.story({
  play: async ({ canvas, userEvent }) => {
    const dialog = await waitFor(() =>
      canvas.getByRole('dialog', { name: 'コマンド' }),
    );
    const input = canvas.getByRole('combobox', { name: 'コマンドを検索' });
    await waitFor(async () => {
      await expect(input).toHaveFocus();
    });
    // まとまりは見出しの名前を持つ group になる
    await expect(
      canvas.getByRole('group', { name: 'ファイル' }),
    ).toBeInTheDocument();
    await expect(canvas.getAllByRole('option')[0]).toHaveAttribute(
      'aria-selected',
      'true',
    );

    // ↑ は先頭から末尾へ回り、↓ で先頭へ戻る
    await userEvent.keyboard('{ArrowUp}');
    await expect(
      canvas.getByRole('option', { name: /拡大する/u }),
    ).toHaveAttribute('aria-selected', 'true');
    await userEvent.keyboard('{ArrowDown}{ArrowDown}');
    const open = canvas.getByRole('option', { name: /ファイルを開く/u });
    await expect(input).toHaveAttribute('aria-activedescendant', open.id);

    await userEvent.keyboard('{Enter}');

    await expect(openFile).toHaveBeenCalledOnce();
    await waitFor(async () => {
      await expect(dialog).not.toHaveAttribute('open');
    });
  },
});

export const Filter = meta.story({
  play: async ({ canvas, userEvent }) => {
    const input = await waitFor(() =>
      canvas.getByRole('combobox', { name: 'コマンドを検索' }),
    );

    // 表示名のほか、keywords でも当てる
    await userEvent.type(input, 'dark');
    await expect(
      canvas.getAllByRole('option').map((option) => option.textContent),
    ).toStrictEqual(['テーマを切り替える']);
    await expect(canvas.queryByRole('group', { name: 'ファイル' })).toBeNull();

    await userEvent.clear(input);
    await userEvent.type(input, 'xyz');
    await expect(canvas.getByRole('status')).toHaveTextContent(
      '一致するコマンドはありません',
    );
    await expect(canvas.queryAllByRole('option')).toHaveLength(0);
    await expect(input).not.toHaveAttribute('aria-activedescendant');

    await userEvent.keyboard('{Enter}');
    await expect(newFile).not.toHaveBeenCalled();
  },
});

export const Mouse = meta.story({
  play: async ({ canvas, userEvent }) => {
    const option = await waitFor(() =>
      canvas.getByRole('option', { name: /テーマを切り替える/u }),
    );
    await userEvent.hover(option);
    await expect(option).toHaveAttribute('aria-selected', 'true');

    await userEvent.click(option);

    await expect(toggleTheme).toHaveBeenCalledOnce();
  },
});

export const Composition = meta.story({
  play: async ({ canvas, userEvent }) => {
    const dialog = await waitFor(() =>
      canvas.getByRole('dialog', { name: 'コマンド' }),
    );
    const input = canvas.getByRole('combobox', { name: 'コマンドを検索' });
    await userEvent.type(input, 'テーマ');

    await fireEvent.keyDown(input, { key: 'Enter', isComposing: true });
    await fireEvent.keyDown(input, { key: 'Enter', keyCode: 229 });

    await expect(toggleTheme).not.toHaveBeenCalled();
    await expect(dialog).toHaveAttribute('open');
  },
});

// 同じまとまりが離れて並んでいても、矢印キーは画面に並ぶ順で移る
export const SplitGroups = meta.story({
  args: {
    items: [
      { id: 'a', label: '保存する', onAction: fn() },
      { id: 'b', label: '拡大する', group: '表示', onAction: fn() },
      { id: 'c', label: '閉じる', onAction: fn() },
      { id: 'd', label: '縮小する', group: '表示', onAction: fn() },
    ],
  },
  play: async ({ canvas, userEvent }) => {
    const input = await waitFor(() =>
      canvas.getByRole('combobox', { name: 'コマンドを検索' }),
    );
    await waitFor(async () => {
      await expect(input).toHaveFocus();
    });
    const options = canvas.getAllByRole('option');
    await expect(options.map((option) => option.textContent)).toStrictEqual([
      '保存する',
      '閉じる',
      '拡大する',
      '縮小する',
    ]);

    for (const option of [...options.slice(1), options[0]]) {
      await userEvent.keyboard('{ArrowDown}');
      await expect(option).toHaveAttribute('aria-selected', 'true');
    }
  },
});

const changed = fn();

// ⌘K / Ctrl+K で開く配線はアプリが持つ。閉じるとフォーカスは開く前の場所へ戻る
const WithShortcut = () => {
  const [isOpen, setIsOpen] = useState(false);
  useEffect(() => {
    const listener = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key === 'k') {
        event.preventDefault();
        setIsOpen(true);
      }
    };
    document.addEventListener('keydown', listener);
    return () => {
      document.removeEventListener('keydown', listener);
    };
  }, []);
  return (
    <>
      <Button
        onClick={() => {
          setIsOpen(true);
        }}
      >
        コマンドを開く
      </Button>
      <CommandPalette
        isOpen={isOpen}
        items={ITEMS}
        onChange={(next) => {
          changed(next);
          setIsOpen(next);
        }}
      />
    </>
  );
};

export const Shortcut = meta.story({
  render: () => <WithShortcut />,
  play: async ({ canvas, userEvent }) => {
    const trigger = canvas.getByRole('button', { name: 'コマンドを開く' });
    trigger.focus();
    await userEvent.keyboard('{Control>}k{/Control}');

    const input = await waitFor(() =>
      canvas.getByRole('combobox', { name: 'コマンドを検索' }),
    );
    await waitFor(async () => {
      await expect(input).toHaveFocus();
    });
    await userEvent.type(input, 'テーマ');
    await userEvent.keyboard('{Enter}');

    await expect(toggleTheme).toHaveBeenCalledOnce();
    await waitFor(async () => {
      await expect(changed).toHaveBeenCalledWith(false);
    });
    await waitFor(async () => {
      await expect(trigger).toHaveFocus();
    });

    // 開き直すと、空の検索から始まる
    await userEvent.keyboard('{Control>}k{/Control}');
    await waitFor(async () => {
      await expect(
        canvas.getByRole('combobox', { name: 'コマンドを検索' }),
      ).toHaveValue('');
    });
  },
});

const ToggledByParent = () => {
  const [isOpen, setIsOpen] = useState(true);
  useEffect(() => {
    const toggle = (event: KeyboardEvent) => {
      if (event.key === 'k' && event.ctrlKey) {
        event.preventDefault();
        setIsOpen((current) => !current);
      }
    };
    document.addEventListener('keydown', toggle);
    return () => {
      document.removeEventListener('keydown', toggle);
    };
  }, []);
  return <CommandPalette isOpen={isOpen} items={ITEMS} onChange={setIsOpen} />;
};

// 開いたキーで閉じるときのように、アプリが isOpen を変えて閉じても検索は残さない
export const ClosedByParent = meta.story({
  parameters: { vrt: { skip: true } },
  render: () => <ToggledByParent />,
  play: async ({ canvas, userEvent }) => {
    const input = await waitFor(() =>
      canvas.getByRole('combobox', { name: 'コマンドを検索' }),
    );
    const dialog = canvas.getByRole('dialog', { name: 'コマンド' });
    await userEvent.type(input, 'テーマ');
    await expect(canvas.getAllByRole('option')).toHaveLength(1);

    await userEvent.keyboard('{Control>}k{/Control}');
    await waitFor(() => {
      expect(dialog).not.toHaveAttribute('open');
    });
    await userEvent.keyboard('{Control>}k{/Control}');
    await waitFor(() => {
      expect(dialog).toHaveAttribute('open');
    });

    await expect(input).toHaveValue('');
    await expect(canvas.getAllByRole('option')).toHaveLength(ITEMS.length);
  },
});

export const Labelled = meta.story({
  args: { label: 'ページへ移動' },
  play: async ({ canvas }) => {
    await expect(
      await waitFor(() => canvas.getByRole('dialog', { name: 'ページへ移動' })),
    ).toBeInTheDocument();
    await expect(
      canvas.getByRole('listbox', { name: 'ページへ移動' }),
    ).toBeInTheDocument();
  },
});

const HidingCommandRender = ({
  onChange,
}: {
  onChange: (isOpen: boolean) => void;
}) => {
  const [hidden, setHidden] = useState(false);
  const [isOpen, setIsOpen] = useState(true);
  return (
    <>
      <Button
        onClick={() => {
          setHidden(false);
        }}
      >
        表示する
      </Button>
      <Activity mode={hidden ? 'hidden' : 'visible'}>
        <CommandPalette
          isOpen={isOpen}
          items={[
            {
              id: 'away',
              label: '別の画面へ移る',
              onAction: () => {
                setHidden(true);
              },
            },
          ]}
          onChange={(next) => {
            onChange(next);
            setIsOpen(next);
          }}
        />
      </Activity>
    </>
  );
};

// 項目を選ぶとパレットを閉じてから onAction を呼ぶ。onAction がパレットのいる
// 画面を <Activity> で隠しても、閉じたことは onChange に届き、戻っても開かず、
// 検索も残らない
export const ActionHidesItsView = meta.story({
  args: { onChange: fn() },
  render: ({ onChange }) => (
    <HidingCommandRender onChange={onChange ?? (() => undefined)} />
  ),
  play: async ({ args, canvas, userEvent }) => {
    const dialog = await waitFor(() =>
      canvas.getByRole('dialog', { name: 'コマンド' }),
    );

    const input = canvas.getByRole('combobox', { name: 'コマンドを検索' });
    await userEvent.type(input, '別');
    await userEvent.click(
      canvas.getByRole('option', { name: '別の画面へ移る' }),
    );

    await expect(args.onChange).toHaveBeenCalledOnce();
    await expect(args.onChange).toHaveBeenCalledWith(false);

    await userEvent.click(canvas.getByRole('button', { name: '表示する' }));

    await expect(dialog).not.toHaveAttribute('open');
    await expect(args.onChange).toHaveBeenCalledOnce();
    await expect(input).toHaveValue('');
  },
});
