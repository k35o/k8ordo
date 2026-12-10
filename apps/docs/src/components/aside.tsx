import { text } from '@k8ordo/i18n';
import { Callout } from '@k8ordo/ui';
import type { ReactNode } from 'react';

import { Phrases } from './phrases';
import { Rich } from './rich';

import styles from './aside.module.css';

type Props = { children: ReactNode };

export function Remark({ children }: Props) {
  return (
    <Callout label={text({ ja: 'メモ', en: 'Note' })} tone="info">
      {children}
    </Callout>
  );
}

export function Caution({ children }: Props) {
  return (
    <Callout label={text({ ja: '落とし穴', en: 'Pitfall' })} tone="warning">
      {children}
    </Callout>
  );
}

type TryProps = {
  title: string;
  steps?: readonly string[];
  children: ReactNode;
};

export function TryIt({ title, steps, children }: TryProps) {
  return (
    <section className={styles.tryIt}>
      <p className={styles.tryTitle}>
        <Phrases>{title}</Phrases>
      </p>
      <div className={styles.demo}>{children}</div>
      {steps !== undefined && steps.length > 0 && (
        <ol className={styles.steps}>
          {steps.map((step) => (
            <li key={step}>
              <Rich>{step}</Rich>
            </li>
          ))}
        </ol>
      )}
    </section>
  );
}
