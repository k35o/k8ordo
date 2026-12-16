import type { FC, MouseEvent, MouseEventHandler } from 'react';
import { useRef, useState } from 'react';
import { expect, fn, screen, waitFor, within } from 'storybook/test';

import preview from '../../../../.storybook/preview';
import { afterRenderingUpdate } from '../../../../.storybook/rendering';
import { tokenColor } from '../../../../.storybook/tokens';
import { CopyIcon } from '../../icons/copy';
import { IconButton } from './icon-button';

const meta = preview.meta({
  title: 'components/buttons/icon-button',
  component: IconButton,
  args: {
    label: 'コピー',
    children: <CopyIcon />,
  },
});

export const Large = meta.story({
  args: {
    size: 'lg',
  },
});

export const Medium = meta.story({
  args: {
    size: 'md',
  },
});

export const Small = meta.story({
  args: {
    size: 'sm',
  },
});

export const Disabled = meta.story({
  args: {
    disabled: true,
  },
  play: async ({ canvas }) => {
    // 利用者が渡した disabled は保留と違い、ネイティブの disabled にする
    await expect(canvas.getByRole('button', { name: 'コピー' })).toBeDisabled();
  },
});

export const AriaDisabled = meta.story({
  args: {
    'aria-disabled': true,
    onClick: fn(),
  },
  play: async ({ args, canvas, userEvent }) => {
    const button = canvas.getByRole('button', { name: 'コピー' });

    await userEvent.tab();
    await expect(button).toHaveFocus();
    await expect(button).toHaveAttribute('aria-disabled', 'true');
    await expect(button).toBeEnabled();

    await userEvent.keyboard('{Enter}');
    await userEvent.click(button);
    await expect(args.onClick).not.toHaveBeenCalled();
  },
});

// 返した Promise は play が finishAction を呼ぶまで解決しない。保留のあいだを
// 好きなだけ延ばして、その間の振る舞いを見る
let finishAction = (): void => {};
const actionUntilFinished = (): Promise<void> =>
  new Promise<void>((resolve) => {
    finishAction = resolve;
  });

/**
 * `action` の保留中も、押したボタンはフォーカスを持ち続ける。押せないことは
 * `aria-disabled` で伝え、もう一度押しても `action` は走らない。
 */
export const PendingKeepsFocus = meta.story({
  args: {
    action: fn(actionUntilFinished),
  },
  play: async ({ args, canvas, userEvent }) => {
    const button = canvas.getByRole('button', { name: 'コピー' });

    try {
      await userEvent.tab();
      await userEvent.keyboard('{Enter}');

      await waitFor(() => {
        expect(button).toHaveAttribute('aria-busy', 'true');
      });
      await expect(button).toHaveAttribute('aria-disabled', 'true');
      await afterRenderingUpdate();
      await expect(button).toHaveFocus();

      await userEvent.keyboard('{Enter}');
      await userEvent.click(button);
      await expect(args.action).toHaveBeenCalledOnce();
    } finally {
      // 終わらない非同期の transition は、同じ React の後続の transition を
      // すべて待たせる。途中で落ちても後のストーリーを巻き込まないよう片付ける
      finishAction();
    }
    await waitFor(() => {
      expect(button).not.toHaveAttribute('aria-busy');
    });
    await expect(button).toHaveFocus();
  },
});

// opacity は子に継がれないので、祖先の分も掛け合わせる
const drawnOpacity = (element: Element): number => {
  let opacity = 1;
  for (
    let node: Element | null = element;
    node !== null;
    node = node.parentElement
  ) {
    opacity *= Number(getComputedStyle(node).opacity);
  }
  return opacity;
};

// スピナーはボタンの名前を変えないよう支援技術から隠すので、隠れたものも探す
const spinnerIn = (button: HTMLElement): HTMLElement | null =>
  within(button).queryByRole('status', { hidden: true });

// アイコンは aria-hidden で役割も名前も持たないので、要素で探す
const iconIn = (button: HTMLElement): SVGSVGElement => {
  const icon = button.querySelector('svg');
  if (icon === null) throw new Error('アイコンが見つからない');
  return icon;
};

const expectIdleLook = (button: HTMLElement): void => {
  expect(spinnerIn(button)).toBeNull();
  expect(drawnOpacity(iconIn(button))).toBe(1);
};

const expectPendingLook = (button: HTMLElement): void => {
  const spinner = spinnerIn(button);
  expect(spinner).not.toBeNull();
  if (spinner !== null) expect(drawnOpacity(spinner)).toBe(1);
  expect(drawnOpacity(iconIn(button))).toBe(0);
};

const sizeOf = (element: Element): { width: number; height: number } => {
  const { width, height } = element.getBoundingClientRect();
  return { width, height };
};

/**
 * すぐ終わる `action` では待ちの見た目を出さない。`aria-busy` と
 * `aria-disabled` は押してすぐ立つ。
 */
export const FastActionShowsNoPendingLook = meta.story({
  args: {
    action: fn(actionUntilFinished),
    tooltipDisabled: true,
  },
  play: async ({ canvas, userEvent }) => {
    const button = canvas.getByRole('button', { name: 'コピー' });

    try {
      await userEvent.click(button);
      await waitFor(() => {
        expect(button).toHaveAttribute('aria-busy', 'true');
      });
      await expect(button).toHaveAttribute('aria-disabled', 'true');
      expectIdleLook(button);
    } finally {
      finishAction();
    }
    await waitFor(() => {
      expect(button).not.toHaveAttribute('aria-busy');
    });
    // 見た目を出すまでの待ちを過ぎるまで見張らないと、遅れて出る見た目を見逃す
    await new Promise<void>((resolve) => {
      setTimeout(resolve, 400);
    });
    expectIdleLook(button);
  },
});

/**
 * 時間のかかる `action` では、`Button` と同じく少し待ってからアイコンの上に
 * スピナーを重ねる。大きさと名前は変わらず、押せない見た目も借りない。
 */
export const SlowActionShowsPendingLookAfterDelay = meta.story({
  args: {
    action: fn(actionUntilFinished),
    tooltipDisabled: true,
  },
  play: async ({ canvas, userEvent }) => {
    const button = canvas.getByRole('button', { name: 'コピー' });
    const idleSize = sizeOf(button);

    try {
      await userEvent.click(button);
      await waitFor(() => {
        expect(button).toHaveAttribute('aria-busy', 'true');
      });
      expectIdleLook(button);

      await waitFor(
        () => {
          expectPendingLook(button);
        },
        { timeout: 2000 },
      );
      await expect(button).toHaveAccessibleName('コピー');
      await expect(sizeOf(button)).toStrictEqual(idleSize);
    } finally {
      finishAction();
    }
    await waitFor(() => {
      expect(button).not.toHaveAttribute('aria-busy');
    });
    expectPendingLook(button);
    await waitFor(
      () => {
        expectIdleLook(button);
      },
      { timeout: 2000 },
    );
    await expect(sizeOf(button)).toStrictEqual(idleSize);
  },
});

export const SolidBase = meta.story({
  args: {
    variant: 'solid',
    color: 'base',
  },
  play: async ({ canvas }) => {
    await expect(
      getComputedStyle(canvas.getByRole('button', { name: 'コピー' }))
        .backgroundColor,
    ).toBe(tokenColor('--color-bg-base'));
  },
});

export const SolidPrimary = meta.story({
  args: {
    variant: 'solid',
    color: 'primary',
  },
});

export const SolidSecondary = meta.story({
  args: {
    variant: 'solid',
    color: 'secondary',
  },
});

/** `skeleton`（既定）は地を塗らない。`color` は `solid` の地の色を選ぶ。 */
export const SkeletonIgnoresColor = meta.story({
  args: {
    color: 'secondary',
  },
  play: async ({ canvas }) => {
    await expect(
      getComputedStyle(canvas.getByRole('button', { name: 'コピー' }))
        .backgroundColor,
    ).toBe('rgba(0, 0, 0, 0)');
  },
});

/**
 * tooltip は名前と同じ文なので、説明（`aria-describedby`）にはしない。
 * 利用者が渡した `aria-describedby` はそのまま残る。
 */
export const TooltipIsNotDescription = meta.story({
  render: () => (
    <>
      <IconButton label="コピー">
        <CopyIcon />
      </IconButton>
      <IconButton aria-describedby="copy-note" label="共有">
        <CopyIcon />
      </IconButton>
      <p id="copy-note">リンクをコピーします</p>
    </>
  ),
  play: async ({ canvas, userEvent }) => {
    const copy = canvas.getByRole('button', { name: 'コピー' });

    await userEvent.tab();
    await expect(copy).toHaveFocus();
    await expect(await screen.findByRole('tooltip')).toHaveTextContent(
      'コピー',
    );
    await expect(copy).not.toHaveAttribute('aria-describedby');
    await expect(copy).toHaveAccessibleDescription('');

    await userEvent.tab();
    await expect(
      canvas.getByRole('button', { name: '共有' }),
    ).toHaveAccessibleDescription('リンクをコピーします');
  },
});

const NativeAttributesRender = () => {
  const ref = useRef<HTMLButtonElement>(null);
  const [tagName, setTagName] = useState('');
  return (
    <>
      <IconButton
        label="コピー"
        name="action"
        onClick={() => {
          setTagName(ref.current?.tagName ?? '');
        }}
        ref={ref}
        tooltipDisabled
        value="copy"
      >
        <CopyIcon />
      </IconButton>
      <p>{tagName}</p>
    </>
  );
};

export const NativeAttributes = meta.story({
  render: () => <NativeAttributesRender />,
  play: async ({ canvas, userEvent }) => {
    const button = canvas.getByRole('button', { name: 'コピー' });
    await expect(button).toHaveAttribute('name', 'action');
    await expect(button).toHaveAttribute('value', 'copy');
    await userEvent.click(button);
    await expect(canvas.getByRole('paragraph')).toHaveTextContent('BUTTON');
  },
});

/**
 * テスト中に実際の遷移でページが閉じないようにするだけのガード。転送された
 * `onClick` は先に呼ぶので、押下の検証には影響しない。
 */
const withoutNavigation =
  (onClick: MouseEventHandler<HTMLAnchorElement> | undefined) =>
  (event: MouseEvent<HTMLAnchorElement>) => {
    onClick?.(event);
    event.preventDefault();
  };

const linkClick = fn();
const linkMouseEnter = fn();

/**
 * `href` があれば `<a>` を描く。`label` は `<a>` の名前になり、tooltip も付く。
 */
export const Link = meta.story({
  render: () => (
    <IconButton
      href="#icon-link"
      label="コピー"
      onClick={withoutNavigation(linkClick)}
      onMouseEnter={linkMouseEnter}
    >
      <CopyIcon />
    </IconButton>
  ),
  play: async ({ canvas, userEvent }) => {
    linkClick.mockClear();
    linkMouseEnter.mockClear();
    const link = canvas.getByRole('link', { name: 'コピー' });

    await expect(link).toHaveAttribute('href', '#icon-link');

    await userEvent.hover(link);

    await expect(await screen.findByRole('tooltip')).toHaveTextContent(
      'コピー',
    );
    await expect(linkMouseEnter).toHaveBeenCalled();

    await userEvent.click(link);

    await expect(linkClick).toHaveBeenCalled();
  },
});

/**
 * `openInNewTab` は新しいタブで開き、そのことを `label` の後ろに足して名前にする。
 * tooltip は `label` のまま。
 */
export const LinkInNewTab = meta.story({
  render: () => (
    <IconButton href="https://example.com" label="コピー" openInNewTab>
      <CopyIcon />
    </IconButton>
  ),
  play: async ({ canvas, userEvent }) => {
    const link = canvas.getByRole('link', {
      name: 'コピー 新しいタブで開きます',
    });

    await expect(link).toHaveAttribute('target', '_blank');
    await expect(link).toHaveAttribute('rel', 'noopener noreferrer');

    await userEvent.hover(link);

    await expect(await screen.findByRole('tooltip')).toHaveTextContent(
      'コピー',
    );
  },
});

const disabledLinkClick = fn();

export const LinkDisabled = meta.story({
  render: () => (
    <IconButton
      disabled
      href="#disabled-icon-link"
      label="コピー"
      onClick={disabledLinkClick}
      tooltipDisabled
    >
      <CopyIcon />
    </IconButton>
  ),
  play: async ({ canvas, userEvent }) => {
    disabledLinkClick.mockClear();
    const link = canvas.getByRole('link', { name: 'コピー' });

    await expect(link).toHaveAttribute('aria-disabled', 'true');
    await expect(link).toHaveStyle({ cursor: 'not-allowed' });

    await userEvent.click(link);

    await expect(disabledLinkClick).not.toHaveBeenCalled();
    await expect(window.location.hash).not.toBe('#disabled-icon-link');
  },
});

/**
 * `renderAnchor` は tooltip の配線ごと `<a>` に渡る props を受け取る。
 * 展開すれば、リンク部品にも tooltip が付く。
 */
export const RenderAnchor = meta.story({
  render: () => (
    <IconButton
      href="#render-anchor"
      label="コピー"
      renderAnchor={({ children, href, onClick, ...props }) => (
        <a
          {...props}
          data-rendered=""
          href={href}
          onClick={withoutNavigation(onClick)}
        >
          {children}
        </a>
      )}
    >
      <CopyIcon />
    </IconButton>
  ),
  play: async ({ canvas, userEvent }) => {
    const link = canvas.getByRole('link', { name: 'コピー' });

    await expect(link).toHaveAttribute('data-rendered');

    await userEvent.hover(link);

    await expect(await screen.findByRole('tooltip')).toHaveTextContent(
      'コピー',
    );
  },
});

const submitAction = fn(actionUntilFinished);

const SubmitRender: FC = () => (
  <form action={submitAction}>
    <IconButton label="送信" type="submit">
      <CopyIcon />
    </IconButton>
    <IconButton label="戻す" type="reset">
      <CopyIcon />
    </IconButton>
    <IconButton label="ほかの操作">
      <CopyIcon />
    </IconButton>
  </form>
);

/**
 * `type="submit"` なら属するフォームの送信中に保留になる。送信ボタンでない
 * IconButton は、同じフォームの中でも保留にならない。
 */
export const SubmitPending = meta.story({
  render: () => <SubmitRender />,
  play: async ({ canvas, userEvent }) => {
    const submit = canvas.getByRole('button', { name: '送信' });
    const reset = canvas.getByRole('button', { name: '戻す' });
    const other = canvas.getByRole('button', { name: 'ほかの操作' });

    await expect(submit).toHaveAttribute('type', 'submit');
    await expect(reset).toHaveAttribute('type', 'reset');
    try {
      await userEvent.click(submit);
      await waitFor(() => {
        expect(submit).toHaveAttribute('aria-busy', 'true');
      });
      await expect(reset).not.toHaveAttribute('aria-busy');
      await expect(other).not.toHaveAttribute('aria-busy');
      await expect(other).not.toHaveAttribute('aria-disabled');
    } finally {
      // 終わらない非同期の transition は、同じ React の後続の transition を
      // すべて待たせる。途中で落ちても後のストーリーを巻き込まないよう片付ける
      finishAction();
    }
    await waitFor(() => {
      expect(submit).not.toHaveAttribute('aria-busy');
    });
  },
});
