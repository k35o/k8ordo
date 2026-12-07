'use client';

import { field } from '@k8ordo/field';
import { text } from '@k8ordo/i18n';
import { definePageState, useAppState } from '@k8ordo/state';
import { Badge, Button, Code } from '@k8ordo/ui';
import { ChevronDownIcon, ChevronRightIcon } from '@k8ordo/ui/icons';
import { useId } from 'react';

import { jsLiteral } from '../../../components/js-literal';

import styles from './orders-demo.module.css';

const STATUSES = ['all', 'pending', 'shipped'] as const;

// 絞り込みは URL（共有される面）、開いている注文は履歴エントリ（隠れた面）。
// クライアントだけが読むので、定義はこのモジュールに置いている
const ordersState = definePageState('state-entry-demo', {
  url: {
    status: field.enum(STATUSES, { default: 'all' }),
  },
  entry: {
    expanded: field.list(field.string()),
  },
});

export function OrdersDemo() {
  const statusLabel: Record<(typeof STATUSES)[number], string> = {
    all: text({ ja: 'すべて', en: 'All' }),
    pending: text({ ja: '未発送', en: 'Pending' }),
    shipped: text({ ja: '発送済み', en: 'Shipped' }),
  };

  const orders = [
    {
      id: 'A-101',
      status: 'shipped',
      detail: text({
        ja: 'ノート3冊、ボールペン1本',
        en: 'Three notebooks, one ballpoint pen',
      }),
    },
    {
      id: 'A-102',
      status: 'pending',
      detail: text({ ja: 'マグカップ2個', en: 'Two mugs' }),
    },
    {
      id: 'A-103',
      status: 'pending',
      detail: text({ ja: 'デスクライト1台', en: 'One desk lamp' }),
    },
  ] as const;

  const [{ status, expanded }, update] = useAppState(ordersState);
  const filterLabel = useId();
  const search = ordersState.href('', { status });
  const visible = orders.filter(
    (order) => status === 'all' || order.status === status,
  );

  return (
    <div className={styles.root}>
      <div aria-labelledby={filterLabel} className={styles.filter} role="group">
        <span className={styles.filterLabel} id={filterLabel}>
          {text({ ja: '絞り込み', en: 'Filter' })}
        </span>
        {STATUSES.map((value) => (
          <Button
            aria-pressed={value === status}
            color={value === status ? 'primary' : 'base'}
            key={value}
            onClick={() => {
              update({ status: value }, { history: 'push' });
            }}
            size="sm"
            variant={value === status ? 'solid' : 'outline'}
          >
            {statusLabel[value]}
          </Button>
        ))}
      </div>
      <ul className={styles.list}>
        {visible.map((order) => {
          const open = expanded.includes(order.id);
          return (
            <li className={styles.order} key={order.id}>
              <div className={styles.orderHeader}>
                <Button
                  aria-expanded={open}
                  color="base"
                  onClick={() => {
                    update((current) => ({
                      expanded: current.expanded.includes(order.id)
                        ? current.expanded.filter((id) => id !== order.id)
                        : [...current.expanded, order.id],
                    }));
                  }}
                  size="sm"
                  startIcon={open ? <ChevronDownIcon /> : <ChevronRightIcon />}
                  variant="skeleton"
                >
                  {order.id}
                </Button>
                <Badge
                  label={statusLabel[order.status]}
                  tone={order.status === 'pending' ? 'warning' : 'success'}
                />
              </div>
              {open && <p className={styles.detail}>{order.detail}</p>}
            </li>
          );
        })}
      </ul>
      <dl className={styles.values}>
        <dt className={styles.term}>url</dt>
        <dd className={styles.value}>
          <Code>
            {search === ''
              ? text({ ja: 'クエリなし', en: 'no query' })
              : search}
          </Code>
        </dd>
        <dt className={styles.term}>entry</dt>
        <dd className={styles.value}>
          <Code>{jsLiteral({ expanded })}</Code>
        </dd>
      </dl>
    </div>
  );
}
