'use client';

import {
  addTransitionType,
  startTransition,
  useState,
  ViewTransition,
} from 'react';
import type { ReactNode } from 'react';

import styles from './code-toggle.module.css';

type Option = { id: string; label: string; content: ReactNode };

type Props = {
  label: string;
  options: readonly [Option, ...Option[]];
  defaultId: string;
};

export function CodeToggle({ label, options, defaultId }: Props) {
  const [selected, setSelected] = useState(defaultId);
  const current =
    options.find((option) => option.id === selected) ?? options[0];

  return (
    <div className={styles.root}>
      <div aria-label={label} className={styles.switch} role="group">
        {options.map((option) => (
          <button
            aria-pressed={option.id === current.id}
            className={styles.option}
            key={option.id}
            onClick={() => {
              startTransition(() => {
                addTransitionType('code-toggle');
                setSelected(option.id);
              });
            }}
            type="button"
          >
            {option.label}
          </button>
        ))}
      </div>
      <ViewTransition
        default="none"
        enter={{ 'code-toggle': styles.enter, default: 'none' }}
        exit={{ 'code-toggle': styles.exit, default: 'none' }}
        key={current.id}
      >
        <div>{current.content}</div>
      </ViewTransition>
    </div>
  );
}
