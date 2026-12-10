'use client';

import { useColorScheme } from '@k8ordo/color-scheme';

import { DemoTabs } from '../../../components/demo-window';
import { jsLiteral } from '../../../components/js-literal';
import {
  choiceLabel,
  darkLabel,
  lightLabel,
  systemLabel,
} from '../scheme-demo';

import styles from './scheme-switch.module.css';

const CHOICES = [
  { id: 'system', label: systemLabel },
  { id: 'light', label: lightLabel },
  { id: 'dark', label: darkLabel },
] as const;

export function SchemeSwitch() {
  const [values, update] = useColorScheme();

  return (
    <div className={styles.root}>
      <DemoTabs
        label={choiceLabel()}
        onSelect={(id) => {
          update({ preference: id === 'system' ? undefined : id });
        }}
        options={CHOICES.map((item) => ({ id: item.id, label: item.label() }))}
        selected={values.preference ?? 'system'}
      />
      <p className={styles.value}>{jsLiteral(values)}</p>
    </div>
  );
}
