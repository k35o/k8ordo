'use client';

import { field } from '@k8ordo/field';
import { text } from '@k8ordo/i18n';
import { defineLocalState, useAppState } from '@k8ordo/state';
import { Alert, Button, Code } from '@k8ordo/ui';

import { jsLiteral } from '../../components/js-literal';

import styles from './state-demo.module.css';

const noticeDemoState = defineLocalState('docs-notice-demo', {
  fields: { dismissed: field.boolean() },
});

export function NoticeDemo() {
  const [value, update] = useAppState(noticeDemoState);

  return (
    <div className={styles.root}>
      {value.dismissed ? (
        <div className={styles.row}>
          <Button
            color="base"
            onClick={() => {
              update({ dismissed: false });
            }}
            size="sm"
            variant="outline"
          >
            {text({
              ja: 'お知らせを戻す',
              en: 'Show the notice again',
            })}
          </Button>
        </div>
      ) : (
        <Alert
          message={text({
            ja: '新しいドキュメントを公開しました。',
            en: 'The new docs are out.',
          })}
          onClose={() => {
            update({ dismissed: true });
          }}
          tone="info"
        />
      )}
      <p className={styles.result}>
        <span className={styles.label}>
          {text({ ja: '保存した値', en: 'Saved value' })}
        </span>
        <Code>{jsLiteral(value)}</Code>
      </p>
    </div>
  );
}
