import { useState } from 'react';
import { expect, fn, waitFor } from 'storybook/test';

import { Tree } from '.';
import type { TreeItem } from '.';
import {
  changeUntilFinished,
  finishChange,
} from '../../../../.storybook/pending-change';
import preview from '../../../../.storybook/preview';

import styles from './tree.stories.module.css';

const meta = preview.meta({
  title: 'components/data-display/tree',
  component: Tree,
  parameters: {
    layout: 'padded',
  },
});

const FILES: TreeItem[] = [
  {
    id: 'src',
    label: 'src',
    children: [
      {
        id: 'components',
        label: 'components',
        children: [
          { id: 'button', label: 'button.tsx' },
          { id: 'card', label: 'card.tsx' },
        ],
      },
      { id: 'index', label: 'index.ts' },
    ],
  },
  { id: 'package', label: 'package.json' },
  { id: 'readme', label: 'README.md' },
];

const item =
  (canvas: { getByRole: (...args: never[]) => HTMLElement }) =>
  (name: string) =>
    (canvas.getByRole as (role: string, options: object) => HTMLElement)(
      'treeitem',
      { name },
    );

export const Keyboard = meta.story({
  args: {
    items: FILES,
    label: 'ファイル',
  },
  play: async ({ canvas, userEvent }) => {
    const byName = item(canvas);
    await expect(
      canvas.getByRole('tree', { name: 'ファイル' }),
    ).toBeInTheDocument();

    // Tab で最初の項目に入る（roving tabindex）
    await userEvent.tab();
    await expect(byName('src')).toHaveFocus();
    await expect(byName('src')).toHaveAttribute('aria-expanded', 'false');

    // 右: 閉じた枝を開く → もう一度で最初の子へ
    await userEvent.keyboard('{ArrowRight}');
    await expect(byName('src')).toHaveAttribute('aria-expanded', 'true');
    await userEvent.keyboard('{ArrowRight}');
    await expect(byName('components')).toHaveFocus();
    // 項目は入れ子にせず並べるので、階層と兄弟の中の位置は属性で伝える
    await expect(byName('components')).toHaveAttribute('aria-level', '2');
    await expect(byName('components')).toHaveAttribute('aria-posinset', '1');
    await expect(byName('components')).toHaveAttribute('aria-setsize', '2');

    // 下: 見えている次の項目へ（閉じた枝の中は飛ばす）
    await userEvent.keyboard('{ArrowDown}');
    await expect(byName('index.ts')).toHaveFocus();

    // 左: 子から親へ → 開いた親を閉じる
    await userEvent.keyboard('{ArrowLeft}');
    await expect(byName('src')).toHaveFocus();
    await userEvent.keyboard('{ArrowLeft}');
    await expect(byName('src')).toHaveAttribute('aria-expanded', 'false');

    // End と Home
    await userEvent.keyboard('{End}');
    await expect(byName('README.md')).toHaveFocus();
    await userEvent.keyboard('{Home}');
    await expect(byName('src')).toHaveFocus();

    // 先頭の文字で、次にその文字で始まる項目へ
    await userEvent.keyboard('p');
    await expect(byName('package.json')).toHaveFocus();

    // Enter で選ぶ
    await userEvent.keyboard('{Enter}');
    await expect(byName('package.json')).toHaveAttribute(
      'aria-selected',
      'true',
    );
    await expect(byName('src')).toHaveAttribute('aria-selected', 'false');
  },
});

const change = fn();

export const ClickToSelectAndToggle = meta.story({
  args: {
    items: FILES,
    label: 'ファイル',
    changeAction: change,
  },
  play: async ({ canvas, userEvent }) => {
    const byName = item(canvas);

    await userEvent.click(canvas.getByText('src'));
    await expect(byName('src')).toHaveAttribute('aria-expanded', 'true');
    await expect(change).toHaveBeenLastCalledWith('src');

    await userEvent.click(canvas.getByText('index.ts'));
    await expect(change).toHaveBeenLastCalledWith('index');
    // 子のクリックは親まで泡立たないので、親は閉じない
    await expect(byName('src')).toHaveAttribute('aria-expanded', 'true');
    await expect(byName('index.ts')).toHaveFocus();
  },
});

/**
 * `changeAction` が返した Promise を待つ間、選んだ項目を見せ、ツリーは
 * `aria-busy` を立てて、ほかの項目を押されても選び直さない。
 */
export const ChangeActionPending = meta.story({
  args: {
    items: FILES,
    label: 'ファイル',
    changeAction: fn(changeUntilFinished),
  },
  play: async ({ args, canvas, userEvent }) => {
    const tree = canvas.getByRole('tree', { name: 'ファイル' });
    const byName = item(canvas);

    try {
      await userEvent.click(canvas.getByText('src'));
      await waitFor(async () => {
        await expect(tree).toHaveAttribute('aria-busy', 'true');
      });
      await expect(byName('src')).toHaveAttribute('aria-selected', 'true');

      await userEvent.click(canvas.getByText('index.ts'));
      await expect(byName('src')).toHaveAttribute('aria-selected', 'true');
      await expect(args.changeAction).toHaveBeenCalledOnce();
      await expect(args.changeAction).toHaveBeenCalledWith('src');
    } finally {
      finishChange();
    }
    await waitFor(async () => {
      await expect(tree).not.toHaveAttribute('aria-busy');
    });
  },
});

const ControlledTree = () => {
  const [expandedIds, setExpandedIds] = useState<readonly string[]>([
    'src',
    'components',
  ]);
  const [selectedId, setSelectedId] = useState('card');
  return (
    <div className={styles.controlled}>
      <Tree
        expandedIds={expandedIds}
        items={FILES}
        label="ファイル"
        changeAction={setSelectedId}
        onExpandedIdsChange={setExpandedIds}
        selectedId={selectedId}
      />
      <p>選択中: {selectedId}</p>
    </div>
  );
};

// 開いている枝と選択は外から渡せる。Tab で入るのは選ばれている項目
export const Controlled = meta.story({
  render: () => <ControlledTree />,
  play: async ({ canvas, userEvent }) => {
    const byName = item(canvas);

    await expect(byName('card.tsx')).toHaveAttribute('aria-selected', 'true');
    await userEvent.tab();
    await expect(byName('card.tsx')).toHaveFocus();

    await userEvent.keyboard('{ArrowUp}{Enter}');
    await waitFor(async () => {
      await expect(canvas.getByText('選択中: button')).toBeInTheDocument();
    });
  },
});

const UnselectedTree = () => {
  const [selectedId, setSelectedId] = useState('');
  return (
    <div className={styles.controlled}>
      <Tree
        items={FILES}
        label="ファイル"
        changeAction={setSelectedId}
        selectedId={selectedId}
      />
      <p>選択中: {selectedId === '' ? 'なし' : selectedId}</p>
    </div>
  );
};

export const Unselected = meta.story({
  render: () => <UnselectedTree />,
  play: async ({ canvas, userEvent }) => {
    const byName = item(canvas);

    for (const treeItem of canvas.getAllByRole('treeitem')) {
      await expect(treeItem).toHaveAttribute('aria-selected', 'false');
    }
    await userEvent.tab();
    await expect(byName('src')).toHaveFocus();

    await userEvent.keyboard('{Enter}');
    await waitFor(async () => {
      await expect(canvas.getByText('選択中: src')).toBeInTheDocument();
    });
    await expect(byName('src')).toHaveAttribute('aria-selected', 'true');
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
 * 動きを減らす設定では、開いた項目の矢印は回らずに向きだけを変える。
 * テストは `prefers-reduced-motion: reduce` で走る。
 */
export const ReducedMotion = meta.story({
  args: {
    items: FILES,
    label: 'ファイル',
  },
  play: async ({ canvas, userEvent }) => {
    const src = item(canvas)('src');
    const chevron = src.querySelector('svg')?.parentElement;
    if (chevron === undefined || chevron === null) {
      throw new Error('矢印が見つからない');
    }

    await userEvent.click(canvas.getByText('src'));
    await expect(motionsIn(src)).toHaveLength(0);
    await expect(getComputedStyle(chevron).rotate).toBe('90deg');
  },
});

// 縦書きでは項目が右から左へ並ぶので、左が次、下が開く
export const Vertical = meta.story({
  parameters: {
    writingMode: 'vertical',
  },
  args: {
    items: FILES,
    label: 'ファイル',
  },
  play: async ({ canvas, userEvent }) => {
    const byName = item(canvas);

    await userEvent.tab();
    await userEvent.keyboard('{ArrowDown}');
    await expect(byName('src')).toHaveAttribute('aria-expanded', 'true');
    await userEvent.keyboard('{ArrowLeft}');
    await expect(byName('components')).toHaveFocus();
  },
});

// 右から左へ書く中では階層が左へ下がるので、左が開き、閉じた印も左を指す
export const RightToLeft = meta.story({
  args: {
    items: FILES,
    label: 'ファイル',
  },
  render: (args) => (
    <div dir="rtl">
      <Tree {...args} />
    </div>
  ),
  play: async ({ canvas, userEvent }) => {
    const byName = item(canvas);
    const src = byName('src');
    // 印の先は右を向いた絵なので、返しと回転を右向きの 1 点に当てて読む
    const pointing = () => {
      const chevron = src.querySelector('[aria-hidden]');
      const { scale, rotate } = getComputedStyle(chevron ?? src);
      return new DOMMatrix()
        .rotate(Number.parseFloat(rotate) || 0)
        .scale(...(scale === 'none' ? [1] : scale.split(' ').map(Number)))
        .transformPoint({ x: 1, y: 0 });
    };
    await expect(pointing().x).toBeCloseTo(-1);

    await userEvent.tab();
    await userEvent.keyboard('{ArrowLeft}');
    await expect(src).toHaveAttribute('aria-expanded', 'true');
    await expect(pointing().y).toBeCloseTo(1);

    await userEvent.keyboard('{ArrowLeft}');
    await expect(byName('components')).toHaveFocus();
    await userEvent.keyboard('{ArrowRight}{ArrowRight}');
    await expect(src).toHaveAttribute('aria-expanded', 'false');
  },
});

// rtl のページに置いた ltr の木は、キーも印も左から右のまま
export const LeftToRightInRightToLeft = meta.story({
  parameters: { vrt: { skip: true } },
  args: {
    items: FILES,
    label: 'ファイル',
  },
  render: (args) => (
    <div dir="rtl">
      <div dir="ltr">
        <Tree {...args} />
      </div>
    </div>
  ),
  play: async ({ canvas, userEvent }) => {
    const src = item(canvas)('src');
    const chevron = src.querySelector('[aria-hidden]') ?? src;
    await expect(getComputedStyle(chevron).scale).toBe('none');

    await userEvent.tab();
    await userEvent.keyboard('{ArrowRight}');
    await expect(src).toHaveAttribute('aria-expanded', 'true');
    await waitFor(() => {
      expect(getComputedStyle(chevron).rotate).toBe('90deg');
    });
  },
});

// 項目が左から右へ並ぶ縦書きでは、右が次になる
export const VerticalLeftToRight = meta.story({
  parameters: { vrt: { skip: true } },
  args: {
    items: FILES,
    label: 'ファイル',
  },
  render: (args) => (
    <div style={{ writingMode: 'vertical-lr' }}>
      <Tree {...args} />
    </div>
  ),
  play: async ({ canvas, userEvent }) => {
    const byName = item(canvas);

    await userEvent.tab();
    await userEvent.keyboard('{ArrowDown}');
    await expect(byName('src')).toHaveAttribute('aria-expanded', 'true');
    await userEvent.keyboard('{ArrowRight}');
    await expect(byName('components')).toHaveFocus();
    await userEvent.keyboard('{ArrowLeft}');
    await expect(byName('src')).toHaveFocus();
  },
});
