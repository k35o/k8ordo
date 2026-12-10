import { text } from '@k8ordo/i18n';
import { Button, EmptyState, Table } from '@k8ordo/ui';
import { TableIcon } from '@k8ordo/ui/icons';

import {
  ComponentExample,
  ComponentPage,
  basicUsageTitle,
} from '../../../../../components/component-page';
import { ComponentPreview } from '../../../../../components/component-preview';
import { Rich } from '../../../../../components/rich';
import { pages } from '../../../../../data/components-nav';

import page from '../../../../../styles/page.module.css';
import styles from '../../../../../styles/pages/ui/components/empty-state.module.css';

export default function EmptyStatePage() {
  return (
    <ComponentPage
      description={pages.EmptyState.description()}
      importCode="import { EmptyState } from '@k8ordo/ui';"
      name="EmptyState"
      story="components-feedback-empty-state--default"
    >
      <ComponentExample title={basicUsageTitle()}>
        <ComponentPreview code='<EmptyState title="No posts yet" />'>
          <div className={styles.frame}>
            <EmptyState title="No posts yet" />
          </div>
        </ComponentPreview>
      </ComponentExample>

      <ComponentExample
        title={text({
          ja: 'アイコンと操作',
          en: 'Icon and action',
        })}
      >
        <ComponentPreview
          code={`<EmptyState
  action={
    <Button color="base" size="sm" variant="outline">
      Clear filters
    </Button>
  }
  description="Removing a filter may bring some back."
  icon={<TableIcon size="lg" />}
  title="No matching posts"
/>`}
        >
          <div className={styles.frame}>
            <EmptyState
              action={
                <Button color="base" size="sm" variant="outline">
                  Clear filters
                </Button>
              }
              description="Removing a filter may bring some back."
              icon={<TableIcon size="lg" />}
              title="No matching posts"
            />
          </div>
        </ComponentPreview>
      </ComponentExample>

      <ComponentExample title="Table.EmptyState">
        <p className={page.mute}>
          <Rich>
            {text({
              ja: '表の中では`Table.EmptyState`を使います。列をまたぐ行の中に、同じ内容を表示します。',
              en: 'Inside a table, use `Table.EmptyState`. It draws the same content in a row spanning the columns.',
            })}
          </Rich>
        </p>
        <ComponentPreview
          code={`<Table.Root>
  <Table.Head>
    <Table.Row>
      <Table.HeaderCell>Name</Table.HeaderCell>
      <Table.HeaderCell>Role</Table.HeaderCell>
    </Table.Row>
  </Table.Head>
  <Table.Body>
    <Table.EmptyState colSpan={2} title="No members yet" />
  </Table.Body>
</Table.Root>`}
        >
          <Table.Root>
            <Table.Head>
              <Table.Row>
                <Table.HeaderCell>Name</Table.HeaderCell>
                <Table.HeaderCell>Role</Table.HeaderCell>
              </Table.Row>
            </Table.Head>
            <Table.Body>
              <Table.EmptyState colSpan={2} title="No members yet" />
            </Table.Body>
          </Table.Root>
        </ComponentPreview>
      </ComponentExample>
    </ComponentPage>
  );
}
