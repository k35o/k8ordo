'use client';

import { useColorScheme } from '@k8ordo/color-scheme';
import type { ColorSchemePreference } from '@k8ordo/color-scheme';
import { text } from '@k8ordo/i18n';
import { Button, Code } from '@k8ordo/ui';

import styles from './scheme-demo.module.css';

export function SchemeDemo() {
  const choices: ReadonlyArray<{
    value: ColorSchemePreference;
    label: string;
  }> = [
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
  ];

  const [{ scheme, preference = 'system' }, update] = useColorScheme();

  return (
    <div className={styles.root}>
      <div className={styles.choices}>
        {choices.map((choice) => (
          <Button
            aria-pressed={preference === choice.value}
            color={preference === choice.value ? 'primary' : 'base'}
            key={choice.value}
            onClick={() => {
              update({
                preference:
                  choice.value === 'system' ? undefined : choice.value,
              });
            }}
            variant={preference === choice.value ? 'solid' : 'outline'}
          >
            {choice.label}
          </Button>
        ))}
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
