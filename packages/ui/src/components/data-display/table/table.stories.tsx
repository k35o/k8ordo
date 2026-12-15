import { expect } from 'storybook/test';

import preview from '../../../../.storybook/preview';
import { Badge } from '../badge';
import { Table } from './table';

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
