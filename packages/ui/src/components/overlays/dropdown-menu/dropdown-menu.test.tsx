import { beforeEach, describe, expect, it } from 'vite-plus/test';
import { render } from 'vitest-browser-react';
import { page, userEvent } from 'vitest/browser';

import { DropdownMenu } from '.';

import '../../../styles/index.css';

const Menu = () => (
  <DropdownMenu.Root>
    <DropdownMenu.Trigger label="操作" />
    <DropdownMenu.Content>
      <DropdownMenu.Item label="編集" onAction={() => {}} />
      <DropdownMenu.Item label="複製" onAction={() => {}} />
      <DropdownMenu.SubMenu label="共有">
        <DropdownMenu.Item label="リンクをコピー" onAction={() => {}} />
        <DropdownMenu.Item label="メールで送る" onAction={() => {}} />
      </DropdownMenu.SubMenu>
      <DropdownMenu.Item label="削除" onAction={() => {}} />
    </DropdownMenu.Content>
  </DropdownMenu.Root>
);

const item = (name: string) => page.getByRole('menuitem', { name });

const openByKeyboard = async () => {
  page.getByRole('button', { name: '操作' }).element().focus();
  await userEvent.keyboard('{Enter}');
  await expect.element(item('編集')).toHaveFocus();
};

const highlight = () => {
  const probe = document.createElement('div');
  probe.style.backgroundColor = 'var(--color-bg-subtle)';
  document.body.append(probe);
  const { backgroundColor } = getComputedStyle(probe);
  probe.remove();
  return backgroundColor;
};

// 地の色の切り替えは transition で動くので、止まってから読む
const highlightedNames = async () => {
  const items = [
    ...document.querySelectorAll<HTMLElement>(
      '[role="menu"] > [role="menuitem"]',
    ),
  ].filter((element) => element.checkVisibility());
  await Promise.all(
    items.flatMap((element) =>
      element.getAnimations().map(async (animation) => animation.finished),
    ),
  );
  const color = highlight();
  return items
    .filter((element) => getComputedStyle(element).backgroundColor === color)
    .map((element) => element.textContent);
};

// ストーリーの play のポインタは合成のイベントで、:hover も付かず、ポインタの
// 移動の順も本物と違うので、本物のマウスで確かめる
describe('DropdownMenu のマウスとキーボード', () => {
  it('マウスを動かして指した項目がアクティブになり、矢印キーはそこから進む', async () => {
    await render(<Menu />);
    await openByKeyboard();

    await userEvent.hover(item('複製'));
    await expect.element(item('複製')).toHaveFocus();

    await userEvent.keyboard('{ArrowDown}');
    await expect.element(item('共有')).toHaveFocus();
  });

  it('止まったポインタの下から矢印キーで離れると、強調は移った先の 1 つだけになる', async () => {
    await render(<Menu />);
    await openByKeyboard();
    await userEvent.hover(item('複製'));
    await expect.element(item('複製')).toHaveFocus();

    await userEvent.keyboard('{ArrowUp}');

    await expect.element(item('編集')).toHaveFocus();
    await expect.poll(highlightedNames).toStrictEqual(['編集']);
  });

  it('マウスで開いて指した項目も、強調されるのはその 1 つだけ', async () => {
    await render(<Menu />);
    await userEvent.click(page.getByRole('button', { name: '操作' }));
    await expect.element(item('編集')).toHaveFocus();

    await userEvent.hover(item('削除'));

    await expect.element(item('削除')).toHaveFocus();
    await expect.poll(highlightedNames).toStrictEqual(['削除']);
  });

  it('サブメニューのトリガーを指すとアクティブになり、ArrowRight で中の先頭へ入る', async () => {
    await render(<Menu />);
    await openByKeyboard();

    await userEvent.hover(item('共有'));
    await expect.element(item('共有')).toHaveFocus();
    await expect.element(item('リンクをコピー')).toBeVisible();

    await userEvent.keyboard('{ArrowRight}');
    await expect.element(item('リンクをコピー')).toHaveFocus();
  });

  it('指して開いたサブメニューは、矢印キーで隣の項目へ移ると閉じる', async () => {
    await render(<Menu />);
    await openByKeyboard();
    await userEvent.hover(item('共有'));
    await expect.element(item('リンクをコピー')).toBeVisible();

    await userEvent.keyboard('{ArrowDown}');

    await expect.element(item('削除')).toHaveFocus();
    await expect.element(item('リンクをコピー')).not.toBeInTheDocument();
    await expect.poll(highlightedNames).toStrictEqual(['削除']);
  });
});

type Point = { x: number; y: number };

const centerOf = (element: Element): Point => {
  const rect = element.getBoundingClientRect();
  return { x: rect.left + rect.width / 2, y: rect.top + rect.height / 2 };
};

// Playwright の mouse.move の steps と同じく、途中の点を 1 つずつ踏んで動かす。
// 1 回の hover は 1 点へ跳ぶので、間にある項目にはポインタが届かない。
// 三角形が上に重なる項目を指すので、当たり判定の確かめ（force）は外す。
// position はルート要素の角から測る。文書ごと縦書きにすると、ルート要素は
// 画面の右に寄るので、画面の座標から引く
const moveMouse = async (from: Point, to: Point, steps: number) => {
  const root = document.documentElement.getBoundingClientRect();
  for (let step = 1; step <= steps; step += 1) {
    await userEvent.hover(page.elementLocator(document.documentElement), {
      force: true,
      position: {
        x: from.x + ((to.x - from.x) * step) / steps - root.left,
        y: from.y + ((to.y - from.y) * step) / steps - root.top,
      },
    });
  }
};

const contains = (rect: DOMRect, point: Point) =>
  point.x > rect.left &&
  point.x < rect.right &&
  point.y > rect.top &&
  point.y < rect.bottom;

const FLOWS = [
  {
    name: '横書き',
    dir: 'ltr',
    vertical: false,
    startOf: ({ left, top, height }: DOMRect): Point => ({
      x: left + 12,
      y: top + height / 2,
    }),
  },
  {
    name: '右から左',
    dir: 'rtl',
    vertical: false,
    startOf: ({ right, top, height }: DOMRect): Point => ({
      x: right - 12,
      y: top + height / 2,
    }),
  },
  {
    name: '縦書き',
    dir: 'ltr',
    vertical: true,
    startOf: ({ left, width, top }: DOMRect): Point => ({
      x: left + width / 2,
      y: top + 12,
    }),
  },
] as const;

describe.each(FLOWS)(
  'サブメニューへ向かう斜めの移動（safe triangle）: $name',
  ({ dir, vertical, startOf }) => {
    // Firefox は、文書の一部だけを右から左や縦書きにすると、アンカーの位置を
    // ずらす。文書ごと切り替える
    beforeEach(() => {
      const root = document.documentElement;
      const previous = root.dir;
      root.dir = dir;
      root.classList.toggle('writing-v', vertical);
      return () => {
        root.dir = previous;
        root.classList.remove('writing-v');
      };
    });

    const startPointOf = (name: string) =>
      startOf(item(name).element().getBoundingClientRect());

    // 三角形はトリガーの上でポインタが動いたときに描かれるので、止まる前に
    // 少し動かす
    const restOnShareTrigger = async (): Promise<Point> => {
      await openByKeyboard();
      const trigger = item('共有').element();
      await userEvent.hover(trigger);
      await expect.element(item('リンクをコピー')).toBeVisible();
      const rest = startPointOf('共有');
      await moveMouse(centerOf(trigger), rest, 4);
      return rest;
    };

    it('開いたサブメニューへ斜めに動かすと、途中で横切った項目は指されず、サブメニューは開いたまま', async () => {
      await render(<Menu />);
      const rest = await restOnShareTrigger();
      const passed = item('削除').element();
      const focused: string[] = [];
      passed.addEventListener('focus', () => {
        focused.push('削除');
      });
      const target = startPointOf('メールで送る');
      const crossing = {
        x: rest.x + (target.x - rest.x) * 0.75,
        y: rest.y + (target.y - rest.y) * 0.75,
      };
      expect(contains(passed.getBoundingClientRect(), crossing)).toBe(true);

      await moveMouse(rest, target, 12);

      await expect.element(item('メールで送る')).toHaveFocus();
      expect(focused).toStrictEqual([]);
    });

    it('トリガーから隣の項目へまっすぐ動かすと、その項目が指されてサブメニューは閉じる', async () => {
      await render(<Menu />);
      const rest = await restOnShareTrigger();

      await moveMouse(rest, startPointOf('削除'), 6);

      await expect.element(item('削除')).toHaveFocus();
      await expect.element(item('メールで送る')).not.toBeInTheDocument();
    });
  },
);

const LONG_LABELS = Array.from(
  { length: 40 },
  (_, index) => `項目 ${String(index + 1)}`,
);

const LongMenu = ({ triggerOffset }: { triggerOffset: string }) => (
  <div style={{ paddingBlockStart: triggerOffset }}>
    <DropdownMenu.Root>
      <DropdownMenu.Trigger label="操作" />
      <DropdownMenu.Content>
        {LONG_LABELS.map((label) => (
          <DropdownMenu.Item key={label} label={label} onAction={() => {}} />
        ))}
      </DropdownMenu.Content>
    </DropdownMenu.Root>
  </div>
);

const openLongMenu = async () => {
  page.getByRole('button', { name: '操作' }).element().focus();
  await userEvent.keyboard('{Enter}');
  await expect.element(item('項目 1')).toHaveFocus();
  return page.getByRole('menu').element().getBoundingClientRect();
};

const isInside = (inner: DOMRect, outer: DOMRect) =>
  inner.top >= outer.top &&
  inner.bottom <= outer.bottom &&
  inner.left >= outer.left &&
  inner.right <= outer.right;

const viewportRect = () =>
  new DOMRect(0, 0, window.innerWidth, window.innerHeight);

// パネルの中に見えていて、画面からもはみ出していない
const isShownIn = (name: string, menu: DOMRect) => {
  const rect = item(name).element().getBoundingClientRect();
  return isInside(rect, menu) && isInside(rect, viewportRect());
};

describe('画面に収まらない長さのメニュー', () => {
  it('画面に収まる大きさで開き、末尾の項目へは中をスクロールして届く', async () => {
    await render(<LongMenu triggerOffset="0px" />);
    const menu = await openLongMenu();

    expect(isInside(menu, viewportRect())).toBe(true);

    await userEvent.keyboard('{End}');
    await expect.element(item('項目 40')).toHaveFocus();
    expect(isShownIn('項目 40', menu)).toBe(true);
  });

  it('トリガーが画面の下寄りにあると、広い上側に収めて開く', async () => {
    await render(<LongMenu triggerOffset="calc(100dvh - 120px)" />);
    const menu = await openLongMenu();
    const trigger = page
      .getByRole('button', { name: '操作' })
      .element()
      .getBoundingClientRect();

    expect(menu.bottom).toBeLessThanOrEqual(trigger.top);
    expect(isInside(menu, viewportRect())).toBe(true);
  });

  it('下寄りのトリガーでも、下に入りきる短いメニューは下に開く', async () => {
    await render(
      <div style={{ paddingBlockStart: '60dvh' }}>
        <Menu />
      </div>,
    );
    await openByKeyboard();
    const trigger = page
      .getByRole('button', { name: '操作' })
      .element()
      .getBoundingClientRect();
    const menu = page.getByRole('menu').element().getBoundingClientRect();

    expect(menu.top).toBeGreaterThanOrEqual(trigger.bottom);
    expect(isInside(menu, viewportRect())).toBe(true);
  });

  it('止まったポインタの下を矢印キーでスクロールしても、アクティブな項目は奪われない', async () => {
    await render(<LongMenu triggerOffset="0px" />);
    const menu = await openLongMenu();
    await userEvent.hover(item('項目 3'));
    await expect.element(item('項目 3')).toHaveFocus();

    await userEvent.keyboard('{ArrowDown}'.repeat(27));

    await expect.element(item('項目 30')).toHaveFocus();
    expect(isShownIn('項目 30', menu)).toBe(true);
  });
});
