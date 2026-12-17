'use client';

import { clsx } from 'clsx';
import { useId } from 'react';
import type { ReactNode } from 'react';

import { useHydrated } from '../../../hooks/hydrated';
import { getMessages } from '../../../i18n/current';
import { useChangeAction } from '../../_internal/change-action';
import { Button } from '../../buttons/button';
import { CheckboxGroup } from '../../form/checkbox-group';
import { CheckboxField } from '../../form/checkbox/checkbox';
import { ChevronDownIcon } from '../../icons/chevron-down';
import { ChevronUpIcon } from '../../icons/chevron-up';
import { ChevronsUpDownIcon } from '../../icons/chevrons-up-down';
import { Popover } from '../../overlays/popover';
import { Table } from '../table';
import type { CellAlign } from '../table';

import focusRing from '../../_internal/focus-ring.module.css';
import styles from './data-table.module.css';

export type DataTableColumn<Row> = {
  id: string;
  header: string;
  cell: (row: Row) => ReactNode;
  align?: CellAlign;
  sortable?: boolean;
  hideable?: boolean;
};

export type DataTableSort = {
  columnId: string;
  direction: 'ascending' | 'descending';
};

type Props<Row> = {
  label: string;
  columns: ReadonlyArray<DataTableColumn<Row>>;
  rows: readonly Row[];
  getRowId: (row: Row) => string;
  sort?: DataTableSort | null;
  /**
   * Called in a transition with the sort the user chose from a header. The
   * header shows it at once and, until a returned promise settles, the table
   * sets `aria-busy` and the headers ignore presses.
   */
  sortChangeAction?: (sort: DataTableSort | null) => void | Promise<void>;
  selectedIds?: readonly string[];
  /**
   * Called in a transition with the rows selected after the user's change.
   * The boxes show it at once and, until a returned promise settles, the
   * table sets `aria-busy` and the boxes ignore further checking.
   */
  selectedIdsChangeAction?: (ids: string[]) => void | Promise<void>;
  hiddenColumnIds?: readonly string[];
  onHiddenColumnIdsChange?: (ids: string[]) => void;
  emptyState?: ReactNode;
};

// 既定の空の配列。描画ごとに作り直すと、同じ値でも別の参照になる
const NONE: readonly string[] = [];

// 押すたびに 昇順 → 降順 → 並べ替えなし と巡る
const nextSort = (
  columnId: string,
  current: DataTableSort | null,
): DataTableSort | null => {
  if (current?.columnId !== columnId) {
    return { columnId, direction: 'ascending' };
  }
  return current.direction === 'ascending'
    ? { columnId, direction: 'descending' }
    : null;
};

const SortButton = <Row,>({
  column,
  sort,
  busy,
  onSort,
}: {
  column: DataTableColumn<Row>;
  sort: DataTableSort | null;
  busy: boolean;
  onSort: (sort: DataTableSort | null) => void;
}) => {
  const direction = sort?.columnId === column.id ? sort.direction : null;
  return (
    <button
      aria-disabled={busy || undefined}
      className={clsx(
        styles.sortButton,
        column.align === 'end' && styles.alignEnd,
        focusRing.ringNoBorder,
      )}
      onClick={() => {
        onSort(nextSort(column.id, sort));
      }}
      type="button"
    >
      {column.header}
      <span
        aria-hidden="true"
        className={clsx(styles.sortIcon, direction === null && styles.unsorted)}
      >
        {direction === null ? (
          <ChevronsUpDownIcon size="sm" />
        ) : direction === 'descending' ? (
          <ChevronDownIcon size="sm" />
        ) : (
          <ChevronUpIcon size="sm" />
        )}
      </span>
    </button>
  );
};

const ColumnMenu = <Row,>({
  columns,
  hiddenColumnIds,
  onHiddenColumnIdsChange,
}: {
  columns: ReadonlyArray<DataTableColumn<Row>>;
  hiddenColumnIds: readonly string[];
  onHiddenColumnIdsChange: (ids: string[]) => void;
}) => {
  const messages = getMessages();
  const titleId = useId();
  const hydrated = useHydrated();
  const hideable = columns.filter((column) => column.hideable !== false);
  const visible = hideable
    .filter((column) => !hiddenColumnIds.includes(column.id))
    .map((column) => column.id);

  return (
    <Popover.Root placement="bottom-end">
      <Popover.Trigger
        renderItem={(props) => (
          // 列を隠すのはスクリプトなので、動く前に開いても何も変えられない
          <Button
            {...props}
            color="base"
            popoverTarget={hydrated ? props.popoverTarget : undefined}
            size="sm"
            type="button"
            variant="outline"
          >
            {messages.dataTableColumns}
          </Button>
        )}
      />
      <Popover.Content label={messages.dataTableColumns}>
        <div className={styles.columnMenu}>
          <p className={styles.columnMenuTitle} id={titleId}>
            {messages.dataTableColumns}
          </p>
          <CheckboxGroup
            aria-labelledby={titleId}
            changeAction={(next) => {
              onHiddenColumnIdsChange(
                hideable
                  .map((column) => column.id)
                  .filter((id) => !next.includes(id)),
              );
            }}
            options={hideable.map((column) => ({
              value: column.id,
              label: column.header,
            }))}
            value={visible}
          />
        </div>
      </Popover.Content>
    </Popover.Root>
  );
};

export const DataTable = <Row,>({
  label,
  columns,
  rows,
  getRowId,
  sort = null,
  sortChangeAction,
  selectedIds = NONE,
  selectedIdsChangeAction,
  hiddenColumnIds = NONE,
  onHiddenColumnIdsChange,
  emptyState,
}: Props<Row>) => {
  const messages = getMessages();
  const rowHeaderId = useId();
  const visibleColumns = columns.filter(
    (column) => !hiddenColumnIds.includes(column.id),
  );
  const rowIds = rows.map((row) => getRowId(row));
  const sorting = useChangeAction({
    value: sort,
    defaultValue: null,
    changeAction: sortChangeAction,
  });
  const selection = useChangeAction({
    value: selectedIds,
    defaultValue: NONE,
    changeAction: selectedIdsChangeAction,
  });
  const selectedCount = rowIds.filter((id) =>
    selection.value.includes(id),
  ).length;
  const isSelectable = selectedIdsChangeAction !== undefined;
  const columnCount = visibleColumns.length + (isSelectable ? 1 : 0);

  return (
    <div className={styles.root}>
      {onHiddenColumnIdsChange === undefined ? null : (
        <div className={styles.toolbar}>
          <ColumnMenu
            columns={columns}
            hiddenColumnIds={hiddenColumnIds}
            onHiddenColumnIdsChange={onHiddenColumnIdsChange}
          />
        </div>
      )}
      <Table.Root
        aria-busy={sorting.busy || selection.busy || undefined}
        aria-label={label}
      >
        <Table.Head>
          <Table.Row>
            {isSelectable ? (
              <Table.HeaderCell>
                <CheckboxField
                  busy={selection.busy}
                  checked={rows.length > 0 && selectedCount === rows.length}
                  disabled={rows.length === 0}
                  indeterminate={
                    selectedCount > 0 && selectedCount < rows.length
                  }
                  label={messages.dataTableSelectAll}
                  labelHidden
                  onChange={(event) => {
                    selection.change(
                      event.target.checked
                        ? [...new Set([...selection.value, ...rowIds])]
                        : selection.value.filter((id) => !rowIds.includes(id)),
                    );
                  }}
                />
              </Table.HeaderCell>
            ) : null}
            {visibleColumns.map((column) => {
              const isSortable =
                column.sortable === true && sortChangeAction !== undefined;
              return (
                <Table.HeaderCell
                  align={column.align}
                  aria-sort={
                    isSortable
                      ? sorting.value?.columnId === column.id
                        ? sorting.value.direction
                        : 'none'
                      : undefined
                  }
                  key={column.id}
                >
                  {isSortable ? (
                    <SortButton
                      busy={sorting.busy}
                      column={column}
                      onSort={sorting.change}
                      sort={sorting.value}
                    />
                  ) : (
                    column.header
                  )}
                </Table.HeaderCell>
              );
            })}
          </Table.Row>
        </Table.Head>
        <Table.Body>
          {rows.length === 0 ? (
            <Table.Row>
              <Table.Cell colSpan={columnCount}>{emptyState}</Table.Cell>
            </Table.Row>
          ) : (
            rows.map((row, rowIndex) => {
              const id = rowIds[rowIndex] ?? '';
              const isSelected = selection.value.includes(id);
              const headerId = `${rowHeaderId}-${String(rowIndex)}`;
              return (
                <Table.Row key={id} selected={isSelected}>
                  {isSelectable ? (
                    <Table.Cell>
                      <CheckboxField
                        // 「行を選択」に行の見出しを続けて、どの行かを名前にする
                        aria-label={messages.dataTableSelectRow}
                        aria-labelledby={`${headerId}-select ${headerId}`}
                        busy={selection.busy}
                        checked={isSelected}
                        id={`${headerId}-select`}
                        label={messages.dataTableSelectRow}
                        labelHidden
                        onChange={(event) => {
                          selection.change(
                            event.target.checked
                              ? [...selection.value, id]
                              : selection.value.filter((value) => value !== id),
                          );
                        }}
                      />
                    </Table.Cell>
                  ) : null}
                  {visibleColumns.map((column, columnIndex) =>
                    // 最初の列を行の見出しにして、選択のチェックボックスの名前にも使う
                    columnIndex === 0 ? (
                      <Table.HeaderCell
                        align={column.align}
                        id={headerId}
                        key={column.id}
                        scope="row"
                      >
                        {column.cell(row)}
                      </Table.HeaderCell>
                    ) : (
                      <Table.Cell align={column.align} key={column.id}>
                        {column.cell(row)}
                      </Table.Cell>
                    ),
                  )}
                </Table.Row>
              );
            })
          )}
        </Table.Body>
      </Table.Root>
    </div>
  );
};
