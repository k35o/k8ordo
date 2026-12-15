import type { FC, MouseEvent, MouseEventHandler } from 'react';
import { useRef, useState } from 'react';
import { expect, fn, waitFor, within } from 'storybook/test';

import preview from '../../../../.storybook/preview';
import { afterRenderingUpdate } from '../../../../.storybook/rendering';
import { tokenColor } from '../../../../.storybook/tokens';
import { CopyIcon } from '../../icons/copy';
import { Button } from './button';

const meta = preview.meta({
  title: 'components/buttons/button',
  component: Button,
  args: {
    type: 'button',
    onClick: () => {
      console.warn('clicked');
    },
  },
  render: (props) => <Button {...props}>ボタン</Button>,
});

export const Primary = meta.story();

export const Secondary = meta.story({
  args: {
    color: 'secondary',
  },
});

export const Outline = meta.story({
  args: {
    variant: 'outline',
  },
});

export const OutlineSecondary = meta.story({
  args: {
    color: 'secondary',
    variant: 'outline',
  },
});

export const Skeleton = meta.story({
  args: {
    variant: 'skeleton',
  },
});

export const Base = meta.story({
  args: {
    color: 'base',
  },
  play: async ({ canvas }) => {
    await expect(
      getComputedStyle(canvas.getByRole('button')).backgroundColor,
    ).toBe(tokenColor('--color-bg-subtle'));
  },
});

export const OutlineBase = meta.story({
  args: {
    color: 'base',
    variant: 'outline',
  },
  play: async ({ canvas }) => {
    await expect(getComputedStyle(canvas.getByRole('button')).borderColor).toBe(
      tokenColor('--color-border-base'),
    );
  },
});

export const FullWidth = meta.story({
  args: {
    width: 'full',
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
    await expect(canvas.getByRole('button')).toBeDisabled();
  },
});

export const AriaDisabled = meta.story({
  args: {
    'aria-disabled': true,
    onClick: fn(),
  },
  play: async ({ args, canvas, userEvent }) => {
    const button = canvas.getByRole('button', { name: 'ボタン' });

    await userEvent.tab();
    await expect(button).toHaveFocus();
    await expect(button).toHaveAttribute('aria-disabled', 'true');
    await expect(button).toBeEnabled();

    await userEvent.keyboard('{Enter}');
    await userEvent.click(button);
    await expect(args.onClick).not.toHaveBeenCalled();
  },
});

export const DisabledOutline = meta.story({
  args: {
    variant: 'outline',
    disabled: true,
  },
});

export const DisabledSkeleton = meta.story({
  args: {
    variant: 'skeleton',
    disabled: true,
  },
});

export const StartIcon = meta.story({
  args: {
    startIcon: <CopyIcon />,
  },
});

export const EndIcon = meta.story({
  args: {
    endIcon: <CopyIcon />,
  },
});

export const AsyncAction = meta.story({
  args: {
    action: async () => {
      await new Promise<void>((resolve) => {
        setTimeout(resolve, 1500);
      });
      console.warn('async action completed');
    },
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
    const button = canvas.getByRole('button', { name: 'ボタン' });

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

const expectIdleLook = (button: HTMLElement): void => {
  expect(spinnerIn(button)).toBeNull();
  expect(drawnOpacity(within(button).getByText('ボタン'))).toBe(1);
};

const expectPendingLook = (button: HTMLElement): void => {
  const spinner = spinnerIn(button);
  expect(spinner).not.toBeNull();
  if (spinner !== null) expect(drawnOpacity(spinner)).toBe(1);
  expect(drawnOpacity(within(button).getByText('ボタン'))).toBe(0);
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
  },
  play: async ({ canvas, userEvent }) => {
    const button = canvas.getByRole('button', { name: 'ボタン' });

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
 * 時間のかかる `action` では、少し待ってからラベルの上にスピナーを重ねる。
 * ボタンの大きさと名前は変わらず、押せない見た目も借りない。出したスピナーは
 * すぐ処理が終わってもしばらく残す。
 */
export const SlowActionShowsPendingLookAfterDelay = meta.story({
  args: {
    action: fn(actionUntilFinished),
  },
  play: async ({ canvas, userEvent }) => {
    const button = canvas.getByRole('button', { name: 'ボタン' });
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
      await expect(button).toHaveAccessibleName('ボタン');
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

const submitAction = fn(actionUntilFinished);

const SubmitRender: FC = () => (
  <form action={submitAction}>
    <input aria-label="名前" name="name" />
    <Button type="submit">送信</Button>
  </form>
);

/**
 * 送信の保留中も、押した送信ボタンはフォーカスを持ち続ける。ボタンを押し直しても、
 * 入力欄の Enter（暗黙の送信）でも、二重には送らない。
 */
export const SubmitPendingKeepsFocus = meta.story({
  render: () => <SubmitRender />,
  play: async ({ canvas, userEvent }) => {
    const button = canvas.getByRole('button', { name: '送信' });

    try {
      await userEvent.tab();
      await userEvent.tab();
      await userEvent.keyboard('{Enter}');

      await waitFor(() => {
        expect(button).toHaveAttribute('aria-busy', 'true');
      });
      await expect(button).toHaveAttribute('aria-disabled', 'true');
      await afterRenderingUpdate();
      await expect(button).toHaveFocus();

      await userEvent.keyboard('{Enter}');
      await userEvent.click(canvas.getByRole('textbox', { name: '名前' }));
      await userEvent.keyboard('{Enter}');
      await expect(submitAction).toHaveBeenCalledOnce();
    } finally {
      // 終わらない非同期の transition は、同じ React の後続の transition を
      // すべて待たせる。途中で落ちても後のストーリーを巻き込まないよう片付ける
      finishAction();
    }
    await waitFor(() => {
      expect(button).not.toHaveAttribute('aria-busy');
    });
  },
});

const NativeAttributesRender = () => {
  const ref = useRef<HTMLButtonElement>(null);
  const [tagName, setTagName] = useState('');
  return (
    <>
      <Button
        name="action"
        onClick={() => {
          setTagName(ref.current?.tagName ?? '');
        }}
        ref={ref}
        value="save"
      >
        ボタン
      </Button>
      <p>{tagName}</p>
    </>
  );
};

export const NativeAttributes = meta.story({
  render: () => <NativeAttributesRender />,
  play: async ({ canvas, userEvent }) => {
    const button = canvas.getByRole('button');
    await expect(button).toHaveAttribute('name', 'action');
    await expect(button).toHaveAttribute('value', 'save');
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

/**
 * `href` があれば `<a>` を描く。ボタンと同じ見た目で、残りの属性は `<a>` に渡る。
 */
export const Link = meta.story({
  render: () => (
    <Button
      href="#link"
      id="button-link"
      onClick={(event) => {
        linkClick();
        event.preventDefault();
      }}
    >
      リンク
    </Button>
  ),
  play: async ({ canvas, userEvent }) => {
    linkClick.mockClear();
    const link = canvas.getByRole('link', { name: 'リンク' });

    await expect(link).toHaveAttribute('href', '#link');
    await expect(link).toHaveAttribute('id', 'button-link');
    await expect(link).not.toHaveAttribute('type');
    await expect(link).not.toHaveAttribute('aria-disabled');
    // ボタンと同じクラスで、ボタンの枠線で描かれる
    await expect(link).toHaveStyle({ borderTopWidth: '2px' });

    await userEvent.click(link);

    await expect(linkClick).toHaveBeenCalledOnce();
  },
});

const disabledLinkClick = fn();

/**
 * `<a>` には `disabled` が無いので、`aria-disabled` を付け、押しても遷移させない。
 */
export const LinkDisabled = meta.story({
  render: () => (
    <Button disabled href="#disabled-link" onClick={disabledLinkClick}>
      リンク
    </Button>
  ),
  play: async ({ canvas, userEvent }) => {
    disabledLinkClick.mockClear();
    const link = canvas.getByRole('link', { name: 'リンク' });

    await expect(link).toHaveAttribute('aria-disabled', 'true');
    await expect(link).toHaveStyle({ cursor: 'not-allowed' });

    await userEvent.click(link);

    await expect(disabledLinkClick).not.toHaveBeenCalled();
    await expect(window.location.hash).not.toBe('#disabled-link');
  },
});

/**
 * `openInNewTab` は `Anchor` と同じく新しいタブで開き、`rel` で開いた先から
 * 戻れなくする。新しいタブで開くことは、隠した文言でリンクの名前に足す。
 */
export const LinkInNewTab = meta.story({
  render: () => (
    <Button href="https://example.com" openInNewTab>
      ドキュメント
    </Button>
  ),
  play: async ({ canvas }) => {
    const link = canvas.getByRole('link', {
      name: 'ドキュメント 新しいタブで開きます',
    });

    await expect(link).toHaveAttribute('target', '_blank');
    await expect(link).toHaveAttribute('rel', 'noopener noreferrer');
  },
});

const renderedClick = fn();

/**
 * `renderAnchor` は `<a>` に渡るのと同じ props を受け取る。Next.js の `Link` の
 * ようなリンク部品に、そのまま展開できる。
 */
export const RenderAnchor = meta.story({
  render: () => (
    <Button
      href="#render-anchor"
      onClick={renderedClick}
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
      variant="outline"
    >
      リンク
    </Button>
  ),
  play: async ({ canvas, userEvent }) => {
    renderedClick.mockClear();
    const link = canvas.getByRole('link', { name: 'リンク' });

    await expect(link).toHaveAttribute('data-rendered');
    await expect(link).toHaveAttribute('href', '#render-anchor');
    await expect(link).toHaveStyle({ borderTopWidth: '2px' });

    await userEvent.click(link);

    await expect(renderedClick).toHaveBeenCalledOnce();
  },
});

/**
 * `type="reset"` は属するフォームを既定値に戻す。送信ではないので、フォームの
 * 送信中も保留にならない。
 */
export const Reset = meta.story({
  render: () => (
    <form>
      <input aria-label="名前" defaultValue="初期値" name="name" />
      <Button type="reset" variant="outline">
        戻す
      </Button>
    </form>
  ),
  play: async ({ canvas, userEvent }) => {
    const input = canvas.getByRole('textbox', { name: '名前' });
    const button = canvas.getByRole('button', { name: '戻す' });

    await expect(button).toHaveAttribute('type', 'reset');
    await userEvent.clear(input);
    await userEvent.type(input, '書き換え');
    await userEvent.click(button);

    await expect(input).toHaveValue('初期値');
  },
});

const resetWhileSubmitting = fn(actionUntilFinished);

const ResetWhileSubmittingRender: FC = () => (
  <form action={resetWhileSubmitting}>
    <Button type="submit">送信</Button>
    <Button type="reset" variant="outline">
      戻す
    </Button>
  </form>
);

export const ResetWhileSubmitting = meta.story({
  render: () => <ResetWhileSubmittingRender />,
  play: async ({ canvas, userEvent }) => {
    const submit = canvas.getByRole('button', { name: '送信' });
    const reset = canvas.getByRole('button', { name: '戻す' });

    try {
      await userEvent.click(submit);
      await waitFor(() => {
        expect(submit).toHaveAttribute('aria-busy', 'true');
      });
      await expect(reset).not.toHaveAttribute('aria-busy');
      await expect(reset).not.toHaveAttribute('aria-disabled');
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

/**
 * スケルトンは、押された状態（`aria-pressed`）と今のページ（`aria-current`）を
 * 文字色で示す。状態は ARIA の属性で渡し、見た目はそこから作る。塗りと枠線は
 * 押した状態の見た目を持たず、呼び出し側が `variant` と `color` で選ぶ。
 */
export const Pressed = meta.story({
  render: () => (
    <>
      <Button aria-pressed variant="skeleton">
        押した状態
      </Button>
      <Button aria-pressed={false} variant="skeleton">
        押していない
      </Button>
      <Button aria-current="page" href="#current" variant="skeleton">
        今のページ
      </Button>
      <Button aria-current="false" href="#other" variant="skeleton">
        他のページ
      </Button>
      <Button aria-pressed variant="solid">
        塗りの押した状態
      </Button>
      <Button aria-pressed variant="outline">
        枠線の押した状態
      </Button>
    </>
  ),
  play: async ({ canvas }) => {
    const info = tokenColor('--color-fg-info');
    const mute = tokenColor('--color-fg-mute');
    const primary = tokenColor('--color-primary-fg');

    await expect(
      getComputedStyle(canvas.getByRole('button', { name: '押した状態' }))
        .color,
    ).toBe(info);
    await expect(
      getComputedStyle(canvas.getByRole('button', { name: '押していない' }))
        .color,
    ).toBe(mute);
    await expect(
      getComputedStyle(canvas.getByRole('link', { name: '今のページ' })).color,
    ).toBe(info);
    await expect(
      getComputedStyle(canvas.getByRole('link', { name: '他のページ' })).color,
    ).toBe(mute);
    await expect(
      getComputedStyle(canvas.getByRole('button', { name: '塗りの押した状態' }))
        .color,
    ).toBe(primary);
    await expect(
      getComputedStyle(canvas.getByRole('button', { name: '枠線の押した状態' }))
        .color,
    ).toBe(primary);
  },
});
