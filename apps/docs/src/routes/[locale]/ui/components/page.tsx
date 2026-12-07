import { text } from '@k8ordo/i18n';
import { Heading } from '@k8ordo/ui';

import { CodeBlock } from '../../../../components/code-block';
import { ComponentCatalog } from '../../../../components/component-catalog';
import { PageTitle } from '../../../../components/page-title';
import { Rich } from '../../../../components/rich';
import { componentGroups } from '../../../../data/component-groups';
import { labelOf } from '../../../../data/packages';

import page from '../../../../styles/page.module.css';
import styles from '../../../../styles/pages/ui/components.module.css';

export default function Components() {
  const title = labelOf('/:locale/ui/components');

  return (
    <div className={styles.root}>
      <PageTitle name={title} />
      <header className={page.stack}>
        <Heading level="h1">{title}</Heading>
        <p className={styles.lead}>
          <Rich>
            {text({
              ja: '`@k8ordo/ui`のすべてのコンポーネントです。カードを選ぶと、動く例とpropsの一覧が見られます。',
              en: 'Every component in `@k8ordo/ui`. Pick a card to see it working, with its props.',
            })}
          </Rich>
        </p>
      </header>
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
    </div>
  );
}
