import { text } from '@k8ordo/i18n';
import { Anchor, Badge, Heading, Separator, Table } from '@k8ordo/ui';

import { CodeBlock } from '../../../../../components/code-block';
import {
  importTitle,
  propsTitle,
  storybookLink,
  usageTitle,
} from '../../../../../components/component-page';
import { ComponentPreview } from '../../../../../components/component-preview';
import { PageTitle } from '../../../../../components/page-title';
import { PropsTable } from '../../../../../components/props-table';
import { Rich } from '../../../../../components/rich';
import { STORYBOOK_URL } from '../../../../../constants';
import { inheritsOf, propsOf } from '../../../../../data/component-props';
import { pages } from '../../../../../data/components-nav';

import page from '../../../../../styles/page.module.css';

export default function TablePage() {
  return (
    <div className={page.page}>
      <PageTitle name="Table" />
      <div className={page.stack}>
        <Heading level="h1">Table</Heading>
        <p className={page.lead}>
          <Rich>{pages.Table.description()}</Rich>
        </p>
        <div>
          <Anchor
            href={`${STORYBOOK_URL}/?path=/story/components-data-display-table--default`}
            openInNewTab
          >
            <Rich>{storybookLink()}</Rich>
          </Anchor>
        </div>
      </div>
      <Separator color="mute" />

      <section className={page.stack}>
        <Heading level="h2">
          <Rich>{importTitle()}</Rich>
        </Heading>
        <CodeBlock code="import { Table } from '@k8ordo/ui';" lang="ts" />
      </section>
      <Separator color="mute" />

      <section className={page.stackLg}>
        <div className={page.stack}>
          <Heading level="h2">
            <Rich>{usageTitle()}</Rich>
          </Heading>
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
        </div>

        <div className={page.stack}>
          <Heading level="h3">
            <Rich>{text({ ja: '空の表', en: 'Empty table' })}</Rich>
          </Heading>
          <p className={page.mute}>
            <Rich>
              {text({
                ja: 'データが無いときは、`Table.Body`に`Table.EmptyState`を置きます。`colSpan`に列の数を渡すと、すべての列をまたぐ1行に`EmptyState`を描きます。',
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
        </div>
      </section>
      <Separator color="mute" />

      <section className={page.stack}>
        <Heading level="h2">
          <Rich>{propsTitle()}</Rich>
        </Heading>
        <Heading level="h3">Table.Root</Heading>
        <PropsTable
          inherits={inheritsOf('Table.Root')}
          items={propsOf('Table.Root')}
        />
        <Heading level="h3">Table.Caption</Heading>
        <PropsTable
          inherits={inheritsOf('Table.Caption')}
          items={propsOf('Table.Caption')}
        />
        <Heading level="h3">Table.Head</Heading>
        <PropsTable
          inherits={inheritsOf('Table.Head')}
          items={propsOf('Table.Head')}
        />
        <Heading level="h3">Table.Body</Heading>
        <PropsTable
          inherits={inheritsOf('Table.Body')}
          items={propsOf('Table.Body')}
        />
        <Heading level="h3">Table.Row</Heading>
        <PropsTable
          inherits={inheritsOf('Table.Row')}
          items={propsOf('Table.Row')}
        />
        <Heading level="h3">Table.HeaderCell</Heading>
        <PropsTable
          inherits={inheritsOf('Table.HeaderCell')}
          items={propsOf('Table.HeaderCell')}
        />
        <Heading level="h3">Table.Cell</Heading>
        <PropsTable
          inherits={inheritsOf('Table.Cell')}
          items={propsOf('Table.Cell')}
        />
        <Heading level="h3">Table.EmptyState</Heading>
        <PropsTable
          inherits={inheritsOf('Table.EmptyState')}
          items={propsOf('Table.EmptyState')}
        />
      </section>
    </div>
  );
}
