import { useState } from 'react';
import { expect, fn, waitFor, within } from 'storybook/test';

import { DataTable } from '.';
import type { DataTableColumn, DataTableSort } from '.';
import {
  changeUntilFinished,
  finishChange,
} from '../../../../.storybook/pending-change';
import preview from '../../../../.storybook/preview';
import { afterRenderingUpdate } from '../../../../.storybook/rendering';
import { tokenColor } from '../../../../.storybook/tokens';
import { EmptyState } from '../../feedback/empty-state';
import { Badge } from '../badge';

import styles from './data-table.stories.module.css';

const meta = preview.meta({
  title: 'components/data-display/data-table',
  component: DataTable,
  parameters: {
    layout: 'padded',
  },
});

type Member = {
  id: string;
  name: string;
  role: string;
  projects: number;
};

const MEMBERS: Member[] = [
  { id: 'm1', name: '青木', role: 'デザイナー', projects: 3 },
  { id: 'm2', name: '井上', role: 'エンジニア', projects: 8 },
  { id: 'm3', name: '上田', role: 'エンジニア', projects: 5 },
];

const COLUMNS: Array<DataTableColumn<Member>> = [
  { id: 'name', header: '名前', cell: (member) => member.name, sortable: true },
  {
    id: 'role',
    header: '役割',
    cell: (member) => <Badge label={member.role} />,
  },
  {
    id: 'projects',
    header: 'プロジェクト',
    cell: (member) => member.projects,
    align: 'end',
    sortable: true,
  },
];

const collator = new Intl.Collator('ja');

// 並べ替えは呼び出し側の仕事。DataTable は渡された順に描く
const sortMembers = (
  members: readonly Member[],
  sort: DataTableSort | null,
): Member[] => {
  if (sort === null) return [...members];
  const sorted = members.toSorted((a, b) =>
    sort.columnId === 'projects'
      ? a.projects - b.projects
      : collator.compare(a.name, b.name),
  );
  return sort.direction === 'ascending' ? sorted : sorted.toReversed();
};

const Controlled = () => {
  const [sort, setSort] = useState<DataTableSort | null>(null);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [hiddenColumnIds, setHiddenColumnIds] = useState<string[]>([]);
  return (
    <DataTable
      columns={COLUMNS}
      getRowId={(member) => member.id}
      hiddenColumnIds={hiddenColumnIds}
      label="メンバー"
      onHiddenColumnIdsChange={setHiddenColumnIds}
      selectedIdsChangeAction={setSelectedIds}
      sortChangeAction={setSort}
      rows={sortMembers(MEMBERS, sort)}
      selectedIds={selectedIds}
      sort={sort}
    />
  );
};

const namesInOrder = (table: HTMLElement): string[] =>
  within(table)
    .getAllByRole('rowheader')
    .map((cell) => cell.textContent);

export const Sorting = meta.story({
  render: () => <Controlled />,
  play: async ({ canvas, userEvent }) => {
    const table = canvas.getByRole('table', { name: 'メンバー' });
    const header = canvas.getByRole('columnheader', { name: 'プロジェクト' });

    await expect(header).toHaveAttribute('aria-sort', 'none');
    await expect(namesInOrder(table)).toStrictEqual(['青木', '井上', '上田']);

    // 押すたびに 昇順 → 降順 → 並べ替えなし と巡る
    await userEvent.click(canvas.getByRole('button', { name: 'プロジェクト' }));
    await expect(header).toHaveAttribute('aria-sort', 'ascending');
    // 行は sortChangeAction が更新した state で並べ直すので、transition の後に入れ替わる
    await waitFor(async () => {
      await expect(namesInOrder(table)).toStrictEqual(['青木', '上田', '井上']);
    });

    await userEvent.click(canvas.getByRole('button', { name: 'プロジェクト' }));
    await expect(header).toHaveAttribute('aria-sort', 'descending');
    await waitFor(async () => {
      await expect(namesInOrder(table)).toStrictEqual(['井上', '上田', '青木']);
    });

    await userEvent.click(canvas.getByRole('button', { name: 'プロジェクト' }));
    await expect(header).toHaveAttribute('aria-sort', 'none');

    // 並べ替えられない列には aria-sort もボタンも無い
    await expect(
      canvas.getByRole('columnheader', { name: '役割' }),
    ).not.toHaveAttribute('aria-sort');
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

// 印は aria-hidden で役割も名前も持たないので、要素で探す
const sortIndicatorIn = (button: HTMLElement): HTMLElement => {
  const indicator = button.querySelector<HTMLElement>('[aria-hidden="true"]');
  if (indicator === null) throw new Error('並べ替えの印が見つからない');
  return indicator;
};

/**
 * 並べ替えられる列は、並べ替える前から薄い印で示す。ホバーできないタッチや
 * キーボードでも、どの列を並べ替えられるかが分かる。並べ替えていない印は
 * 昇順の印と形を変え、並べ替えた列は見出しの色で描く。
 */
export const SortableColumnsShowIndicator = meta.story({
  render: () => <Controlled />,
  play: async ({ canvas, userEvent }) => {
    const button = canvas.getByRole('button', { name: 'プロジェクト' });
    const indicator = sortIndicatorIn(button);
    const unsortedGlyph = indicator.innerHTML;

    await expect(drawnOpacity(indicator)).toBe(1);
    await expect(getComputedStyle(indicator).color).toBe(
      tokenColor('--color-fg-subtle'),
    );

    await userEvent.click(button);
    await expect(
      canvas.getByRole('columnheader', { name: 'プロジェクト' }),
    ).toHaveAttribute('aria-sort', 'ascending');
    await Promise.all(
      indicator.getAnimations().map(async (animation) => animation.finished),
    );
    await expect(indicator.innerHTML).not.toBe(unsortedGlyph);
    await expect(getComputedStyle(indicator).color).toBe(
      getComputedStyle(button).color,
    );
  },
});

// 数の列（末尾にそろえた列）は数字を等幅で描き、桁を縦にそろえる
export const NumbersLineUp = meta.story({
  render: () => <Controlled />,
  play: async ({ canvas }) => {
    await expect(
      getComputedStyle(canvas.getByRole('cell', { name: '8' }))
        .fontVariantNumeric,
    ).toBe('tabular-nums');
  },
});

export const Selection = meta.story({
  render: () => <Controlled />,
  play: async ({ canvas, userEvent }) => {
    const all = canvas.getByRole('checkbox', { name: 'すべての行を選択' });
    const inoue = canvas.getByRole('checkbox', { name: '行を選択 井上' });

    await userEvent.click(inoue);
    await expect(inoue).toBeChecked();
    // 一部だけ選ぶと、見出しのチェックボックスは途中の状態になる
    await expect(all).toBePartiallyChecked();

    await userEvent.click(all);
    await expect(
      canvas
        .getAllByRole('checkbox', { name: /^行を選択/u })
        .every((box) => (box as HTMLInputElement).checked),
    ).toBe(true);
    await expect(all).toBeChecked();

    await userEvent.click(all);
    await expect(inoue).not.toBeChecked();
  },
});

const pendingSelection = fn(changeUntilFinished);

const PendingSelection = () => {
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  return (
    <DataTable
      columns={COLUMNS}
      getRowId={(member) => member.id}
      label="メンバー"
      rows={MEMBERS}
      selectedIds={selectedIds}
      selectedIdsChangeAction={async (ids) => {
        await pendingSelection(ids);
        setSelectedIds(ids);
      }}
    />
  );
};

/**
 * `selectedIdsChangeAction` が返した Promise を待つ間、付けた印を見せ、表は
 * `aria-busy` を立てて、ほかの行の箱は押されても何もしない。
 */
export const SelectionPending = meta.story({
  render: () => <PendingSelection />,
  play: async ({ canvas, userEvent }) => {
    pendingSelection.mockClear();
    const table = canvas.getByRole('table', { name: 'メンバー' });
    const inoue = canvas.getByRole('checkbox', { name: '行を選択 井上' });
    const aoki = canvas.getByRole('checkbox', { name: '行を選択 青木' });

    try {
      await userEvent.click(inoue);
      await waitFor(async () => {
        await expect(table).toHaveAttribute('aria-busy', 'true');
      });
      await expect(inoue).toBeChecked();
      await expect(aoki).toHaveAttribute('aria-disabled', 'true');

      await userEvent.click(aoki);
      await expect(aoki).not.toBeChecked();
      await expect(pendingSelection).toHaveBeenCalledOnce();
      await expect(pendingSelection).toHaveBeenCalledWith(['m2']);
    } finally {
      finishChange();
    }
    await waitFor(async () => {
      await expect(table).not.toHaveAttribute('aria-busy');
    });
    await expect(inoue).toBeChecked();
  },
});

export const ColumnVisibility = meta.story({
  render: () => <Controlled />,
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole('button', { name: '表示する列' }));
    const dialog = await canvas.findByRole('dialog', { name: '表示する列' });

    await userEvent.click(
      within(dialog).getByRole('checkbox', { name: '役割' }),
    );

    await waitFor(() => {
      expect(
        canvas.queryByRole('columnheader', { name: '役割' }),
      ).not.toBeInTheDocument();
    });
    await expect(
      canvas.getByRole('columnheader', { name: '名前' }),
    ).toBeInTheDocument();
  },
});

export const Empty = meta.story({
  render: () => (
    <DataTable
      columns={COLUMNS}
      emptyState={<EmptyState title="メンバーがいません" />}
      getRowId={(member) => member.id}
      label="メンバー"
      selectedIdsChangeAction={() => undefined}
      rows={[]}
      selectedIds={[]}
    />
  ),
  play: async ({ canvas }) => {
    await expect(canvas.getByText('メンバーがいません')).toBeInTheDocument();
    await expect(canvas.getByRole('cell')).toHaveAttribute('colspan', '4');
    await expect(
      canvas.getByRole('checkbox', { name: 'すべての行を選択' }),
    ).toBeDisabled();
  },
});

// 状態を渡さなければ、並べ替えも選択も列の切り替えも出ない
export const Plain = meta.story({
  render: () => (
    <DataTable
      columns={COLUMNS}
      getRowId={(member) => member.id}
      label="メンバー"
      rows={MEMBERS}
    />
  ),
  play: async ({ canvas }) => {
    await expect(canvas.queryByRole('checkbox')).not.toBeInTheDocument();
    await expect(canvas.queryByRole('button')).not.toBeInTheDocument();
  },
});

const MANY_MEMBERS: Member[] = Array.from({ length: 30 }, (_, index) => ({
  id: `n${String(index + 1)}`,
  name: `メンバー ${String(index + 1)}`,
  role: index % 3 === 0 ? 'デザイナー' : 'エンジニア',
  projects: (index * 7) % 11,
}));

const ManyMembers = () => {
  const [sort, setSort] = useState<DataTableSort | null>(null);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [hiddenColumnIds, setHiddenColumnIds] = useState<string[]>([]);
  return (
    <DataTable
      columns={COLUMNS}
      getRowId={(member) => member.id}
      hiddenColumnIds={hiddenColumnIds}
      label="メンバー"
      onHiddenColumnIdsChange={setHiddenColumnIds}
      selectedIdsChangeAction={setSelectedIds}
      sortChangeAction={setSort}
      rows={sortMembers(MANY_MEMBERS, sort)}
      selectedIds={selectedIds}
      sort={sort}
    />
  );
};

/**
 * 見出しの行は表を囲むスクロールの上端に残り、その下を流れる行のチェック
 * ボックスより手前に描かれ、張り付いたまま並べ替えを受け付ける。表の上の
 * 「表示する列」のボタンは残らない。
 */
export const StickyHeader = meta.story({
  render: () => (
    <section
      aria-label="表を囲むスクロール"
      className={styles.scroller}
      // oxlint-disable-next-line eslint-plugin-jsx-a11y/no-noninteractive-tabindex -- キーボードでもスクロールできるようにする
      tabIndex={0}
    >
      <ManyMembers />
    </section>
  ),
  play: async ({ canvas, userEvent }) => {
    const scroller = canvas.getByRole('region', { name: '表を囲むスクロール' });
    const scrollportTop =
      scroller.getBoundingClientRect().top + scroller.clientTop;
    const header = canvas
      .getByRole('checkbox', { name: 'すべての行を選択' })
      .closest('th');
    const rowBox = canvas
      .getByRole('checkbox', { name: '行を選択 メンバー 10' })
      .closest('label');
    if (header === null || rowBox === null) {
      throw new Error('チェックボックスの見出しか行の箱が見つからない');
    }
    const headerHeight = header.getBoundingClientRect().height;
    const rowBoxRect = rowBox.getBoundingClientRect();

    // 決まった量を送るだけでは、行の箱が見出しの真下に来ず重なりを確かめられない
    scroller.scrollTop =
      rowBoxRect.top + rowBoxRect.height / 2 - scrollportTop - headerHeight / 2;
    await afterRenderingUpdate();

    await expect(
      header.getBoundingClientRect().top - scrollportTop,
    ).toBeCloseTo(0, 0);
    const { left, top, width, height } = rowBox.getBoundingClientRect();
    await expect(
      header.contains(
        document.elementFromPoint(left + width / 2, top + height / 2),
      ),
    ).toBe(true);
    await expect(
      canvas.getByRole('button', { name: '表示する列' }).getBoundingClientRect()
        .bottom,
    ).toBeLessThan(scrollportTop);

    await userEvent.click(canvas.getByRole('button', { name: 'プロジェクト' }));
    await expect(
      canvas.getByRole('columnheader', { name: 'プロジェクト' }),
    ).toHaveAttribute('aria-sort', 'ascending');
  },
});
