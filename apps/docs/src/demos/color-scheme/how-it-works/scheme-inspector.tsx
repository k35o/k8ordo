'use client';

import { useColorScheme } from '@k8ordo/color-scheme';
import { text } from '@k8ordo/i18n';
import { Button, Code } from '@k8ordo/ui';
import { Suspense, use, useSyncExternalStore } from 'react';
import { browser } from 'react-dom';

import styles from './scheme-inspector.module.css';

const DARK_QUERY = '(prefers-color-scheme: dark)';
// 保存先の定義はパッケージの外に出ないので、GUIDE に書かれたキーで読む
const STORAGE_KEY = 'k8ordo-state:color-scheme';

const subscribeSystem = (onChange: () => void) => {
  const query = matchMedia(DARK_QUERY);
  query.addEventListener('change', onChange);
  return () => {
    query.removeEventListener('change', onChange);
  };
};
const readSystemDark = () => matchMedia(DARK_QUERY).matches;

// Provider はクラスを effect で付け外しするので、React の描画ではなく
// <html> の属性の変化そのものを聞く。
const subscribeRootClass = (onChange: () => void) => {
  const observer = new MutationObserver(onChange);
  observer.observe(document.documentElement, { attributeFilter: ['class'] });
  return () => {
    observer.disconnect();
  };
};
const readRootDark = () => document.documentElement.classList.contains('dark');

// storage イベントは書いたタブ自身には届かない。このタブの書き込みは
// useColorScheme の再描画で読み直す（書き込みはその描画より先に済んでいる）。
const subscribeRow = (onChange: () => void) => {
  window.addEventListener('storage', onChange);
  return () => {
    window.removeEventListener('storage', onChange);
  };
};
const readRow = () => localStorage.getItem(STORAGE_KEY);

const INPUT_LABELS = [
  `matchMedia('${DARK_QUERY}').matches`,
  `localStorage.getItem('${STORAGE_KEY}')`,
] as const;

const RESULT_LABELS = [
  'useColorScheme()[0].preference',
  'useColorScheme()[0].scheme',
  "document.documentElement.classList.contains('dark')",
] as const;

function Group({
  title,
  labels,
  values,
}: {
  title: string;
  labels: readonly string[];
  values: readonly string[];
}) {
  return (
    <div className={styles.group}>
      <h4 className={styles.title}>{title}</h4>
      <dl className={styles.list}>
        {labels.map((label, index) => (
          <div className={styles.item} key={label}>
            <dt className={styles.term}>{label}</dt>
            <dd>
              <Code>{values.at(index) ?? ''}</Code>
            </dd>
          </div>
        ))}
      </dl>
    </div>
  );
}

function Panel({
  inputs,
  result,
}: {
  inputs: readonly [string, string];
  result: readonly [string, string, string];
}) {
  return (
    <>
      <Group
        labels={INPUT_LABELS}
        title={text({ ja: '材料', en: 'Inputs' })}
        values={inputs}
      />
      <Group
        labels={RESULT_LABELS}
        title={text({ ja: '結果', en: 'Result' })}
        values={result}
      />
    </>
  );
}

// 事前描画（Node）には localStorage も matchMedia も <html> のクラスも無い。
// サーバーは推測を書かず、下の <Suspense> の fallback を残す。
function LivePanel() {
  use(browser('the stored row, the system and <html> are the visitor’s'));
  const systemDark = useSyncExternalStore(subscribeSystem, readSystemDark);
  const rootDark = useSyncExternalStore(subscribeRootClass, readRootDark);
  const row = useSyncExternalStore(subscribeRow, readRow);
  const [{ scheme, preference }, update] = useColorScheme();

  return (
    <>
      <Panel
        inputs={[String(systemDark), row === null ? 'null' : `'${row}'`]}
        result={[String(preference), scheme, String(rootDark)]}
      />
      <div>
        <Button
          color="base"
          onClick={() => {
            update({ preference: undefined });
          }}
          size="sm"
          variant="outline"
        >
          {text({ ja: 'システムに戻す', en: 'Back to system' })}
        </Button>
      </div>
    </>
  );
}

export function SchemeInspector() {
  const unknown = text({ ja: 'ブラウザで読みます', en: 'read in the browser' });

  return (
    <div className={styles.root}>
      <Suspense
        fallback={
          <Panel
            inputs={[unknown, unknown]}
            result={[unknown, unknown, unknown]}
          />
        }
      >
        <LivePanel />
      </Suspense>
    </div>
  );
}
