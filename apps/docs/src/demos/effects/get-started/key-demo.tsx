'use client';

import { useWindowEvent } from '@k8ordo/effects';
import { Kbd } from '@k8ordo/ui';
import { useState } from 'react';

import { pressKeyHint } from '../effects-demo';

import styles from './key-demo.module.css';

export function KeyDemo() {
  const [key, setKey] = useState<string | null>(null);
  useWindowEvent('keydown', (event) => {
    setKey(event.key);
  });

  return (
    <p className={styles.root}>
      {key === null ? pressKeyHint() : <Kbd>{key === ' ' ? 'Space' : key}</Kbd>}
    </p>
  );
}
