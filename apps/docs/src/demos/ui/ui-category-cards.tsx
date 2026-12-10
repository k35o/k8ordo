'use client';

import { href } from '@k8ordo/framework';
import { Card } from '@k8ordo/ui';
import type { ReactNode } from 'react';

import { aiPreviews } from '../../components/ai-previews';
import { componentPreviews } from '../../components/component-previews';
import { categoryTitles } from '../../data/components-nav';
import type { ComponentCategory } from '../../data/components-nav';
import { labelOf } from '../../data/packages';

import styles from './ui-category-cards.module.css';

export type CategoryRow = {
  id: ComponentCategory | 'ai';
  count: number;
  names: readonly string[];
};

type PreviewName = keyof typeof componentPreviews;

const FEATURED: Record<ComponentCategory, readonly PreviewName[]> = {
  buttons: ['Button', 'CopyButton'],
  navigation: ['Breadcrumb'],
  form: ['Switch', 'Checkbox'],
  'data-display': ['Avatar', 'Badge'],
  feedback: ['Alert'],
  overlays: ['DropdownMenu'],
  layout: ['Grid'],
  icons: ['Icons'],
};

function previewOf(id: CategoryRow['id']): ReactNode {
  if (id === 'ai') return aiPreviews['AI Chat'];
  return FEATURED[id].map((name) => (
    <div key={name}>{componentPreviews[name]}</div>
  ));
}

export function UiCategoryCards({ rows }: { rows: readonly CategoryRow[] }) {
  return (
    <ul className={styles.grid}>
      {rows.map((row) => (
        <li className={styles.item} key={row.id}>
          <Card
            href={href(
              row.id === 'ai'
                ? '/:locale/ui/ai/chat'
                : '/:locale/ui/components',
            )}
          >
            <div aria-hidden className={styles.stage} inert>
              {previewOf(row.id)}
            </div>
            <div className={styles.body}>
              <div className={styles.head}>
                <h3 className={styles.title}>
                  {row.id === 'ai'
                    ? labelOf('/:locale/ui/ai')
                    : categoryTitles[row.id]()}
                </h3>
                <span className={styles.count}>{row.count}</span>
              </div>
              <p className={styles.names}>{row.names.join(', ')}</p>
            </div>
          </Card>
        </li>
      ))}
    </ul>
  );
}
