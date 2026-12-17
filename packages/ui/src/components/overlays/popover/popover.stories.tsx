import type { StoryContext } from '@storybook/react-vite';
import { clsx } from 'clsx';
import { useState } from 'react';
import type { FC } from 'react';
import { expect, fn, screen, waitFor } from 'storybook/test';

import { Popover } from '.';
import preview from '../../../../.storybook/preview';
import { afterRenderingUpdate } from '../../../../.storybook/rendering';
import { tokenColor } from '../../../../.storybook/tokens';
import { mergeRefs } from '../../../helpers/merge-refs';
import type { Placement } from '../../../types/variables';
import { Button } from '../../buttons/button';
import { Tooltip } from '../tooltip';

import styles from './popover.stories.module.css';

const meta = preview.meta({
  title: 'components/overlays/popover',
  component: Popover.Root,
});

// 起動ボタンの popovertarget が指す popover。開いているかはブラウザが持つ
const popoverOf = (trigger: HTMLElement): HTMLElement => {
  const id = trigger.getAttribute('popovertarget');
  const popover =
    id === null
      ? null
      : document.querySelector<HTMLElement>(`#${CSS.escape(id)}`);
  if (popover === null) {
    throw new Error('the trigger has no popover');
  }
  return popover;
};

const isPopoverOpen = (trigger: HTMLElement): boolean =>
  popoverOf(trigger).matches(':popover-open');

export const Default = meta.story({
  render: () => (
    <Popover.Root>
      <Popover.Trigger
        renderItem={(props) => (
          <Button {...props} size="md" type="button">
            メニュー
          </Button>
        )}
      />
      <Popover.Content label="ポップオーバー">
        <div className={styles.panel}>
          <p>ポップオーバーのコンテンツ</p>
        </div>
      </Popover.Content>
    </Popover.Root>
  ),
  play: async ({ canvas, userEvent }) => {
    const trigger = canvas.getByRole('button', {
      name: 'メニュー',
    });
    await expect(trigger).toHaveAttribute('aria-haspopup', 'dialog');
    // 開いているかは popovertarget を見てブラウザが支援技術へ伝える
    await expect(trigger).not.toHaveAttribute('aria-expanded');
    trigger.focus();
    await userEvent.keyboard('{Enter}');

    // 公開の Popover は常に dialog で、名前は label、面は部品が描く
    const panel = await screen.findByRole('dialog', { name: 'ポップオーバー' });
    await expect(isPopoverOpen(trigger)).toBe(true);
    await expect(getComputedStyle(panel).backgroundColor).toBe(
      tokenColor('--color-bg-raised'),
    );
  },
});

export const Uncontrolled = meta.story({
  args: { onChange: fn() },
  render: ({ onChange }) => (
    <Popover.Root onChange={onChange}>
      <Popover.Trigger
        renderItem={(props) => (
          <Button {...props} size="md" type="button">
            メニュー
          </Button>
        )}
      />
      <Popover.Content label="ポップオーバー">
        <div className={styles.panel}>
          <button type="button">項目1</button>
        </div>
      </Popover.Content>
    </Popover.Root>
  ),
  play: async ({ args, canvas, userEvent }) => {
    const trigger = canvas.getByRole('button', { name: 'メニュー' });

    await userEvent.click(trigger);
    await expect(isPopoverOpen(trigger)).toBe(true);
    await expect(args.onChange).toHaveBeenLastCalledWith(true);

    await userEvent.click(trigger);
    await expect(isPopoverOpen(trigger)).toBe(false);
    await expect(args.onChange).toHaveBeenLastCalledWith(false);
    await expect(args.onChange).toHaveBeenCalledTimes(2);
  },
});

// 中から Tab で抜けたら閉じ、フォーカスは次のタブ順要素へ進む。
export const CloseOnTabOut = meta.story({
  render: () => (
    <div className={styles.controls}>
      <Popover.Root>
        <Popover.Trigger
          renderItem={(props) => (
            <Button {...props} size="md" type="button">
              メニュー
            </Button>
          )}
        />
        <Popover.Content label="ポップオーバー">
          <div className={styles.panel}>
            <button type="button">項目1</button>
          </div>
        </Popover.Content>
      </Popover.Root>
      <Button size="md" type="button">
        次のフォーカス先
      </Button>
    </div>
  ),
  play: async ({ canvas, userEvent }) => {
    const trigger = canvas.getByRole('button', { name: 'メニュー' });
    await userEvent.click(trigger);
    await expect(isPopoverOpen(trigger)).toBe(true);
    const item = canvas.getByRole('button', { name: '項目1' });
    await waitFor(() => {
      expect(item).toHaveFocus();
    });

    await userEvent.tab();

    await waitFor(() => {
      expect(isPopoverOpen(trigger)).toBe(false);
      expect(item).not.toBeVisible();
    });
    expect(
      canvas.getByRole('button', { name: '次のフォーカス先' }),
    ).toHaveFocus();
  },
});

const ControllableRender = ({
  onChange,
}: {
  onChange?: (isOpen: boolean) => void;
}) => {
  const [isOpen, setIsOpen] = useState(false);
  return (
    <div className={styles.controls}>
      <Button
        onClick={() => {
          setIsOpen(true);
        }}
        size="md"
        type="button"
      >
        外から開く
      </Button>
      <Button
        onClick={() => {
          setIsOpen(false);
        }}
        size="md"
        type="button"
      >
        外から閉じる
      </Button>
      <input aria-label="別の入力" type="text" />
      <p>状態: {isOpen ? '開' : '閉'}</p>
      <Popover.Root
        isOpen={isOpen}
        onChange={(next) => {
          onChange?.(next);
          setIsOpen(next);
        }}
      >
        <Popover.Trigger
          renderItem={(props) => (
            <Button {...props} size="md" type="button">
              メニュー
            </Button>
          )}
        />
        <Popover.Content label="ポップオーバー">
          <div className={styles.panel}>
            <button type="button">項目1</button>
          </div>
        </Popover.Content>
      </Popover.Root>
    </div>
  );
};

// isOpen / onChange で外から開閉できる（controlled）。
export const Controllable = meta.story({
  args: { onChange: fn() },
  render: ({ onChange }) => <ControllableRender onChange={onChange} />,
  play: async ({ args, canvas, userEvent }) => {
    const trigger = canvas.getByRole('button', { name: 'メニュー' });
    await expect(isPopoverOpen(trigger)).toBe(false);

    // trigger を触らず、外側の state だけで開く
    await userEvent.click(canvas.getByRole('button', { name: '外から開く' }));
    await waitFor(() => {
      expect(isPopoverOpen(trigger)).toBe(true);
      expect(canvas.getByRole('button', { name: '項目1' })).toHaveFocus();
    });
    await expect(args.onChange).not.toHaveBeenCalled();

    // ブラウザで閉じた（起動ボタンの popovertarget）ことは onChange で外へ伝わる
    await userEvent.click(trigger);
    await waitFor(() => {
      expect(canvas.getByText('状態: 閉')).toBeInTheDocument();
    });
    await expect(isPopoverOpen(trigger)).toBe(false);
    await expect(args.onChange).toHaveBeenCalledOnce();
    await expect(args.onChange).toHaveBeenCalledWith(false);
  },
});

// ブラウザで開いても、isOpen を変えない親のもとでは知らせたあと閉じ直す
export const ControlledFollowsIsOpen = meta.story({
  args: { onChange: fn() },
  render: ({ onChange }) => (
    <Popover.Root isOpen={false} onChange={onChange}>
      <Popover.Trigger
        renderItem={(props) => (
          <Button {...props} size="md" type="button">
            メニュー
          </Button>
        )}
      />
      <Popover.Content label="ポップオーバー">
        <div className={styles.panel}>
          <button type="button">項目1</button>
        </div>
      </Popover.Content>
    </Popover.Root>
  ),
  play: async ({ args, canvas, userEvent }) => {
    const trigger = canvas.getByRole('button', { name: 'メニュー' });

    await userEvent.click(trigger);

    await expect(args.onChange).toHaveBeenCalledWith(true);
    await waitFor(() => {
      expect(isPopoverOpen(trigger)).toBe(false);
    });
    await expect(args.onChange).toHaveBeenCalledOnce();
  },
});

// 親がプログラム的に閉じたとき、「内側にいた」と誤判定して
// ユーザーの現在位置からフォーカスを奪わないことを固定する。
export const ControlledCloseKeepsOutsideFocus = meta.story({
  args: { onChange: fn() },
  render: ({ onChange }) => <ControllableRender onChange={onChange} />,
  play: async ({ canvas, userEvent }) => {
    const trigger = canvas.getByRole('button', { name: 'メニュー' });
    await userEvent.click(canvas.getByRole('button', { name: '外から開く' }));
    await waitFor(() => {
      expect(canvas.getByRole('button', { name: '項目1' })).toHaveFocus();
    });

    // ユーザーがポップオーバーの外へフォーカスを移す
    const outside = canvas.getByRole('textbox', { name: '別の入力' });
    await userEvent.click(outside);
    await expect(outside).toHaveFocus();

    // element.click() はフォーカスを移さないので、外側にフォーカスを
    // 残したまま親の state だけで閉じられる
    canvas.getByRole('button', { name: '外から閉じる' }).click();

    await waitFor(() => {
      expect(isPopoverOpen(trigger)).toBe(false);
    });
    await expect(outside).toHaveFocus();
  },
});

// defaultOpen で初期表示から開く（uncontrolled）。
export const DefaultOpen = meta.story({
  render: () => (
    <Popover.Root defaultOpen>
      <Popover.Trigger
        renderItem={(props) => (
          <Button {...props} size="md" type="button">
            メニュー
          </Button>
        )}
      />
      <Popover.Content label="ポップオーバー">
        <div className={styles.panel}>
          <button type="button">項目1</button>
        </div>
      </Popover.Content>
    </Popover.Root>
  ),
  play: async ({ canvas }) => {
    await waitFor(() => {
      expect(
        isPopoverOpen(canvas.getByRole('button', { name: 'メニュー' })),
      ).toBe(true);
      expect(canvas.getByRole('button', { name: '項目1' })).toBeVisible();
    });
  },
});

// 画面の四隅・上下左右の端・中央にトリガーを並べ、各 Popover をクリックで開いて
// 配置と flip（端で入りきらないと反対側へ反転）を目視確認するためのストーリー。
const PLACEMENT_POSITIONS = [
  { key: 'top-left', label: '左上', className: styles.topLeft },
  { key: 'top', label: '上中央', className: styles.top },
  { key: 'top-right', label: '右上', className: styles.topRight },
  { key: 'left', label: '左中央', className: styles.left },
  { key: 'center', label: '中央', className: styles.center },
  { key: 'right', label: '右中央', className: styles.right },
  { key: 'bottom-left', label: '左下', className: styles.bottomLeft },
  { key: 'bottom', label: '下中央', className: styles.bottom },
  { key: 'bottom-right', label: '右下', className: styles.bottomRight },
] as const;

export const Placements = meta.story({
  render: () => (
    <div className={styles.viewport}>
      {PLACEMENT_POSITIONS.map(({ key, label, className }) => (
        <div className={clsx(styles.spot, className)} key={key}>
          <Popover.Root>
            <Popover.Trigger
              renderItem={(props) => (
                <Button {...props} size="sm" type="button">
                  {label}
                </Button>
              )}
            />
            <Popover.Content label="ポップオーバー">
              <div className={styles.panel}>
                <p>{label}のポップオーバー</p>
              </div>
            </Popover.Content>
          </Popover.Root>
        </div>
      ))}
    </div>
  ),
});

// 各 placement が「意図した側・整列」で出ることをアサーションで保証する。
// 画面中央のトリガーから開くため flip は起きず、要求した placement がそのまま反映される。
const assertPlacement = (
  placement: Placement,
  trigger: Element,
  content: Element,
) => {
  const t = trigger.getBoundingClientRect();
  const c = content.getBoundingClientRect();
  const TOL = 2;
  const [side, align] = placement.split('-');

  // 出る側（offset 8px ぶん必ず外側になる）
  if (side === 'top') expect(c.bottom).toBeLessThanOrEqual(t.top + TOL);
  if (side === 'bottom') expect(c.top).toBeGreaterThanOrEqual(t.bottom - TOL);
  if (side === 'left') expect(c.right).toBeLessThanOrEqual(t.left + TOL);
  if (side === 'right') expect(c.left).toBeGreaterThanOrEqual(t.right - TOL);

  // 整列（上下placementなら水平、左右placementなら垂直）
  const horizontal = side === 'top' || side === 'bottom';
  const startGap = horizontal ? c.left - t.left : c.top - t.top;
  const endGap = horizontal ? t.right - c.right : t.bottom - c.bottom;
  const centerGap = horizontal
    ? (c.left + c.right) / 2 - (t.left + t.right) / 2
    : (c.top + c.bottom) / 2 - (t.top + t.bottom) / 2;
  if (align === 'start') {
    expect(Math.abs(startGap)).toBeLessThanOrEqual(TOL);
  } else if (align === 'end') {
    expect(Math.abs(endGap)).toBeLessThanOrEqual(TOL);
  } else {
    expect(Math.abs(centerGap)).toBeLessThanOrEqual(TOL + 1);
  }
};

const placementStory = (placement: Placement) => ({
  render: () => (
    // 縦横ともビューポートを埋めてトリガーを中央に置く（min-height: 100svh だけだと
    // 縦書きで block 軸=横となり幅が埋まらずトリガーが左端に寄ってしまう）。
    <div className={styles.centered}>
      <Popover.Root placement={placement}>
        <Popover.Trigger
          renderItem={(props) => (
            <Button {...props} size="sm" type="button">
              {placement}
            </Button>
          )}
        />
        <Popover.Content label="ポップオーバー">
          <div className={styles.panel}>
            <p>{placement}</p>
          </div>
        </Popover.Content>
      </Popover.Root>
    </div>
  ),
  play: async ({ canvas, userEvent }: StoryContext) => {
    const trigger = canvas.getByRole('button', { name: placement });
    await userEvent.click(trigger);
    const content = await waitFor(() => {
      const el = [...document.querySelectorAll('[popover]')].find(
        (p) => p.matches(':popover-open') && !p.id.startsWith('storybook'),
      );
      if (!el) {
        throw new Error('popover did not open');
      }
      return el;
    });
    // 開くアニメーション（scale）で寸法がぶれないよう最終状態に固定してから測る
    for (const animation of content.getAnimations()) {
      animation.finish();
    }
    assertPlacement(placement, trigger, content);
  },
});

export const Top = meta.story(placementStory('top'));
export const TopStart = meta.story(placementStory('top-start'));
export const TopEnd = meta.story(placementStory('top-end'));
export const Bottom = meta.story(placementStory('bottom'));
export const BottomStart = meta.story(placementStory('bottom-start'));
export const BottomEnd = meta.story(placementStory('bottom-end'));
export const Left = meta.story(placementStory('left'));
export const LeftStart = meta.story(placementStory('left-start'));
export const LeftEnd = meta.story(placementStory('left-end'));
export const Right = meta.story(placementStory('right'));
export const RightStart = meta.story(placementStory('right-start'));
export const RightEnd = meta.story(placementStory('right-end'));

const bottomStart = placementStory('bottom-start');

export const LeftToRightInRightToLeftDocument = meta.story({
  beforeEach: () => {
    const root = document.documentElement;
    const previous = root.dir;
    root.dir = 'rtl';
    return () => {
      root.dir = previous;
    };
  },
  render: () => <div dir="ltr">{bottomStart.render()}</div>,
  play: bottomStart.play,
});

const SwitchableWritingModePopover: FC = () => {
  const [isVertical, setIsVertical] = useState(false);
  return (
    <div className={styles.switchable}>
      <button
        onClick={() => {
          setIsVertical(true);
        }}
        type="button"
      >
        縦書きにする
      </button>
      <div className={clsx(isVertical && 'writing-v', styles.area)}>
        <Popover.Root>
          <Popover.Trigger
            renderItem={(props) => (
              <Button {...props} size="md" type="button">
                メニュー
              </Button>
            )}
          />
          <Popover.Content label="ポップオーバー">
            <div className={styles.panel}>
              <p>縦書きの内容</p>
            </div>
          </Popover.Content>
        </Popover.Root>
      </div>
    </div>
  );
};

// content は top-layer に出るので、trigger が縦書きの中にあれば writing-v を付けて向きを揃える。
export const FollowsWritingMode = meta.story({
  parameters: { vrt: { skip: true } },
  render: () => <SwitchableWritingModePopover />,
  play: async ({ canvas, canvasElement, userEvent }) => {
    // trigger のボタンは中身に合わせて縮むので、書字方向が変わってもサイズは
    // 変わらない。落ち着いてから切り替え、サイズの変化に頼らず追従することを確かめる。
    await afterRenderingUpdate();
    await userEvent.click(canvas.getByRole('button', { name: '縦書きにする' }));
    await userEvent.click(canvas.getByRole('button', { name: 'メニュー' }));

    const content = canvasElement.querySelector('[popover]');
    await waitFor(() => {
      expect(content).toHaveClass('writing-v');
    });
  },
});

const openWrapperOf = async (content: Element): Promise<Element> =>
  waitFor(() => {
    const wrapper = content.closest('[popover]');
    if (!wrapper?.matches(':popover-open')) {
      throw new Error('popover did not open');
    }
    for (const animation of wrapper.getAnimations()) {
      animation.finish();
    }
    return wrapper;
  });

/**
 * trigger に anchor-name を書き込まない。trigger が自分の anchor-name を
 * 持っていてもそのまま残り、content は trigger の下に並ぶ。
 */
export const KeepsTriggerAnchorName = meta.story({
  render: () => (
    <div className={styles.centered}>
      <Popover.Root placement="bottom">
        <Popover.Trigger
          renderItem={(props) => (
            <button {...props} className={styles.ownAnchor} type="button">
              開く
            </button>
          )}
        />
        <Popover.Content label="ポップオーバー">
          <div className={styles.panel}>
            <p>中身</p>
          </div>
        </Popover.Content>
      </Popover.Root>
    </div>
  ),
  play: async ({ canvas, userEvent }) => {
    const trigger = canvas.getByRole('button', { name: '開く' });
    await userEvent.click(trigger);

    const wrapper = await openWrapperOf(
      await screen.findByRole('dialog', { name: 'ポップオーバー' }),
    );
    await expect(getComputedStyle(trigger).anchorName).toBe('--own-anchor');
    await expect(trigger.style.getPropertyValue('anchor-name')).toBe('');
    assertPlacement('bottom', trigger, wrapper);
  },
});

/**
 * ポップオーバーと tooltip の trigger が同じ要素（IconButton を trigger にした
 * ときの形）でも、どちらも trigger を暗黙のアンカーにするので取り合わない。
 */
export const SharedTriggerWithTooltip = meta.story({
  render: () => (
    <div className={styles.centered}>
      <Popover.Root defaultOpen placement="bottom">
        <Popover.Trigger
          renderItem={(popoverProps) => (
            <Tooltip.Root isOpen placement="top">
              <Tooltip.Trigger
                renderItem={(tooltipProps) => (
                  <button
                    {...popoverProps}
                    {...tooltipProps}
                    ref={mergeRefs(popoverProps.ref, tooltipProps.ref)}
                    type="button"
                  >
                    共有
                  </button>
                )}
              />
              <Tooltip.Content>共有</Tooltip.Content>
            </Tooltip.Root>
          )}
        />
        <Popover.Content label="共有の設定">
          <div className={styles.panel}>
            <p>中身</p>
          </div>
        </Popover.Content>
      </Popover.Root>
    </div>
  ),
  play: async ({ canvas }) => {
    const trigger = canvas.getByRole('button', { name: '共有' });
    const dialog = await openWrapperOf(
      await screen.findByRole('dialog', { name: '共有の設定' }),
    );
    const tooltip = await openWrapperOf(await screen.findByRole('tooltip'));

    assertPlacement('bottom', trigger, dialog);
    assertPlacement('top', trigger, tooltip);
  },
});
