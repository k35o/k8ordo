'use client';

import { text } from '@k8ordo/i18n';
import { Heading } from '@k8ordo/ui';

import { aiPreviews } from '../../../../components/ai-previews';
import { CatalogCard } from '../../../../components/catalog-card';
import { PageTitle } from '../../../../components/page-title';
import { Rich } from '../../../../components/rich';
import { aiCategories } from '../../../../data/ai-nav';
import { labelOf } from '../../../../data/packages';

import page from '../../../../styles/page.module.css';
import styles from '../../../../styles/pages/ui/ai.module.css';

export default function Ai() {
  const title = labelOf('/:locale/ui/ai');

  const items = aiCategories.flatMap((category) => category.items);

  return (
    <div className={styles.root}>
      <PageTitle name={title} />
      <header className={page.stack}>
        <Heading level="h1">{title}</Heading>
        <p className={styles.description}>
          <Rich>
            {text({
              ja: '`@k8ordo/ui`には、AIを使うプロダクト向けのものが3つあります。チャット画面のコンポーネントと生成UIのカタログ、AIのコーディングエージェント向けのドキュメントです。',
              en: '`@k8ordo/ui` provides three things for products built on AI: components for a chat screen, a catalog for generative UI, and documentation for AI coding agents.',
            })}
          </Rich>
        </p>
      </header>
      <div className={styles.cards}>
        {items.map((item) => (
          <CatalogCard
            item={item}
            key={item.name}
            preview={aiPreviews[item.name]}
          />
        ))}
      </div>
    </div>
  );
}
