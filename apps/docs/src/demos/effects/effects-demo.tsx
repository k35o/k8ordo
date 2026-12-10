'use client';

import {
  useBroadcastChannel,
  useFullscreen,
  useInterval,
  useOnline,
  usePolling,
  useScrollDirection,
  useTimeout,
  useWindowEvent,
} from '@k8ordo/effects';
import { usePathname } from '@k8ordo/framework';
import { text } from '@k8ordo/i18n';
import { Alert, Badge, Button, Kbd, Progress, Switch } from '@k8ordo/ui';
import { useState } from 'react';
import type { ReactNode } from 'react';

import type { CodeLine } from '../../components/code-tokens';
import {
  DemoCode,
  DemoLayers,
  DemoRoot,
  DemoTabs,
  DemoWindow,
} from '../../components/demo-window';
import { jsLiteral } from '../../components/js-literal';
import { Rich } from '../../components/rich';

import styles from './effects-demo.module.css';

/** The keys demo's prompt, shared with the get-started demo. */
export const pressKeyHint = () =>
  text({
    ja: 'キーボードのキーを押してください',
    en: 'Press a key on your keyboard',
  });

export type DemoId = 'keys' | 'tabs' | 'timer' | 'polling' | 'screen';

const DEMOS = [
  { id: 'keys', label: () => text({ ja: 'キー', en: 'Keys' }) },
  { id: 'tabs', label: () => text({ ja: 'ほかのタブ', en: 'Other tabs' }) },
  { id: 'timer', label: () => text({ ja: 'タイマー', en: 'Timer' }) },
  { id: 'polling', label: () => text({ ja: '問い合わせ', en: 'Polling' }) },
  { id: 'screen', label: () => text({ ja: '画面', en: 'Screen' }) },
] as const;

const WAIT = 5;

const parseCount = (data: unknown) =>
  typeof data === 'object' &&
  data !== null &&
  'count' in data &&
  typeof data.count === 'number'
    ? { count: data.count }
    : undefined;

type Props = {
  codes: Record<DemoId, readonly CodeLine[]>;
};

export function EffectsDemo({ codes }: Props) {
  const pathname = usePathname();
  const [selected, setSelected] = useState<DemoId>('keys');

  const [key, setKey] = useState<string | null>(null);
  useWindowEvent(selected === 'keys' ? 'keydown' : null, (event) => {
    setKey(event.key);
  });

  const [count, setCount] = useState(0);
  const post = useBroadcastChannel('docs-effects-demo', {
    parse: parseCount,
    onMessage: (message) => {
      setCount(message.count);
    },
  });

  const [shown, setShown] = useState(true);
  const [left, setLeft] = useState(WAIT);
  const watching = selected === 'timer' && shown;
  const restart = useTimeout(watching ? WAIT * 1000 : null, () => {
    setShown(false);
  });
  useInterval(watching ? 1000 : null, () => {
    setLeft((previous) => Math.max(previous - 1, 0));
  });

  const [job, setJob] = useState(1);
  const [progress, setProgress] = useState(0);
  usePolling(selected === 'polling' ? job : null, () => {
    const next = Math.min(progress + 20, 100);
    setProgress(next);
    return Promise.resolve(next === 100 ? null : 600);
  });

  const online = useOnline();
  const direction = useScrollDirection();
  const [fullscreen, setFullscreen] = useFullscreen();

  const values: Record<DemoId, string> = {
    keys: jsLiteral({ key }),
    tabs: jsLiteral({ count }),
    timer: jsLiteral({ shown, left }),
    polling: jsLiteral({ job, progress }),
    screen: jsLiteral({ online, direction, fullscreen }),
  };

  const views: Record<DemoId, ReactNode> = {
    keys:
      key === null ? (
        <p className={styles.hint}>{pressKeyHint()}</p>
      ) : (
        <Kbd>{key === ' ' ? 'Space' : key}</Kbd>
      ),
    tabs: (
      <div className={styles.row}>
        <Badge label={String(count)} tone="info" />
        <Button
          onClick={() => {
            setCount(count + 1);
            post({ count: count + 1 });
          }}
          size="sm"
        >
          {text({ ja: '1つ足す', en: 'Add one' })}
        </Button>
        <Button
          color="base"
          href={pathname}
          openInNewTab
          size="sm"
          variant="outline"
        >
          {text({
            ja: '新しいタブで開く',
            en: 'Open in a new tab',
          })}
        </Button>
      </div>
    ),
    timer: shown ? (
      <div className={styles.column}>
        <Alert
          message={text({
            ja: '「まだ見ている」を5秒以内に押さないと閉じます。',
            en: 'This closes unless you press “Still here” within five seconds.',
          })}
          tone="info"
        />
        <div className={styles.row}>
          <span className={styles.count}>{`${String(left)}s`}</span>
          <Button
            onClick={() => {
              setLeft(WAIT);
              restart();
            }}
            size="sm"
          >
            {text({ ja: 'まだ見ている', en: 'Still here' })}
          </Button>
        </div>
      </div>
    ) : (
      <div className={styles.column}>
        <Alert
          message={text({
            ja: '5秒の間に操作が無かったので、閉じました。',
            en: 'Closed after five seconds without a sign of you.',
          })}
          tone="warning"
        />
        <Button
          color="base"
          onClick={() => {
            setLeft(WAIT);
            setShown(true);
          }}
          size="sm"
          variant="outline"
        >
          {text({ ja: 'もう一度', en: 'Again' })}
        </Button>
      </div>
    ),
    polling: (
      <div className={styles.column}>
        <Progress
          label={text({
            ja: 'ジョブの進み具合',
            en: 'Job progress',
          })}
          max={100}
          value={progress}
        />
        <Button
          color="base"
          onClick={() => {
            setProgress(0);
            setJob(job + 1);
          }}
          size="sm"
          variant="outline"
        >
          {text({ ja: '新しいジョブ', en: 'New job' })}
        </Button>
      </div>
    ),
    screen: (
      <div className={styles.column}>
        <div className={styles.row}>
          <Badge
            label={
              online
                ? text({ ja: 'オンライン', en: 'Online' })
                : text({ ja: 'オフライン', en: 'Offline' })
            }
            tone={online ? 'success' : 'warning'}
          />
          <span className={styles.count}>{direction ?? '—'}</span>
        </div>
        <p className={styles.hint}>
          <Rich>
            {text({
              ja: 'このページをスクロールすると、向きが変わります。',
              en: 'Scroll this page, and the direction changes.',
            })}
          </Rich>
        </p>
        <Switch
          changeAction={(next) => setFullscreen(next)}
          checked={fullscreen}
          label={text({ ja: '全画面にする', en: 'Fullscreen' })}
        />
      </div>
    ),
  };

  return (
    <DemoRoot>
      <DemoTabs
        label={text({ ja: '同期する相手', en: 'What to follow' })}
        onSelect={(id) => {
          if (id === 'timer') setLeft(WAIT);
          setSelected(id);
        }}
        options={DEMOS.map((demo) => ({ id: demo.id, label: demo.label() }))}
        selected={selected}
      />
      <DemoWindow
        address={pathname}
        panel={
          <DemoLayers
            layers={DEMOS.map((demo) => ({
              id: demo.id,
              node: <DemoCode lines={codes[demo.id]} value={values[demo.id]} />,
            }))}
            selected={selected}
          />
        }
      >
        <DemoLayers
          layers={DEMOS.map((demo) => ({
            id: demo.id,
            node: <div className={styles.view}>{views[demo.id]}</div>,
          }))}
          selected={selected}
        />
      </DemoWindow>
    </DemoRoot>
  );
}
