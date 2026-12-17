import { clsx } from 'clsx';
import type { FC } from 'react';
import { expect } from 'storybook/test';

import preview from '../../../../.storybook/preview';
import { afterRenderingUpdate } from '../../../../.storybook/rendering';
import { Badge } from '../badge';
import { Table } from './table';

import styles from './table.stories.module.css';

const meta = preview.meta({
  title: 'components/data-display/table',
  component: Table.Root,
  parameters: {
    layout: 'padded',
  },
});

export const Default = meta.story({
  render: () => (
    <Table.Root>
      <Table.Head>
        <Table.Row>
          <Table.HeaderCell>Feature</Table.HeaderCell>
          <Table.HeaderCell>Status</Table.HeaderCell>
          <Table.HeaderCell align="end">Coverage</Table.HeaderCell>
        </Table.Row>
      </Table.Head>
      <Table.Body>
        <Table.Row interactive>
          <Table.Cell>Avatar</Table.Cell>
          <Table.Cell>
            <Badge label="Stable" tone="success" />
          </Table.Cell>
          <Table.Cell align="end">100%</Table.Cell>
        </Table.Row>
        <Table.Row interactive>
          <Table.Cell>Badge</Table.Cell>
          <Table.Cell>
            <Badge label="Stable" tone="success" />
          </Table.Cell>
          <Table.Cell align="end">100%</Table.Cell>
        </Table.Row>
        <Table.Row interactive>
          <Table.Cell>Table</Table.Cell>
          <Table.Cell>
            <Badge label="Planned" tone="info" variant="outline" />
          </Table.Cell>
          <Table.Cell align="end">0%</Table.Cell>
        </Table.Row>
      </Table.Body>
    </Table.Root>
  ),
});

export const Empty = meta.story({
  render: () => (
    <Table.Root>
      <Table.Head>
        <Table.Row>
          <Table.HeaderCell>Name</Table.HeaderCell>
          <Table.HeaderCell>Role</Table.HeaderCell>
          <Table.HeaderCell align="end">Projects</Table.HeaderCell>
        </Table.Row>
      </Table.Head>
      <Table.Body>
        <Table.EmptyState
          colSpan={3}
          description="Invite a teammate to get started."
          title="No records have been added yet."
        />
      </Table.Body>
    </Table.Root>
  ),
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('cell')).toHaveAttribute('colspan', '3');
    await expect(
      canvas.getByText('No records have been added yet.'),
    ).toBeInTheDocument();
  },
});

export const WithCaption = meta.story({
  render: () => (
    <Table.Root>
      <Table.Caption>Quarterly shipping overview</Table.Caption>
      <Table.Head>
        <Table.Row>
          <Table.HeaderCell>Region</Table.HeaderCell>
          <Table.HeaderCell align="end">Orders</Table.HeaderCell>
        </Table.Row>
      </Table.Head>
      <Table.Body>
        <Table.Row>
          <Table.Cell>Japan</Table.Cell>
          <Table.Cell align="end">128</Table.Cell>
        </Table.Row>
        <Table.Row>
          <Table.Cell>North America</Table.Cell>
          <Table.Cell align="end">96</Table.Cell>
        </Table.Row>
      </Table.Body>
    </Table.Root>
  ),
});

/**
 * 末尾にそろえたセルは数字を等幅で描き、桁を縦にそろえる。始めにそろえた
 * セルは文字の幅のまま。
 */
export const NumbersLineUp = meta.story({
  render: () => (
    <Table.Root aria-label="売上">
      <Table.Head>
        <Table.Row>
          <Table.HeaderCell>品目</Table.HeaderCell>
          <Table.HeaderCell align="end">金額</Table.HeaderCell>
        </Table.Row>
      </Table.Head>
      <Table.Body>
        <Table.Row>
          <Table.Cell>りんご</Table.Cell>
          <Table.Cell align="end">1,111</Table.Cell>
        </Table.Row>
        <Table.Row>
          <Table.Cell>みかん</Table.Cell>
          <Table.Cell align="end">8,888</Table.Cell>
        </Table.Row>
      </Table.Body>
    </Table.Root>
  ),
  play: async ({ canvas }) => {
    await expect(
      getComputedStyle(canvas.getByRole('cell', { name: '1,111' }))
        .fontVariantNumeric,
    ).toBe('tabular-nums');
    await expect(
      getComputedStyle(canvas.getByRole('cell', { name: 'りんご' }))
        .fontVariantNumeric,
    ).toBe('normal');
  },
});

// selected の行は地の色で示す（強制カラーでは Highlight で塗る）
export const SelectedRow = meta.story({
  render: () => (
    <Table.Root aria-label="選択できる表">
      <Table.Head>
        <Table.Row>
          <Table.HeaderCell>Name</Table.HeaderCell>
        </Table.Row>
      </Table.Head>
      <Table.Body>
        <Table.Row selected>
          <Table.Cell>Selected</Table.Cell>
        </Table.Row>
        <Table.Row>
          <Table.Cell>Not selected</Table.Cell>
        </Table.Row>
      </Table.Body>
    </Table.Root>
  ),
  play: async ({ canvas }) => {
    const selected = canvas.getByText('Selected').closest('tr');
    const other = canvas.getByText('Not selected').closest('tr');

    await expect(
      getComputedStyle(selected as Element).backgroundColor,
    ).not.toBe(getComputedStyle(other as Element).backgroundColor);
  },
});

const ITEMS = Array.from({ length: 30 }, (_, index) => ({
  name: `品目 ${String(index + 1)}`,
  amount: ((index + 1) * 120).toLocaleString('ja-JP'),
}));

const LongTable: FC<{ caption?: string }> = ({ caption }) => (
  <Table.Root aria-label={caption === undefined ? '品目と金額' : undefined}>
    {caption === undefined ? null : <Table.Caption>{caption}</Table.Caption>}
    <Table.Head>
      <Table.Row>
        <Table.HeaderCell>品目</Table.HeaderCell>
        <Table.HeaderCell align="end">金額</Table.HeaderCell>
      </Table.Row>
    </Table.Head>
    <Table.Body>
      {ITEMS.map((item) => (
        <Table.Row key={item.name}>
          <Table.Cell>{item.name}</Table.Cell>
          <Table.Cell align="end">{item.amount}</Table.Cell>
        </Table.Row>
      ))}
    </Table.Body>
  </Table.Root>
);

const belowScrollportTop = (element: Element, scroller: Element): number =>
  element.getBoundingClientRect().top -
  (scroller.getBoundingClientRect().top + scroller.clientTop);

/**
 * 表を囲むスクロール（ふつうはページ）を下げても、見出しの行は見える範囲の
 * 上端に残る。
 */
export const StickyHeader = meta.story({
  render: () => (
    <section
      aria-label="表を囲むスクロール"
      className={styles.scroller}
      // oxlint-disable-next-line eslint-plugin-jsx-a11y/no-noninteractive-tabindex -- キーボードでもスクロールできるようにする
      tabIndex={0}
    >
      <p className={styles.lead}>表の前の文</p>
      <LongTable />
    </section>
  ),
  play: async ({ canvas }) => {
    const scroller = canvas.getByRole('region', { name: '表を囲むスクロール' });

    scroller.scrollTop = 400;
    await afterRenderingUpdate();

    await expect(
      belowScrollportTop(
        canvas.getByRole('columnheader', { name: '品目' }),
        scroller,
      ),
    ).toBeCloseTo(0, 0);
  },
});

/**
 * ページや VRT の道具が `animation-duration: 0s !important` でアニメーションを
 * 一律に止めても、見出しの行は上端に残る。
 */
export const StickyHeaderWhenAnimationsAreCut = meta.story({
  render: () => (
    <section
      aria-label="表を囲むスクロール"
      className={styles.scroller}
      // oxlint-disable-next-line eslint-plugin-jsx-a11y/no-noninteractive-tabindex -- キーボードでもスクロールできるようにする
      tabIndex={0}
    >
      <style>
        {'*, *::before, *::after { animation-duration: 0s !important; }'}
      </style>
      <LongTable />
    </section>
  ),
  play: async ({ canvas }) => {
    const scroller = canvas.getByRole('region', { name: '表を囲むスクロール' });

    scroller.scrollTop = 400;
    await afterRenderingUpdate();

    await expect(
      belowScrollportTop(
        canvas.getByRole('columnheader', { name: '品目' }),
        scroller,
      ),
    ).toBeCloseTo(0, 0);
  },
});

/**
 * サイトの固定ヘッダーの下に付けるには、スクロールする要素（ページなら
 * `html`）の `scroll-padding-block-start` にヘッダーの高さを書く。
 */
export const StickyHeaderBelowSiteHeader = meta.story({
  render: () => (
    <section
      aria-label="表を囲むスクロール"
      className={clsx(styles.scroller, styles.withSiteHeader)}
      // oxlint-disable-next-line eslint-plugin-jsx-a11y/no-noninteractive-tabindex -- キーボードでもスクロールできるようにする
      tabIndex={0}
    >
      <div className={styles.siteHeader}>サイトのヘッダー</div>
      <LongTable />
    </section>
  ),
  play: async ({ canvas }) => {
    const scroller = canvas.getByRole('region', { name: '表を囲むスクロール' });

    scroller.scrollTop = 400;
    await afterRenderingUpdate();

    await expect(
      belowScrollportTop(
        canvas.getByRole('columnheader', { name: '品目' }),
        scroller,
      ),
    ).toBeCloseTo(40, 0);
  },
});

/**
 * 表の最後では、見出しは最後の行に押し上げられず、表の下端で下から切れて
 * 消える。キャプションがあれば、見出しはその下に潜る。見出しが表の外へ
 * はみ出しても、表の箱は縦にスクロールしない。
 */
export const HeaderSlidesUnderCaption = meta.story({
  render: () => (
    <section
      aria-label="表を囲むスクロール"
      className={styles.scroller}
      // oxlint-disable-next-line eslint-plugin-jsx-a11y/no-noninteractive-tabindex -- キーボードでもスクロールできるようにする
      tabIndex={0}
    >
      <LongTable caption="品目ごとの金額" />
      <p className={styles.after}>表の後の文</p>
    </section>
  ),
  play: async ({ canvas }) => {
    const scroller = canvas.getByRole('region', { name: '表を囲むスクロール' });
    const caption = canvas.getByText('品目ごとの金額');

    scroller.scrollTop += belowScrollportTop(caption, scroller);
    await afterRenderingUpdate();

    const { left, top, width, height } = caption.getBoundingClientRect();
    await expect(
      document.elementFromPoint(left + width / 2, top + height / 2),
    ).toBe(caption);

    scroller.scrollTop = scroller.scrollHeight;
    await afterRenderingUpdate();

    const table = canvas.getByRole('table');
    const box = [...scroller.children].find((child) => child.contains(table));
    await expect(box?.scrollHeight).toBe(box?.clientHeight);
  },
});

/**
 * 縦書きでは見出しを張り付けず、表と一緒に流す。
 */
export const VerticalHeaderScrollsAway = meta.story({
  parameters: {
    writingMode: 'vertical',
  },
  render: () => (
    <section
      aria-label="表を囲むスクロール"
      className={styles.scroller}
      // oxlint-disable-next-line eslint-plugin-jsx-a11y/no-noninteractive-tabindex -- キーボードでもスクロールできるようにする
      tabIndex={0}
    >
      <p className={styles.lead}>表の前の文</p>
      <LongTable />
    </section>
  ),
  play: async ({ canvas }) => {
    const scroller = canvas.getByRole('region', { name: '表を囲むスクロール' });
    const header = canvas.getByRole('columnheader', { name: '品目' });
    // WebKit は横倒しの表のセルの位置を表の外に返すので、位置そのものではなく
    // スクロールの前後の差を見る
    const before = header.getBoundingClientRect();

    scroller.scrollLeft = -400;
    await afterRenderingUpdate();

    const after = header.getBoundingClientRect();
    await expect(after.right - before.right).toBeCloseTo(400, 0);
    await expect(after.top - before.top).toBeCloseTo(0, 0);
  },
});
