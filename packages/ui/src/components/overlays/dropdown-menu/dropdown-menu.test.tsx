import { describe, expect, it } from 'vite-plus/test';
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
// 三角形が上に重なる項目を指すので、当たり判定の確かめ（force）は外す
const moveMouse = async (from: Point, to: Point, steps: number) => {
  for (let step = 1; step <= steps; step += 1) {
    await userEvent.hover(page.elementLocator(document.documentElement), {
      force: true,
      position: {
        x: from.x + ((to.x - from.x) * step) / steps,
        y: from.y + ((to.y - from.y) * step) / steps,
      },
    });
  }
};

// サブメニューのトリガーの左寄りに止まったところから動かす。三角形は
// トリガーの上でポインタが動いたときに描かれるので、止まる前に少し動かす
const restOnShareTrigger = async (): Promise<Point> => {
  await openByKeyboard();
  const trigger = item('共有').element();
  await userEvent.hover(trigger);
  await expect.element(item('リンクをコピー')).toBeVisible();
  const { left, top, height } = trigger.getBoundingClientRect();
  const rest = { x: left + 12, y: top + height / 2 };
  await moveMouse(centerOf(trigger), rest, 4);
  return rest;
};

describe('サブメニューへ向かう斜めの移動（safe triangle）', () => {
  it('開いたサブメニューへ斜めに動かすと、途中で横切った項目は指されず、サブメニューは開いたまま', async () => {
    await render(<Menu />);
    const rest = await restOnShareTrigger();
    const passed = item('削除').element();
    const focused: string[] = [];
    passed.addEventListener('focus', () => {
      focused.push('削除');
    });
    const mail = item('メールで送る').element();
    const target = {
      x: mail.getBoundingClientRect().left + 12,
      y: centerOf(mail).y,
    };
    const passedRect = passed.getBoundingClientRect();
    const crossing = {
      x: rest.x + (target.x - rest.x) * 0.75,
      y: rest.y + (target.y - rest.y) * 0.75,
    };
    expect(crossing.x).toBeGreaterThan(passedRect.left);
    expect(crossing.x).toBeLessThan(passedRect.right);
    expect(crossing.y).toBeGreaterThan(passedRect.top);
    expect(crossing.y).toBeLessThan(passedRect.bottom);

    await moveMouse(rest, target, 12);

    await expect.element(item('メールで送る')).toHaveFocus();
    expect(focused).toStrictEqual([]);
  });

  it('トリガーから真下の項目へ動かすと、その項目が指されてサブメニューは閉じる', async () => {
    await render(<Menu />);
    const rest = await restOnShareTrigger();

    await moveMouse(
      rest,
      { x: rest.x, y: centerOf(item('削除').element()).y },
      6,
    );

    await expect.element(item('削除')).toHaveFocus();
    await expect.element(item('メールで送る')).not.toBeInTheDocument();
  });
});
