import { useState } from 'react';
import type { ComponentProps, FC } from 'react';
import { expect, screen, waitFor } from 'storybook/test';

import { Tooltip } from '.';
import preview from '../../../../.storybook/preview';
import { Button } from '../../buttons/button';

import styles from './tooltip.stories.module.css';

const meta = preview.meta({
  title: 'components/overlays/tooltip',
  component: Tooltip.Root,
});

export const Default = meta.story({
  render: () => (
    <Tooltip.Root placement="bottom-start">
      <Tooltip.Trigger
        renderItem={(props) => (
          <Button type="button" {...props}>
            ヘルプ
          </Button>
        )}
      />
      <Tooltip.Content>
        <p>ここに補足情報が表示されます</p>
      </Tooltip.Content>
    </Tooltip.Root>
  ),
  play: async ({ canvas, userEvent }) => {
    const trigger = canvas.getByRole('button', {
      name: 'ヘルプ',
    });
    trigger.focus();
    await userEvent.keyboard('{Enter}');
    await waitFor(() => {
      const tooltip = screen.getByRole('tooltip');
      const animated = tooltip.closest('[style*="opacity"]') ?? tooltip;
      if (getComputedStyle(animated).opacity !== '1') {
        throw new Error('waiting for animation');
      }
    });
  },
});

const ComparisonRow: FC<{
  caption: string;
  description: string;
  triggerText: string;
  delays: Pick<ComponentProps<typeof Tooltip.Root>, 'openDelay' | 'closeDelay'>;
}> = ({ caption, description, triggerText, delays }) => (
  <section className={styles.row}>
    <Tooltip.Root placement="bottom-start" {...delays}>
      <Tooltip.Trigger
        renderItem={(props) => (
          <Button type="button" {...props}>
            {triggerText}
          </Button>
        )}
      />
      <Tooltip.Content>
        <p>ポインタをここまで移動できますか？</p>
      </Tooltip.Content>
    </Tooltip.Root>
    <div>
      <p className={styles.caption}>{caption}</p>
      <p className={styles.description}>{description}</p>
    </div>
  </section>
);

/**
 * ホバー寛容化の変種を触り比べるための比較ストーリー。
 * trigger から tooltip 本体へポインタを移動して、閉じずに渡れるかを確かめる。
 */
export const HoverForgivenessComparison = meta.story({
  render: () => (
    <div className={styles.comparison}>
      <ComparisonRow
        caption="① ブリッジのみ（closeDelay: 0 を明示）"
        delays={{ closeDelay: 0 }}
        description="8px の隙間は真下方向なら渡れるが、斜めに外れると即閉じる。"
        triggerText="ブリッジのみ"
      />
      <ComparisonRow
        caption="② 開き遅延 500ms ＋ 閉じ遅延 150ms ＋ ブリッジ（既定値）"
        delays={{}}
        description="外れても 150ms は猶予があり、斜め移動でも content に入れば維持される。"
        triggerText="閉じ遅延あり"
      />
      <ComparisonRow
        caption="③ 開き遅延なし（openDelay: 0 を明示）"
        delays={{ openDelay: 0 }}
        description="通過しただけでも開く。"
        triggerText="開き遅延なし"
      />
    </div>
  ),
});

/**
 * 透明ブリッジの可視化。trigger と content の 8px の隙間を覆う当たり判定が
 * 着色される。placement の辺（flip 前の要求値）に応じて付く側が変わる。
 * Tooltip は同時に 1 つしか開かないので、辺は placement で切り替える。
 */
export const BridgeDebug = meta.story({
  args: { placement: 'bottom-start' },
  argTypes: {
    placement: {
      control: 'inline-radio',
      options: ['bottom-start', 'top-start', 'right', 'left'],
    },
  },
  render: ({ placement }) => (
    <>
      <style>{`[popover]:has(> [role='tooltip'])::before {
        background: color-mix(in oklch, var(--color-primary-bg) 40%, transparent);
      }
      [popover]:has(> [role='tooltip'])::after {
        background: color-mix(in oklch, var(--color-secondary-bg) 40%, transparent);
      }`}</style>
      <div className={styles.bridges}>
        <Tooltip.Root defaultOpen key={placement} placement={placement}>
          <Tooltip.Trigger
            renderItem={(props) => (
              <Button type="button" {...props}>
                トリガーの方が広い
              </Button>
            )}
          />
          <Tooltip.Content>
            <p>短い</p>
          </Tooltip.Content>
        </Tooltip.Root>
      </div>
    </>
  ),
});

// closeDelay は既定値（150ms）のまま検証し、デフォルト挙動を固定するテストにする。
export const StaysOpenWhileMovingToContent = meta.story({
  render: () => (
    <Tooltip.Root placement="bottom-start">
      <Tooltip.Trigger
        renderItem={(props) => (
          <Button type="button" {...props}>
            ヘルプ
          </Button>
        )}
      />
      <Tooltip.Content>
        <p>ツールチップの本文</p>
      </Tooltip.Content>
    </Tooltip.Root>
  ),
  play: async ({ canvas, userEvent }) => {
    const trigger = canvas.getByRole('button', { name: 'ヘルプ' });
    await userEvent.hover(trigger);
    const tooltip = await screen.findByRole('tooltip');
    // trigger を離れてから閉じ遅延内に content へ入れば、猶予経過後も開いたまま。
    await userEvent.unhover(trigger);
    await userEvent.hover(tooltip);
    await new Promise((resolve) => {
      setTimeout(resolve, 300);
    });
    await expect(tooltip).toBeVisible();
    // content を離れると閉じる。
    await userEvent.unhover(tooltip);
    await waitFor(() => {
      expect(tooltip).not.toBeVisible();
    });
  },
});

const ControlledTooltip = () => {
  const [isOpen, setIsOpen] = useState(false);
  return (
    <>
      <Button
        onClick={() => {
          setIsOpen(true);
        }}
        type="button"
      >
        外から開く
      </Button>
      <Button
        onClick={() => {
          setIsOpen(false);
        }}
        type="button"
      >
        外から閉じる
      </Button>
      <Tooltip.Root isOpen={isOpen} onChange={setIsOpen} placement="bottom">
        <Tooltip.Trigger
          renderItem={(props) => (
            <Button type="button" {...props}>
              ヘルプ
            </Button>
          )}
        />
        <Tooltip.Content>
          <p>ここに補足情報が表示されます</p>
        </Tooltip.Content>
      </Tooltip.Root>
    </>
  );
};

export const Controlled = meta.story({
  render: () => <ControlledTooltip />,
  play: async ({ canvas, userEvent }) => {
    await expect(screen.queryByRole('tooltip')).not.toBeInTheDocument();

    await userEvent.click(canvas.getByRole('button', { name: '外から開く' }));
    await expect(await screen.findByRole('tooltip')).toBeVisible();

    await userEvent.click(canvas.getByRole('button', { name: '外から閉じる' }));
    await waitFor(async () => {
      await expect(screen.queryByRole('tooltip')).not.toBeInTheDocument();
    });
  },
});
