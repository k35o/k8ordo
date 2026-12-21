'use client';

import { field, readText } from '@k8ordo/field';
import { TextField } from '@k8ordo/ui';
import { useState } from 'react';

import { jsLiteral } from '../../../components/js-literal';
import { inputLabel } from '../field-demo';

import styles from './read-demo.module.css';

const page = field.integer({ min: 1, default: 1 });

export function ReadDemo() {
  const [text, setText] = useState('0');
  const { value, issues } = readText(page, text);

  return (
    <div className={styles.root}>
      <TextField
        aria-label={inputLabel()}
        onChange={(event) => {
          setText(event.target.value);
        }}
        value={text}
      />
      <p className={styles.value}>
        {jsLiteral({ value, issues: issues.map(({ flag }) => ({ flag })) })}
      </p>
    </div>
  );
}
