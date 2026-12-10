'use client';

import { Tooltip } from '@k8ordo/ui';
import { useState } from 'react';
import type { CSSProperties } from 'react';

import styles from './code-note.module.css';

type Props = {
  word: string;
  note: string;
  style: CSSProperties;
};

export function CodeNote({ word, note, style }: Props) {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <Tooltip.Root isOpen={isOpen} onChange={setIsOpen} placement="top">
      <Tooltip.Trigger
        renderItem={(props) => (
          <button
            {...props}
            className={styles.word}
            onClick={() => {
              setIsOpen(true);
            }}
            style={style}
            type="button"
          >
            {word}
          </button>
        )}
      />
      <Tooltip.Content>
        <span className={styles.note}>{note}</span>
      </Tooltip.Content>
    </Tooltip.Root>
  );
}
