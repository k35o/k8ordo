'use client';

import { field } from '@k8ordo/field';
import { usePathname } from '@k8ordo/framework';
import { text } from '@k8ordo/i18n';
import { definePageState, useAppState } from '@k8ordo/state';
import { Button } from '@k8ordo/ui';
import { Fragment } from 'react';

import styles from './url-bar-demo.module.css';

const urlBarState = definePageState('docs-url-bar', {
  url: {
    q: field.string(),
    page: field.integer({ min: 1, default: 1 }),
    sort: field.enum(['new', 'popular'], { default: 'new' }),
  },
});

const TERMS = ['', 'react', 'field', 'url'];

export function UrlBarDemo() {
  const pathname = usePathname();
  const [{ q, page, sort }, update] = useAppState(urlBarState);
  const params = [
    ...(q === '' ? [] : [{ key: 'q', value: q }]),
    ...(page === 1 ? [] : [{ key: 'page', value: String(page) }]),
    ...(sort === 'new' ? [] : [{ key: 'sort', value: sort }]),
  ];

  return (
    <div className={styles.root}>
      <p
        aria-label={text({
          ja: 'このページのURL',
          en: 'This page’s URL',
        })}
        className={styles.bar}
        role="status"
      >
        <span className={styles.path}>{pathname}</span>
        {params.length > 0 && <span className={styles.question}>?</span>}
        {params.map(({ key, value }, index) => (
          <Fragment key={key}>
            {index > 0 && <span className={styles.question}>&amp;</span>}
            <span className={styles.chip}>
              {key}={value}
            </span>
          </Fragment>
        ))}
      </p>
      <div className={styles.buttons}>
        <Button
          color="base"
          onClick={() => {
            const next = TERMS[(TERMS.indexOf(q) + 1) % TERMS.length] ?? '';
            update({ q: next, page: 1 });
          }}
          variant="outline"
        >
          {text({
            ja: '検索語を変える',
            en: 'Change the term',
          })}
        </Button>
        <Button
          onClick={() => {
            update({ page: page + 1 });
          }}
        >
          {text({
            ja: '次のページ',
            en: 'Next page',
          })}
        </Button>
        <Button
          color="base"
          onClick={() => {
            update({ sort: sort === 'new' ? 'popular' : 'new' });
          }}
          variant="outline"
        >
          {text({
            ja: '並べ替える',
            en: 'Sort',
          })}
        </Button>
        <Button
          color="base"
          onClick={() => {
            update({ q: '', page: 1, sort: 'new' });
          }}
          variant="skeleton"
        >
          {text({
            ja: '元に戻す',
            en: 'Reset',
          })}
        </Button>
      </div>
      <p className={styles.note}>
        {text({
          ja: 'ボタンを押すと、このページのURLがその場で書き換わります。',
          en: 'Each button rewrites this page’s URL on the spot.',
        })}
      </p>
    </div>
  );
}
