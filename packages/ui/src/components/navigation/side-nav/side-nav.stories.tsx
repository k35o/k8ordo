import { expect, fn } from 'storybook/test';

import { SideNav } from '.';
import preview from '../../../../.storybook/preview';

import styles from './side-nav.stories.module.css';

const meta = preview.meta({
  title: 'components/navigation/side-nav',
  component: SideNav.Root,
  parameters: {
    layout: 'padded',
  },
});

export const Default = meta.story({
  render: () => (
    <div className={styles.sidebar}>
      <SideNav.Root label="コンポーネント">
        <SideNav.Group title="ボタン">
          <SideNav.Link href="/button">Button</SideNav.Link>
          <SideNav.Link href="/icon-button">IconButton</SideNav.Link>
        </SideNav.Group>
        <SideNav.Group title="ナビゲーション">
          <SideNav.Link current href="/side-nav">
            SideNav
          </SideNav.Link>
          <SideNav.Link href="/tabs">Tabs</SideNav.Link>
        </SideNav.Group>
      </SideNav.Root>
    </div>
  ),
  play: async ({ canvas }) => {
    await expect(
      canvas.getByRole('navigation', { name: 'コンポーネント' }),
    ).toBeInTheDocument();
    await expect(
      canvas.getByRole('list', { name: 'ナビゲーション' }),
    ).toBeInTheDocument();
    await expect(canvas.getByRole('link', { name: 'SideNav' })).toHaveAttribute(
      'aria-current',
      'page',
    );
    await expect(
      canvas.getByRole('link', { name: 'Tabs' }),
    ).not.toHaveAttribute('aria-current');
  },
});

const navigate = fn();

// ルーターの Link に差し替えるときは、渡された束をそのまま展開する。
// 利用側が渡した onClick も束に入っている
export const RenderAnchor = meta.story({
  render: () => (
    <div className={styles.sidebar}>
      <SideNav.Root label="ガイド">
        <SideNav.Group title="はじめに">
          <SideNav.Link
            href="/get-started"
            onClick={navigate}
            renderAnchor={({ children, ...props }) => (
              <a {...props} data-router-link="">
                {children}
              </a>
            )}
          >
            Get Started
          </SideNav.Link>
        </SideNav.Group>
      </SideNav.Root>
    </div>
  ),
  play: async ({ canvas, userEvent }) => {
    const link = canvas.getByRole('link', { name: 'Get Started' });

    await expect(link).toHaveAttribute('data-router-link');
    await expect(link).toHaveAttribute('href', '/get-started');

    link.addEventListener('click', (event) => {
      event.preventDefault();
    });
    await userEvent.click(link);

    await expect(navigate).toHaveBeenCalledOnce();
  },
});

// 開閉できる段で木にする。今のページを含む段だけを開いておく
export const Nested = meta.story({
  render: () => (
    <div className={styles.sidebar}>
      <SideNav.Root label="UI">
        <SideNav.Group title="コンポーネント">
          <SideNav.Link href="/components">一覧</SideNav.Link>
          <SideNav.Sub title="ボタン">
            <SideNav.Link href="/button">Button</SideNav.Link>
            <SideNav.Link href="/icon-button">IconButton</SideNav.Link>
          </SideNav.Sub>
          <SideNav.Sub defaultOpen title="ナビゲーション">
            <SideNav.Link current href="/side-nav">
              SideNav
            </SideNav.Link>
            <SideNav.Link href="/tabs">Tabs</SideNav.Link>
          </SideNav.Sub>
        </SideNav.Group>
      </SideNav.Root>
    </div>
  ),
  play: async ({ canvas, userEvent }) => {
    await expect(canvas.getByRole('link', { name: 'SideNav' })).toBeVisible();
    // 閉じた段のリンクは描かれているが見えない（読み上げにも出ない）
    const button = canvas.getByRole('link', { name: 'Button', hidden: true });
    await expect(button).not.toBeVisible();

    // 段の名前を押すと開く
    await userEvent.click(canvas.getByText('ボタン'));
    await expect(button).toBeVisible();
  },
});

// 右から左の木では、閉じた段の印は左を、開いた段の印は下を向く
export const RightToLeft = meta.story({
  parameters: { vrt: { skip: true } },
  render: () => (
    <div className={styles.sidebar} dir="rtl">
      <SideNav.Root label="UI">
        <SideNav.Group title="コンポーネント">
          <SideNav.Sub title="ボタン">
            <SideNav.Link href="/button">Button</SideNav.Link>
          </SideNav.Sub>
          <SideNav.Sub defaultOpen title="ナビゲーション">
            <SideNav.Link href="/tabs">Tabs</SideNav.Link>
          </SideNav.Sub>
        </SideNav.Group>
      </SideNav.Root>
    </div>
  ),
  play: async ({ canvas }) => {
    const chevronOf = (title: string) => {
      const summary = canvas.getByText(title).closest('summary');
      const { scale, rotate } = getComputedStyle(
        summary?.querySelector('[class*="chevron"]') ?? document.body,
      );
      return { scale, rotate };
    };
    await expect(chevronOf('ボタン')).toStrictEqual({
      scale: '-1 1',
      rotate: 'none',
    });
    await expect(chevronOf('ナビゲーション')).toStrictEqual({
      scale: '-1 1',
      rotate: '-90deg',
    });
  },
});

// 回る・動く変化だけを数える。色の移り変わりは動きを減らす設定でも残す
const motionsIn = (element: Element): Animation[] =>
  element
    .getAnimations({ subtree: true })
    .filter(
      (animation) =>
        animation instanceof CSSTransition &&
        ['rotate', 'scale', 'transform', 'translate'].includes(
          animation.transitionProperty,
        ),
    );

/**
 * 動きを減らす設定では、段の矢印は回らずに向きだけを変える。テストは
 * `prefers-reduced-motion: reduce` で走る。
 */
export const ReducedMotion = meta.story({
  render: () => (
    <div className={styles.sidebar}>
      <SideNav.Root label="UI">
        <SideNav.Group title="コンポーネント">
          <SideNav.Sub title="ボタン">
            <SideNav.Link href="/button">Button</SideNav.Link>
          </SideNav.Sub>
        </SideNav.Group>
      </SideNav.Root>
    </div>
  ),
  play: async ({ canvas, userEvent }) => {
    const summary = canvas.getByText('ボタン');
    const chevron = summary.querySelector('svg')?.parentElement;
    if (chevron === undefined || chevron === null) {
      throw new Error('矢印が見つからない');
    }

    await userEvent.click(summary);
    await expect(motionsIn(summary)).toHaveLength(0);
    await expect(getComputedStyle(chevron).rotate).toBe('90deg');
  },
});
