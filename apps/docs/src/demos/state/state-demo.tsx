'use client';

import { text } from '@k8ordo/i18n';
import { useAppState } from '@k8ordo/state';
import { Button, Code, IconButton } from '@k8ordo/ui';
import { MinusIcon, PlusIcon } from '@k8ordo/ui/icons';

import { jsLiteral } from '../../components/js-literal';
import { TABS, demoState } from './demo-state';

import styles from './state-demo.module.css';

export function StateDemo() {
  const [current, update] = useAppState(demoState);
  const search = demoState.href('', current);

  return (
    <div className={styles.root}>
      <div className={styles.controls}>
        <div className={styles.tabs}>
          <span className={styles.label}>
            <Code>tab</Code>
          </span>
          {TABS.map((value) => (
            <Button
              color={value === current.tab ? 'primary' : 'base'}
              key={value}
              onClick={() => {
                update({ tab: value });
              }}
              size="sm"
              variant={value === current.tab ? 'solid' : 'outline'}
            >
              {value}
            </Button>
          ))}
        </div>
        <div className={styles.pager}>
          <span className={styles.label}>
            <Code>page</Code>
          </span>
          <IconButton
            color="base"
            variant="solid"
            label={text({ ja: 'pageを減らす', en: 'Decrease page' })}
            onClick={() => {
              update({ page: current.page - 1 }, { history: 'push' });
            }}
            size="sm"
          >
            <MinusIcon />
          </IconButton>
          <span className={styles.page}>{current.page}</span>
          <IconButton
            color="base"
            variant="solid"
            label={text({ ja: 'pageを増やす', en: 'Increase page' })}
            onClick={() => {
              update({ page: current.page + 1 }, { history: 'push' });
            }}
            size="sm"
          >
            <PlusIcon />
          </IconButton>
        </div>
      </div>
      <dl className={styles.values}>
        <dt className={styles.term}>URL</dt>
        <dd className={styles.value}>
          <Code>
            {search === ''
              ? text({
                  ja: 'クエリなし（すべて既定値）',
                  en: 'no query (all defaults)',
                })
              : search}
          </Code>
        </dd>
        <dt className={styles.term}>state</dt>
        <dd className={styles.value}>
          <Code>{jsLiteral(current)}</Code>
        </dd>
      </dl>
    </div>
  );
}
