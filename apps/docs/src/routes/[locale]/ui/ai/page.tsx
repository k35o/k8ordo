import { text } from '@k8ordo/i18n';

import { AiCatalogCards } from '../../../../components/ai-catalog-cards';
import { CatalogArticle } from '../../../../components/catalog-article';
import { labelOf } from '../../../../data/packages';

import styles from '../../../../styles/pages/ui/ai.module.css';

export default function Ai() {
  return (
    <CatalogArticle
      description={text({
        ja: '`@k8ordo/ui`には、AIを使うプロダクト向けのものが3つあります。チャット画面のコンポーネントと生成UIのカタログ、AIのコーディングエージェント向けのドキュメントです。',
        en: '`@k8ordo/ui` provides three things for products built on AI: components for a chat screen, a catalog for generative UI, and documentation for AI coding agents.',
      })}
      title={labelOf('/:locale/ui/ai')}
      wide
    >
      <div className={styles.cards}>
        <AiCatalogCards />
      </div>
    </CatalogArticle>
  );
}
