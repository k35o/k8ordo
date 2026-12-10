import { text } from '@k8ordo/i18n';

import { CatalogArticle } from '../../../../components/catalog-article';
import { CodeBlock } from '../../../../components/code-block';
import { ComponentCatalog } from '../../../../components/component-catalog';
import { componentGroups } from '../../../../data/component-groups';
import { labelOf } from '../../../../data/packages';

import styles from '../../../../styles/pages/ui/components.module.css';

export default function Components() {
  return (
    <CatalogArticle
      description={text({
        ja: '`@k8ordo/ui`のすべてのコンポーネントです。カードを選ぶと、動く例とpropsの一覧が見られます。',
        en: 'Every component in `@k8ordo/ui`. Pick a card to see it working, with its props.',
      })}
      title={labelOf('/:locale/ui/components')}
      wide
    >
      <ComponentCatalog
        groups={componentGroups}
        serverPreviews={{
          CodeBlock: (
            <div className={styles.codeBlock}>
              <CodeBlock code="const sum = a + b;" lang="ts" />
            </div>
          ),
        }}
      />
    </CatalogArticle>
  );
}
