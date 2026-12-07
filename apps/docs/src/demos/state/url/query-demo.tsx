'use client';

import { field } from '@k8ordo/field';
import { text } from '@k8ordo/i18n';
import { definePageState } from '@k8ordo/state';
import { Code, FormControl, TextField } from '@k8ordo/ui';
import { useState } from 'react';

import { jsLiteral } from '../../../components/js-literal';

import styles from './query-demo.module.css';

// ページに載せる catalogState と同じ形。parseUrl と href は純粋なので、
// ストアは作らず、このページの URL にも触れない
const catalogState = definePageState('state-url-demo', {
  url: {
    q: field.string(),
    page: field.integer({ min: 1, default: 1 }),
    inStock: field.boolean(),
    tags: field.list(field.enum(['sale', 'new'])),
  },
});

export function QueryDemo() {
  const [query, setQuery] = useState('q=lamp&page=2');
  const values = catalogState.parseUrl(new URLSearchParams(query));
  const canonical = catalogState.href('', values);

  return (
    <div className={styles.root}>
      <FormControl
        label={text({ ja: 'クエリ', en: 'Query' })}
        renderInput={(props) => (
          <TextField
            {...props}
            autoComplete="off"
            onChange={(event) => {
              setQuery(event.currentTarget.value);
            }}
            spellCheck={false}
            value={query}
          />
        )}
      />
      <dl className={styles.values}>
        {Object.entries(values).map(([key, value]) => (
          <div className={styles.entry} key={key}>
            <dt className={styles.term}>
              <Code>{key}</Code>
            </dt>
            <dd className={styles.value}>
              <Code>{jsLiteral(value)}</Code>
            </dd>
          </div>
        ))}
      </dl>
      <dl className={styles.canonical}>
        <dt className={styles.term}>
          {text({ ja: '作り直したクエリ', en: 'Rebuilt query' })}
        </dt>
        <dd className={styles.value}>
          <Code>
            {canonical === ''
              ? text({ ja: '空（すべて既定値）', en: 'empty (all defaults)' })
              : canonical}
          </Code>
        </dd>
      </dl>
    </div>
  );
}
