'use client';

import { field } from '@k8ordo/field';
import { text } from '@k8ordo/i18n';
import { definePageState, useAppState } from '@k8ordo/state';
import { Button, Code } from '@k8ordo/ui';

import styles from './state-demo.module.css';

const pagerDemoState = definePageState('docs-pager-demo', {
  url: { page: field.integer({ min: 1, default: 1 }) },
});

export function PagerDemo() {
  const [{ page }, update] = useAppState(pagerDemoState);
  const query = pagerDemoState.href('', { page });

  return (
    <div className={styles.root}>
      <div className={styles.row}>
        <Button
          color="base"
          disabled={page === 1}
          onClick={() => {
            update({ page: page - 1 });
          }}
          size="sm"
          variant="outline"
        >
          {text({
            ja: '前へ',
            en: 'Previous',
          })}
        </Button>
        <span aria-live="polite" className={styles.page}>
          {text({ ja: `${String(page)}ページ目`, en: `Page ${String(page)}` })}
        </span>
        <Button
          color="base"
          onClick={() => {
            update({ page: page + 1 });
          }}
          size="sm"
          variant="outline"
        >
          {text({
            ja: '次へ',
            en: 'Next',
          })}
        </Button>
      </div>
      <p className={styles.result}>
        <span className={styles.label}>
          {text({
            ja: 'URLのクエリ',
            en: 'Query in the URL',
          })}
        </span>
        <Code>
          {query === ''
            ? text({
                ja: 'なし',
                en: 'none',
              })
            : query}
        </Code>
      </p>
    </div>
  );
}
