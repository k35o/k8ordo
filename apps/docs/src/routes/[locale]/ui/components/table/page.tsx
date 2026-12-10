import { text } from '@k8ordo/i18n';
import { Badge, Table } from '@k8ordo/ui';

import {
  ComponentExample,
  ComponentPage,
  basicUsageTitle,
} from '../../../../../components/component-page';
import { ComponentPreview } from '../../../../../components/component-preview';
import { Rich } from '../../../../../components/rich';
import { pages } from '../../../../../data/components-nav';

import page from '../../../../../styles/page.module.css';

export default function TablePage() {
  return (
    <ComponentPage
      description={pages.Table.description()}
      importCode="import { Table } from '@k8ordo/ui';"
      name="Table"
      story="components-data-display-table--default"
    >
      <ComponentExample title={basicUsageTitle()}>
        <ComponentPreview
          code={`<Table.Root>
  <Table.Head>
    <Table.Row>
      <Table.HeaderCell>Feature</Table.HeaderCell>
      <Table.HeaderCell>Status</Table.HeaderCell>
      <Table.HeaderCell align="end">Coverage</Table.HeaderCell>
    </Table.Row>
  </Table.Head>
  <Table.Body>
    <Table.Row interactive>
      <Table.Cell>Switch</Table.Cell>
      <Table.Cell>Stable</Table.Cell>
      <Table.Cell align="end">100%</Table.Cell>
    </Table.Row>
  </Table.Body>
</Table.Root>`}
        >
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
                <Table.Cell>Switch</Table.Cell>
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
        </ComponentPreview>
      </ComponentExample>

      <ComponentExample
        title={text({
          ja: '空の表',
          en: 'Empty table',
        })}
      >
        <p className={page.mute}>
          <Rich>
            {text({
              ja: 'データが無いときは、`Table.Body`に`Table.EmptyState`を置きます。`colSpan`に列の数を渡すと、すべての列をまたぐ1行に`EmptyState`を表示します。',
              en: 'When there is no data, put `Table.EmptyState` in `Table.Body`. Pass the number of columns as `colSpan`, and it draws an `EmptyState` in a row spanning them all.',
            })}
          </Rich>
        </p>
        <ComponentPreview
          code={`<Table.Root>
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
</Table.Root>`}
        >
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
        </ComponentPreview>
      </ComponentExample>
    </ComponentPage>
  );
}
