import { useState } from 'react';
import { expect, fireEvent, fn, screen, waitFor } from 'storybook/test';

import { DropdownMenu } from '.';
import {
  changeUntilFinished,
  finishChange,
} from '../../../../.storybook/pending-change';
import preview from '../../../../.storybook/preview';
import { tokenColor } from '../../../../.storybook/tokens';
import { Button } from '../../buttons/button';
import { MoonIcon } from '../../icons/moon';

const meta = preview.meta({
  title: 'components/overlays/dropdown-menu',
  component: DropdownMenu.Root,
});

// 起動ボタンの popovertarget が指す popover。開いているかはブラウザが持つ
const isOpen = (trigger: HTMLElement): boolean =>
  document
    .querySelector(
      `#${CSS.escape(trigger.getAttribute('popovertarget') ?? '')}`,
    )
    ?.matches(':popover-open') ?? false;

export const Default = meta.story({
  render: () => (
    <DropdownMenu.Root>
      <DropdownMenu.Trigger label="操作" />
      <DropdownMenu.Content>
        <DropdownMenu.Item
          label="編集"
          onAction={() => {
            console.warn('編集');
          }}
        />
        <DropdownMenu.Item
          label="複製"
          onAction={() => {
            console.warn('複製');
          }}
        />
        <DropdownMenu.Item
          label="削除"
          onAction={() => {
            console.warn('削除');
          }}
        />
      </DropdownMenu.Content>
    </DropdownMenu.Root>
  ),
  play: async ({ canvas, userEvent }) => {
    const trigger = canvas.getByRole('button', {
      name: '操作',
    });
    await expect(trigger).toHaveAttribute('aria-haspopup', 'menu');
    // 開いているかは popovertarget を見てブラウザが支援技術へ伝える
    await expect(trigger).not.toHaveAttribute('aria-expanded');
    trigger.focus();
    await userEvent.keyboard('{Enter}');
    await waitFor(() => {
      expect(screen.getByRole('menuitem', { name: '編集' })).toHaveFocus();
    });
    await expect(isOpen(trigger)).toBe(true);
  },
});

export const TriggerWithIcon = meta.story({
  render: () => (
    <DropdownMenu.Root>
      <DropdownMenu.Trigger icon={<MoonIcon size="sm" />} label="テーマ" />
      <DropdownMenu.Content>
        <DropdownMenu.Item label="ライト" onAction={() => undefined} />
      </DropdownMenu.Content>
    </DropdownMenu.Root>
  ),
  play: async ({ canvas }) => {
    const trigger = canvas.getByRole('button', { name: 'テーマ' });
    await expect(trigger).toHaveTextContent('テーマ');
    await expect(trigger).not.toHaveAttribute('aria-label');
    await expect(trigger.querySelectorAll('svg')).toHaveLength(2);
  },
});

export const TriggerIconOnly = meta.story({
  render: () => (
    <DropdownMenu.Root>
      <DropdownMenu.Trigger
        icon={<MoonIcon size="lg" />}
        iconOnly
        label="テーマ切替"
      />
      <DropdownMenu.Content>
        <DropdownMenu.Item
          label="ライト"
          onAction={() => {
            console.warn('ライト');
          }}
        />
        <DropdownMenu.Item
          label="ダーク"
          onAction={() => {
            console.warn('ダーク');
          }}
        />
        <DropdownMenu.Item
          label="システム"
          onAction={() => {
            console.warn('システム');
          }}
        />
      </DropdownMenu.Content>
    </DropdownMenu.Root>
  ),
  play: async ({ canvas, canvasElement, userEvent }) => {
    const trigger = canvas.getByRole('button', {
      name: 'テーマ切替',
    });
    await expect(trigger).toHaveAttribute('aria-haspopup', 'menu');
    await expect(trigger.textContent).toBe('');
    await expect(canvasElement.querySelector('[role="tooltip"]')).toBeNull();
    trigger.focus();
    await userEvent.keyboard('{Enter}');
    await waitFor(() => {
      expect(screen.getByRole('menuitem', { name: 'ライト' })).toHaveFocus();
    });
  },
});

const menuWithSubMenu = (
  <DropdownMenu.Root>
    <DropdownMenu.Trigger label="操作" />
    <DropdownMenu.Content>
      <DropdownMenu.Item
        label="編集"
        onAction={() => {
          console.warn('編集');
        }}
      />
      <DropdownMenu.SubMenu label="共有">
        <DropdownMenu.Item
          label="リンクをコピー"
          onAction={() => {
            console.warn('リンクをコピー');
          }}
        />
        <DropdownMenu.Item
          label="メールで送る"
          onAction={() => {
            console.warn('メールで送る');
          }}
        />
        <DropdownMenu.Item
          label="SNS に投稿"
          onAction={() => {
            console.warn('SNS に投稿');
          }}
        />
      </DropdownMenu.SubMenu>
      <DropdownMenu.Item
        label="削除"
        onAction={() => {
          console.warn('削除');
        }}
      />
    </DropdownMenu.Content>
  </DropdownMenu.Root>
);

const visit = fn();

const linkMenu = (
  <DropdownMenu.Root>
    <DropdownMenu.Trigger label="パッケージ" />
    <DropdownMenu.Content>
      <DropdownMenu.Item href="#ui" label="ui" />
      <DropdownMenu.Item
        href="#form"
        label="form"
        renderAnchor={({ children, href, onClick, ...props }) => (
          <a
            {...props}
            data-rendered=""
            href={href}
            onClick={(event) => {
              onClick();
              visit(href);
              event.preventDefault();
            }}
          >
            {children}
          </a>
        )}
      />
    </DropdownMenu.Content>
  </DropdownMenu.Root>
);

const pickVersion = fn();

/**
 * `RadioGroup` の中の項目は `menuitemradio` で、印の付いた 1 つが
 * `aria-checked`。印の無い項目を選ぶとその `value` で `changeAction` を呼び、
 * 印の付いた項目を選び直してもメニューを閉じるだけで呼ばない。
 */
export const RadioItems = meta.story({
  render: () => (
    <DropdownMenu.Root>
      <DropdownMenu.Trigger label="版" />
      <DropdownMenu.Content>
        <DropdownMenu.RadioGroup
          changeAction={pickVersion}
          defaultValue="2"
          label="表示する版"
        >
          <DropdownMenu.RadioItem label="版 1" value="1" />
          <DropdownMenu.RadioItem label="版 2" value="2" />
          <DropdownMenu.RadioItem label="版 3" value="3" />
        </DropdownMenu.RadioGroup>
      </DropdownMenu.Content>
    </DropdownMenu.Root>
  ),
  play: async ({ canvas, userEvent }) => {
    pickVersion.mockClear();
    const trigger = canvas.getByRole('button', { name: '版' });
    await userEvent.click(trigger);

    const group = await screen.findByRole('group', { name: '表示する版' });
    await expect(
      screen.getByRole('menuitemradio', { name: '版 2' }),
    ).toHaveAttribute('aria-checked', 'true');
    await expect(
      screen.getByRole('menuitemradio', { name: '版 1' }),
    ).toHaveAttribute('aria-checked', 'false');
    await expect(group).toContainElement(
      screen.getByRole('menuitemradio', { name: '版 3' }),
    );

    await userEvent.keyboard('{ArrowDown}');
    await expect(
      screen.getByRole('menuitemradio', { name: '版 2' }),
    ).toHaveFocus();
    await userEvent.keyboard('{Enter}');
    await waitFor(() => {
      expect(isOpen(trigger)).toBe(false);
    });
    await expect(pickVersion).not.toHaveBeenCalled();

    await userEvent.click(trigger);
    await userEvent.click(
      await screen.findByRole('menuitemradio', { name: '版 3' }),
    );
    await expect(pickVersion).toHaveBeenCalledOnce();
    await expect(pickVersion).toHaveBeenCalledWith('3');
    await waitFor(() => {
      expect(isOpen(trigger)).toBe(false);
    });
    await userEvent.click(trigger);
    await expect(
      await screen.findByRole('menuitemradio', { name: '版 3' }),
    ).toHaveAttribute('aria-checked', 'true');
  },
});

const ControlledMenu = () => {
  const [open, setOpen] = useState(false);
  return (
    <>
      <Button
        onClick={() => {
          setOpen(true);
        }}
        type="button"
      >
        外から開く
      </Button>
      <p data-testid="state">{open ? '開' : '閉'}</p>
      <DropdownMenu.Root isOpen={open} onChange={setOpen}>
        <DropdownMenu.Trigger label="操作" />
        <DropdownMenu.Content>
          <DropdownMenu.Item label="編集" onAction={() => {}} />
        </DropdownMenu.Content>
      </DropdownMenu.Root>
    </>
  );
};

export const Controlled = meta.story({
  render: () => <ControlledMenu />,
  play: async ({ canvas, userEvent }) => {
    const trigger = canvas.getByRole('button', { name: '操作' });
    await expect(isOpen(trigger)).toBe(false);

    await userEvent.click(canvas.getByRole('button', { name: '外から開く' }));
    await waitFor(async () => {
      await expect(
        screen.getByRole('menuitem', { name: '編集' }),
      ).toHaveFocus();
    });
    await expect(isOpen(trigger)).toBe(true);

    await userEvent.click(trigger);
    await waitFor(async () => {
      await expect(canvas.getByTestId('state')).toHaveTextContent('閉');
    });
    await expect(isOpen(trigger)).toBe(false);
  },
});

const ControlledRadioItems = () => {
  const [version, setVersion] = useState('');
  return (
    <>
      <DropdownMenu.Root>
        <DropdownMenu.Trigger label="版" />
        <DropdownMenu.Content>
          <DropdownMenu.RadioGroup
            changeAction={setVersion}
            label="表示する版"
            value={version}
          >
            <DropdownMenu.RadioItem label="版 1" value="1" />
            <DropdownMenu.RadioItem label="版 2" value="2" />
          </DropdownMenu.RadioGroup>
        </DropdownMenu.Content>
      </DropdownMenu.Root>
      <p data-testid="version">{version === '' ? '未選択' : version}</p>
    </>
  );
};

export const RadioItemsControlled = meta.story({
  render: () => <ControlledRadioItems />,
  play: async ({ canvas, userEvent }) => {
    const trigger = canvas.getByRole('button', { name: '版' });
    await userEvent.click(trigger);
    for (const item of await screen.findAllByRole('menuitemradio')) {
      await expect(item).toHaveAttribute('aria-checked', 'false');
    }

    await userEvent.click(screen.getByRole('menuitemradio', { name: '版 2' }));
    await waitFor(async () => {
      await expect(canvas.getByTestId('version')).toHaveTextContent('2');
    });
    await userEvent.click(trigger);
    await expect(
      await screen.findByRole('menuitemradio', { name: '版 2' }),
    ).toHaveAttribute('aria-checked', 'true');
  },
});

const pendingVersion = fn(changeUntilFinished);

/**
 * `changeAction` が返した Promise を待つ間、選んだ項目に印を付けたまま
 * グループに `aria-busy` を立て、項目を `aria-disabled` にして選び直させない。
 */
export const RadioItemsPending = meta.story({
  render: () => (
    <DropdownMenu.Root>
      <DropdownMenu.Trigger label="版" />
      <DropdownMenu.Content>
        <DropdownMenu.RadioGroup
          changeAction={pendingVersion}
          defaultValue="1"
          label="表示する版"
        >
          <DropdownMenu.RadioItem label="版 1" value="1" />
          <DropdownMenu.RadioItem label="版 2" value="2" />
          <DropdownMenu.RadioItem label="版 3" value="3" />
        </DropdownMenu.RadioGroup>
      </DropdownMenu.Content>
    </DropdownMenu.Root>
  ),
  play: async ({ canvas, userEvent }) => {
    pendingVersion.mockClear();
    const trigger = canvas.getByRole('button', { name: '版' });

    try {
      await userEvent.click(trigger);
      await userEvent.click(
        await screen.findByRole('menuitemradio', { name: '版 2' }),
      );
      await userEvent.click(trigger);
      const group = await screen.findByRole('group', { name: '表示する版' });
      await waitFor(() => {
        expect(group).toHaveAttribute('aria-busy', 'true');
      });
      const third = screen.getByRole('menuitemradio', { name: '版 3' });
      await expect(third).toHaveAttribute('aria-disabled', 'true');
      await expect(
        screen.getByRole('menuitemradio', { name: '版 2' }),
      ).toHaveAttribute('aria-checked', 'true');

      await userEvent.click(third);
      await expect(third).toHaveAttribute('aria-checked', 'false');
      await expect(pendingVersion).toHaveBeenCalledOnce();
      await expect(pendingVersion).toHaveBeenCalledWith('2');
    } finally {
      finishChange();
    }
    await waitFor(() => {
      expect(
        screen.getByRole('group', { name: '表示する版' }),
      ).not.toHaveAttribute('aria-busy');
    });
  },
});

/**
 * `href` を渡した項目は `<a role="menuitem">` になる。矢印キーで移れて、押すと
 * メニューを閉じ、遷移はブラウザに任せる。
 */
export const LinkItems = meta.story({
  render: () => linkMenu,
  play: async ({ canvas, userEvent }) => {
    visit.mockClear();
    const trigger = canvas.getByRole('button', { name: 'パッケージ' });
    await userEvent.click(trigger);

    const ui = await screen.findByRole('menuitem', { name: 'ui' });
    await expect(ui.tagName).toBe('A');
    await expect(ui).toHaveAttribute('href', '#ui');
    await waitFor(() => {
      expect(ui).toHaveFocus();
    });

    await userEvent.keyboard('{ArrowDown}');
    const form = screen.getByRole('menuitem', { name: 'form' });
    await expect(form).toHaveFocus();
    await expect(form).toHaveAttribute('data-rendered');

    await userEvent.keyboard('{Enter}');
    await expect(visit).toHaveBeenCalledWith('#form');
    await waitFor(() => {
      expect(isOpen(trigger)).toBe(false);
    });
  },
});

export const LinkItemSpace = meta.story({
  render: () => linkMenu,
  play: async ({ canvas, userEvent }) => {
    visit.mockClear();
    const trigger = canvas.getByRole('button', { name: 'パッケージ' });
    await userEvent.click(trigger);

    const ui = await screen.findByRole('menuitem', { name: 'ui' });
    await waitFor(() => {
      expect(ui).toHaveFocus();
    });
    await userEvent.keyboard('{ArrowDown}');
    await expect(screen.getByRole('menuitem', { name: 'form' })).toHaveFocus();

    await userEvent.keyboard(' ');
    await expect(visit).toHaveBeenCalledOnce();
    await expect(visit).toHaveBeenCalledWith('#form');
    await waitFor(() => {
      expect(isOpen(trigger)).toBe(false);
    });
  },
});

export const TriggerProps = meta.story({
  render: () => (
    <>
      <DropdownMenu.Root>
        <DropdownMenu.Trigger
          color="primary"
          label="操作"
          size="sm"
          variant="outline"
        />
        <DropdownMenu.Content>
          <DropdownMenu.Item label="編集" onAction={() => undefined} />
        </DropdownMenu.Content>
      </DropdownMenu.Root>
      <DropdownMenu.Root>
        <DropdownMenu.Trigger
          icon={<MoonIcon size="sm" />}
          iconOnly
          label="テーマ切替"
          size="sm"
          variant="skeleton"
        />
        <DropdownMenu.Content>
          <DropdownMenu.Item label="ライト" onAction={() => undefined} />
        </DropdownMenu.Content>
      </DropdownMenu.Root>
    </>
  ),
  play: async ({ canvas }) => {
    await expect(
      getComputedStyle(canvas.getByRole('button', { name: '操作' }))
        .borderColor,
    ).toBe(tokenColor('--color-primary-border'));
    await expect(
      getComputedStyle(canvas.getByRole('button', { name: 'テーマ切替' }))
        .backgroundColor,
    ).toBe('rgba(0, 0, 0, 0)');
  },
});

export const WithSubMenu = meta.story({
  render: () => menuWithSubMenu,
  play: async ({ canvas, userEvent }) => {
    const trigger = canvas.getByRole('button', { name: '操作' });
    trigger.focus();
    await userEvent.keyboard('{Enter}');
    await waitFor(() => {
      expect(screen.getByRole('menuitem', { name: '編集' })).toHaveFocus();
    });
    // ArrowDown でサブメニューのトリガーへ、ArrowRight で開いて先頭項目へ。
    await userEvent.keyboard('{ArrowDown}');
    const subTrigger = screen.getByRole('menuitem', { name: '共有' });
    await waitFor(() => {
      expect(subTrigger).toHaveFocus();
    });
    await userEvent.keyboard('{ArrowRight}');
    await waitFor(() => {
      expect(
        screen.getByRole('menuitem', { name: 'リンクをコピー' }),
      ).toHaveFocus();
    });
    // ArrowLeft でサブメニューを閉じてトリガーへ戻る。
    await userEvent.keyboard('{ArrowLeft}');
    await waitFor(() => {
      expect(subTrigger).toHaveFocus();
    });
  },
});

const menuOf = (item: HTMLElement): HTMLElement => {
  const menu = item.closest<HTMLElement>('[role="menu"]');
  if (menu === null) {
    throw new Error('the item is not in a menu');
  }
  return menu;
};

// 項目の文字が、項目の左右どちらの端に寄っているか
const textSideOf = (item: HTMLElement): 'left' | 'right' => {
  const range = document.createRange();
  range.selectNodeContents(item);
  const text = range.getBoundingClientRect();
  const box = item.getBoundingClientRect();
  return box.right - text.right < text.left - box.left ? 'right' : 'left';
};

/**
 * ページの一部を右から左にすると、その中のメニューはトリガーの右端（始まりの
 * 端）に揃い、項目の文字は右に寄る。サブメニューは左に開き、ArrowLeft で開いて
 * ArrowRight で閉じる。矢印の印も左を向く。
 */
export const RightToLeft = meta.story({
  // 右端に置くと、はみ出して反転しただけでも右端に揃うので、右に余白を空ける
  render: () => (
    <div dir="rtl" style={{ paddingInlineStart: '240px' }}>
      {menuWithSubMenu}
    </div>
  ),
  play: async ({ canvas, userEvent }) => {
    const trigger = canvas.getByRole('button', { name: '操作' });
    trigger.focus();
    await userEvent.keyboard('{Enter}');
    const edit = screen.getByRole('menuitem', { name: '編集' });
    await waitFor(() => {
      expect(edit).toHaveFocus();
    });
    const menu = menuOf(edit).getBoundingClientRect();
    expect(menu.right).toBeCloseTo(trigger.getBoundingClientRect().right, 0);
    expect(textSideOf(edit)).toBe('right');

    await userEvent.keyboard('{ArrowDown}');
    const subTrigger = screen.getByRole('menuitem', { name: '共有' });
    await waitFor(() => {
      expect(subTrigger).toHaveFocus();
    });
    expect(
      getComputedStyle(
        subTrigger.querySelector('svg')?.parentElement ?? subTrigger,
      ).scale,
    ).toBe('-1 1');

    await userEvent.keyboard('{ArrowRight}');
    await expect(isOpen(subTrigger)).toBe(false);

    await userEvent.keyboard('{ArrowLeft}');
    const copy = screen.getByRole('menuitem', { name: 'リンクをコピー' });
    await waitFor(() => {
      expect(copy).toHaveFocus();
    });
    expect(menuOf(copy).getBoundingClientRect().right).toBeLessThanOrEqual(
      menu.left,
    );

    await userEvent.keyboard('{ArrowRight}');
    await waitFor(() => {
      expect(subTrigger).toHaveFocus();
    });
    await expect(isOpen(subTrigger)).toBe(false);
  },
});

/**
 * 縦書きでは、項目は右から左へ並び、ArrowLeft で次へ、ArrowRight で前へ移る。
 * サブメニューは行の終わり（下）に開き、ArrowDown で開いて ArrowUp で閉じる。
 * 矢印の印も下を向く。
 */
export const VerticalWriting = meta.story({
  // サブメニューは左へ広がるので、左に余白を空けて反転させない
  render: () => (
    <div style={{ paddingLeft: '240px' }}>
      <div className="writing-v">{menuWithSubMenu}</div>
    </div>
  ),
  play: async ({ canvas, userEvent }) => {
    const trigger = canvas.getByRole('button', { name: '操作' });
    trigger.focus();
    await userEvent.keyboard('{Enter}');
    const edit = screen.getByRole('menuitem', { name: '編集' });
    await waitFor(() => {
      expect(edit).toHaveFocus();
    });
    expect(menuOf(edit).getBoundingClientRect().right).toBeCloseTo(
      trigger.getBoundingClientRect().right,
      0,
    );

    await userEvent.keyboard('{ArrowLeft}');
    const subTrigger = screen.getByRole('menuitem', { name: '共有' });
    await waitFor(() => {
      expect(subTrigger).toHaveFocus();
    });
    expect(
      getComputedStyle(
        subTrigger.querySelector('svg')?.parentElement ?? subTrigger,
      ).rotate,
    ).toBe('90deg');

    await userEvent.keyboard('{ArrowDown}');
    const copy = screen.getByRole('menuitem', { name: 'リンクをコピー' });
    await waitFor(() => {
      expect(copy).toHaveFocus();
    });
    expect(menuOf(copy).getBoundingClientRect().top).toBeGreaterThanOrEqual(
      menuOf(edit).getBoundingClientRect().bottom,
    );
    expect(menuOf(copy).getBoundingClientRect().right).toBeCloseTo(
      subTrigger.getBoundingClientRect().right,
      0,
    );

    await userEvent.keyboard('{ArrowLeft}');
    await waitFor(() => {
      expect(
        screen.getByRole('menuitem', { name: 'メールで送る' }),
      ).toHaveFocus();
    });

    await userEvent.keyboard('{ArrowUp}');
    await waitFor(() => {
      expect(subTrigger).toHaveFocus();
    });
    await expect(isOpen(subTrigger)).toBe(false);

    // 前の項目へ戻るキーは、サブメニューを開かずに一覧を戻る
    await userEvent.keyboard('{ArrowRight}');
    await waitFor(() => {
      expect(edit).toHaveFocus();
    });
    await expect(isOpen(subTrigger)).toBe(false);
  },
});

// 項目を自前の部品にまとめても、矢印キーは描かれた並びのとおりに移る
const ClipboardItems = () => (
  <>
    <DropdownMenu.Item
      label="コピー"
      onAction={() => {
        console.warn('コピー');
      }}
    />
    <DropdownMenu.Item
      label="貼り付け"
      onAction={() => {
        console.warn('貼り付け');
      }}
    />
  </>
);

export const ItemsInOwnComponent = meta.story({
  render: () => (
    <DropdownMenu.Root>
      <DropdownMenu.Trigger label="操作" />
      <DropdownMenu.Content>
        <DropdownMenu.Item
          label="切り取り"
          onAction={() => {
            console.warn('切り取り');
          }}
        />
        <ClipboardItems />
        <DropdownMenu.Item
          label="削除"
          onAction={() => {
            console.warn('削除');
          }}
        />
      </DropdownMenu.Content>
    </DropdownMenu.Root>
  ),
  play: async ({ canvas, userEvent }) => {
    canvas.getByRole('button', { name: '操作' }).focus();
    await userEvent.keyboard('{Enter}');
    await waitFor(() => {
      expect(screen.getByRole('menuitem', { name: '切り取り' })).toHaveFocus();
    });
    for (const name of ['コピー', '貼り付け', '削除', '切り取り']) {
      await userEvent.keyboard('{ArrowDown}');
      await waitFor(() => {
        expect(screen.getByRole('menuitem', { name })).toHaveFocus();
      });
    }
  },
});

const typeaheadMenu = (
  <DropdownMenu.Root>
    <DropdownMenu.Trigger label="Edit" />
    <DropdownMenu.Content>
      <DropdownMenu.Item label="Copy" onAction={() => undefined} />
      <DropdownMenu.Item label="Cut" onAction={() => undefined} />
      <DropdownMenu.Item label="Delete" onAction={() => undefined} />
      <DropdownMenu.Item label="Duplicate" onAction={() => undefined} />
      <DropdownMenu.Item label="Paste" onAction={() => undefined} />
      <DropdownMenu.SubMenu label="Share">
        <DropdownMenu.Item label="Email" onAction={() => undefined} />
        <DropdownMenu.Item label="Post" onAction={() => undefined} />
      </DropdownMenu.SubMenu>
    </DropdownMenu.Content>
  </DropdownMenu.Root>
);

const expectFocusOn = async (name: string) => {
  await waitFor(() => {
    expect(screen.getByRole('menuitem', { name })).toHaveFocus();
  });
};

const openTypeaheadMenu = async (
  trigger: HTMLElement,
  keyboard: (text: string) => Promise<void>,
) => {
  trigger.focus();
  await keyboard('{Enter}');
  await expectFocusOn('Copy');
};

/**
 * 文字を打つと、その文字で始まる次の項目へ移る。大文字と小文字は区別しない。
 * 同じ文字を続けて打つと、その文字で始まる項目を順に回り、500ms 以内に続けて
 * 打った別の文字はつないで探す。
 */
export const Typeahead = meta.story({
  render: () => typeaheadMenu,
  play: async ({ canvas, userEvent }) => {
    await openTypeaheadMenu(
      canvas.getByRole('button', { name: 'Edit' }),
      async (text) => userEvent.keyboard(text),
    );

    await userEvent.keyboard('d');
    await expectFocusOn('Delete');
    await userEvent.keyboard('d');
    await expectFocusOn('Duplicate');
    await userEvent.keyboard('d');
    await expectFocusOn('Delete');

    await new Promise((resolve) => {
      setTimeout(resolve, 600);
    });
    await userEvent.keyboard('cu');
    await expectFocusOn('Cut');

    await new Promise((resolve) => {
      setTimeout(resolve, 600);
    });
    await userEvent.keyboard('{Shift>}P{/Shift}');
    await expectFocusOn('Paste');
  },
});

/**
 * 修飾キーと一緒に押した文字、変換中の文字、どの項目にも当たらない文字では
 * 移らない。
 */
export const TypeaheadIgnoredKeys = meta.story({
  render: () => typeaheadMenu,
  play: async ({ canvas, userEvent }) => {
    await openTypeaheadMenu(
      canvas.getByRole('button', { name: 'Edit' }),
      async (text) => userEvent.keyboard(text),
    );
    const copy = screen.getByRole('menuitem', { name: 'Copy' });

    await userEvent.keyboard('{Control>}d{/Control}');
    await userEvent.keyboard('{Alt>}d{/Alt}');
    await userEvent.keyboard('{Meta>}d{/Meta}');
    fireEvent.keyDown(copy, { key: 'd', isComposing: true });
    await userEvent.keyboard('z');

    await expect(copy).toHaveFocus();
  },
});

/**
 * サブメニューの中で打った文字は、サブメニューの項目だけを探し、親のメニューの
 * 項目へは移らない。
 */
export const TypeaheadInSubMenu = meta.story({
  render: () => typeaheadMenu,
  play: async ({ canvas, userEvent }) => {
    await openTypeaheadMenu(
      canvas.getByRole('button', { name: 'Edit' }),
      async (text) => userEvent.keyboard(text),
    );

    await userEvent.keyboard('s');
    await expectFocusOn('Share');
    await userEvent.keyboard('{ArrowRight}');
    await expectFocusOn('Email');

    // 親で打った s とつながらないよう、間を置いてから打つ
    await new Promise((resolve) => {
      setTimeout(resolve, 600);
    });
    await userEvent.keyboard('p');
    await expectFocusOn('Post');
  },
});

const safeTriangleDebugStyle = (
  <style>{`[data-safe-triangle] {
    background: color-mix(in oklch, var(--color-primary-bg) 30%, transparent);
  }`}</style>
);

/**
 * safe triangle の可視化。サブメニューを hover で開いてトリガーの上で
 * ポインタを動かすと、サブメニューへの斜め移動を許す三角形が着色される。
 */
export const SubMenuSafeTriangleDebug = meta.story({
  render: () => (
    <>
      {safeTriangleDebugStyle}
      {menuWithSubMenu}
    </>
  ),
});

/**
 * 縦書きの safe triangle の可視化。サブメニューはトリガーの下に開くので、
 * 三角形はポインタからサブメニューの上の辺へ広がる。
 */
export const SubMenuSafeTriangleDebugVertical = meta.story({
  // Firefox は、横書きの文書の一部だけを縦書きにすると、アンカーの位置を
  // ずらす。文書ごと縦書きにして見る
  beforeEach: () => {
    const root = document.documentElement;
    root.classList.add('writing-v');
    return () => {
      root.classList.remove('writing-v');
    };
  },
  render: () => (
    <>
      {safeTriangleDebugStyle}
      {menuWithSubMenu}
    </>
  ),
});
