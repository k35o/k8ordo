'use client';

import { useColorScheme } from '@k8ordo/color-scheme';
import type { ColorSchemePreference } from '@k8ordo/color-scheme';
import { text } from '@k8ordo/i18n';
import { Button, Code, Radio, Skeleton } from '@k8ordo/ui';
import { Suspense, use, useId } from 'react';
import { browser } from 'react-dom';

import styles from './switcher-demo.module.css';

const isPreference = (value: string): value is ColorSchemePreference =>
  value === 'system' || value === 'light' || value === 'dark';

function Toggle() {
  const [{ scheme }, update] = useColorScheme();

  // 文言は scheme から選ばず両方を描く。dark クラスは最初の描画の前に
  // 付いているので、ハイドレーションを待たずに正しいほうが見える
  return (
    <Button
      color="base"
      onClick={() => {
        update({ preference: scheme === 'dark' ? 'light' : 'dark' });
      }}
      variant="outline"
    >
      <span className={styles.toDark}>
        {text({ ja: 'ダークにする', en: 'Switch to dark' })}
      </span>
      <span className={styles.toLight}>
        {text({ ja: 'ライトにする', en: 'Switch to light' })}
      </span>
    </Button>
  );
}

// 選択と値の表示は保存された設定から決まるので、サーバーの推測を描かずに
// ブラウザで描く
function Choice() {
  use(browser('the stored preference is in localStorage'));
  const labelId = useId();
  const [{ scheme, preference = 'system' }, update] = useColorScheme();

  return (
    <div className={styles.choice}>
      <div className={styles.field}>
        <p className={styles.fieldLabel} id={labelId}>
          {text({ ja: '配色', en: 'Color scheme' })}
        </p>
        <Radio
          aria-labelledby={labelId}
          name="color-scheme-demo"
          changeAction={(value) => {
            if (isPreference(value)) {
              update({ preference: value === 'system' ? undefined : value });
            }
          }}
          options={[
            {
              value: 'system',
              label: text({ ja: 'システム', en: 'System' }),
            },
            {
              value: 'light',
              label: text({ ja: 'ライト', en: 'Light' }),
            },
            {
              value: 'dark',
              label: text({ ja: 'ダーク', en: 'Dark' }),
            },
          ]}
          value={preference}
        />
      </div>
      <dl className={styles.values}>
        <dt className={styles.term}>scheme</dt>
        <dd>
          <Code>{scheme}</Code>
        </dd>
        <dt className={styles.term}>preference</dt>
        <dd>
          <Code>{preference}</Code>
        </dd>
      </dl>
    </div>
  );
}

export function SwitcherDemo() {
  return (
    <div className={styles.root}>
      <div>
        <Toggle />
      </div>
      <Suspense fallback={<Skeleton size="lg" />}>
        <Choice />
      </Suspense>
    </div>
  );
}
