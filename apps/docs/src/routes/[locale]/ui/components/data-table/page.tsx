import { text } from '@k8ordo/i18n';
import { Anchor, Heading, Separator } from '@k8ordo/ui';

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
import {
  DataTableEmptyPreview,
  DataTablePreview,
  DataTableUrlStatePreview,
} from '../../../../../demos/ui/components/data-table-previews';

import page from '../../../../../styles/page.module.css';

const BASIC = `const [sort, setSort] = useState<DataTableSort | null>(null);
const [selectedIds, setSelectedIds] = useState<string[]>([]);
const [hiddenColumnIds, setHiddenColumnIds] = useState<string[]>([]);

<DataTable
  columns={[
    { id: 'name', header: 'Name', cell: (m) => m.name, sortable: true },
    { id: 'role', header: 'Role', cell: (m) => <Badge label={m.role} /> },
    {
      id: 'projects',
      header: 'Projects',
      cell: (m) => m.projects,
      align: 'end',
      sortable: true,
    },
  ]}
  getRowId={(m) => m.id}
  hiddenColumnIds={hiddenColumnIds}
  label="Members"
  onHiddenColumnIdsChange={setHiddenColumnIds}
  rows={sortMembers(members, sort)}
  selectedIds={selectedIds}
  selectedIdsChangeAction={setSelectedIds}
  sort={sort}
  sortChangeAction={setSort}
/>`;

const URL_STATE = `// members-state.ts
export const membersState = definePageState('members', {
  url: {
    sort: field.enum(['', 'name', 'projects'], { default: '' }),
    dir: field.enum(['ascending', 'descending'], { default: 'ascending' }),
    page: field.integer({ min: 1, default: 1 }),
  },
});

// members-table.tsx
const [{ sort, dir, page }, update] = useAppState(membersState);
const current = sort === '' ? null : { columnId: sort, direction: dir };
const rows = sortMembers(members, current);

<DataTable
  columns={columns}
  getRowId={(m) => m.id}
  label="Members"
  rows={rows.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE)}
  sort={current}
  sortChangeAction={(next) => {
    update(
      next === null
        ? { sort: '', dir: 'ascending', page: 1 }
        : { sort: next.columnId, dir: next.direction, page: 1 },
      { history: 'push' },
    );
  }}
/>
<Pagination
  changeAction={(next) => {
    update({ page: next }, { history: 'push' });
  }}
  totalPages={Math.ceil(rows.length / PAGE_SIZE)}
  value={page}
/>`;

export default function DataTablePage() {
  return (
    <div className={page.page}>
      <PageTitle name="DataTable" />
      <div className={page.stack}>
        <Heading level="h1">DataTable</Heading>
        <p className={page.lead}>
          <Rich>{pages.DataTable.description()}</Rich>
        </p>
        <div>
          <Anchor
            href={`${STORYBOOK_URL}/?path=/story/components-data-display-data-table--sorting`}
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
        <CodeBlock
          code="import { DataTable, type DataTableSort } from '@k8ordo/ui';"
          lang="ts"
        />
      </section>
      <Separator color="mute" />

      <section className={page.stackLg}>
        <div className={page.stack}>
          <Heading level="h2">
            <Rich>{usageTitle()}</Rich>
          </Heading>
          <p className={page.mute}>
            <Rich>
              {text({
                ja: '`DataTable`は並べ替えの状態を受け取っても自分では並べ替えず、`rows`を渡された順に描きます。そのため、サーバーで並べ替えるときも同じコンポーネントで済みます。機能はそれぞれ、その変化を受け取る関数を渡したときだけ現れます。',
                en: '`DataTable` takes the sort state but does not sort: it draws `rows` in the order given, so the same component works when the server sorts. Each feature appears only when you pass the handler that receives its changes.',
              })}
            </Rich>
          </p>
          <ComponentPreview code={BASIC}>
            <DataTablePreview />
          </ComponentPreview>
        </div>

        <div className={page.stack}>
          <Heading level="h3">
            <Rich>
              {text({
                ja: 'URLに置く並べ替えとページ',
                en: 'Sort and page in the URL',
              })}
            </Rich>
          </Heading>
          <p className={page.mute}>
            <Rich>
              {text({
                ja: '`@k8ordo/state`の`url`に、並べ替えとページを置いた例です。リンクを渡した相手にも同じ並びの同じページが見え、戻るボタンで前の並びに戻れます。',
                en: 'This example keeps the sort and the page in `@k8ordo/state`’s `url`. Whoever receives the link sees the same order on the same page, and the back button returns to the previous order.',
              })}
            </Rich>
          </p>
          <ComponentPreview code={URL_STATE}>
            <DataTableUrlStatePreview />
          </ComponentPreview>
        </div>

        <div className={page.stack}>
          <Heading level="h3">
            <Rich>{text({ ja: '空の表', en: 'Empty table' })}</Rich>
          </Heading>
          <p className={page.mute}>
            <Rich>
              {text({
                ja: '`rows`が空のときは、`emptyState`に渡したものを、すべての列をまたぐ1行に描きます。`EmptyState`を渡します。',
                en: 'When `rows` is empty, `emptyState` is drawn in a row spanning the columns. Pass an `EmptyState`.',
              })}
            </Rich>
          </p>
          <ComponentPreview
            code={`<DataTable
  columns={columns}
  emptyState={<EmptyState title="No members yet" />}
  getRowId={(m) => m.id}
  label="Members"
  rows={[]}
/>`}
          >
            <DataTableEmptyPreview />
          </ComponentPreview>
        </div>
      </section>
      <Separator color="mute" />

      <section className={page.stack}>
        <Heading level="h2">
          <Rich>{propsTitle()}</Rich>
        </Heading>
        <PropsTable
          inherits={inheritsOf('DataTable')}
          items={propsOf('DataTable')}
          messagesNote
        />
      </section>
    </div>
  );
}
