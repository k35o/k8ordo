'use client';

import { field } from '@k8ordo/field';
import { text } from '@k8ordo/i18n';
import {
  defineLocalState,
  defineMemoryState,
  defineSessionState,
  useAppState,
} from '@k8ordo/state';
import { Button, Code } from '@k8ordo/ui';

import styles from './counts-demo.module.css';

const count = { count: field.integer({ min: 0, default: 0 }) };

// 3 つとも同じ形にして、違いが置き場所だけになるようにする
const localCount = defineLocalState('storage-demo-local', { fields: count });
const sessionCount = defineSessionState('storage-demo-session', {
  fields: count,
});
const memoryCount = defineMemoryState('storage-demo-memory', {
  initial: { count: 0 },
});

type RowProps = {
  place: string;
  storageKey: string | undefined;
  value: number;
  onIncrement: () => void;
};

function Row({ place, storageKey, value, onIncrement }: RowProps) {
  return (
    <li className={styles.row}>
      <div className={styles.place}>
        <span className={styles.placeName}>{place}</span>
        <span className={styles.key}>
          {storageKey === undefined ? (
            text({ ja: '保存しない', en: 'not stored' })
          ) : (
            <Code>{storageKey}</Code>
          )}
        </span>
      </div>
      <div className={styles.counter}>
        <span className={styles.count}>{value}</span>
        <Button
          aria-label={text({
            ja: `${place}の数を1増やす`,
            en: `Add 1 to the ${place} count`,
          })}
          color="base"
          onClick={onIncrement}
          size="sm"
          variant="outline"
        >
          +1
        </Button>
      </div>
    </li>
  );
}

export function CountsDemo() {
  const [local, updateLocal] = useAppState(localCount);
  const [session, updateSession] = useAppState(sessionCount);
  const [memory, updateMemory] = useAppState(memoryCount);

  return (
    <div className={styles.root}>
      <ul className={styles.list}>
        <Row
          onIncrement={() => {
            updateLocal((current) => ({ count: current.count + 1 }));
          }}
          place="localStorage"
          storageKey={localCount.storageKey}
          value={local.count}
        />
        <Row
          onIncrement={() => {
            updateSession((current) => ({ count: current.count + 1 }));
          }}
          place="sessionStorage"
          storageKey={sessionCount.storageKey}
          value={session.count}
        />
        <Row
          onIncrement={() => {
            updateMemory((current) => ({ count: current.count + 1 }));
          }}
          place={text({ ja: 'メモリ', en: 'Memory' })}
          storageKey={undefined}
          value={memory.count}
        />
      </ul>
      <div>
        <Button
          color="base"
          onClick={() => {
            updateLocal({ count: 0 });
            updateSession({ count: 0 });
            updateMemory({ count: 0 });
          }}
          size="sm"
          variant="skeleton"
        >
          {text({ ja: 'すべて0に戻す', en: 'Reset all to 0' })}
        </Button>
      </div>
    </div>
  );
}
