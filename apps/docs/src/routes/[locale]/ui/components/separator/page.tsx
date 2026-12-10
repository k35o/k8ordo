import { text } from '@k8ordo/i18n';
import { Separator } from '@k8ordo/ui';

import {
  ComponentExample,
  ComponentPage,
  basicUsageTitle,
} from '../../../../../components/component-page';
import { ComponentPreview } from '../../../../../components/component-preview';
import { pages } from '../../../../../data/components-nav';

import styles from '../../../../../styles/pages/ui/components/separator.module.css';

export default function SeparatorPage() {
  return (
    <ComponentPage
      description={pages.Separator.description()}
      importCode="import { Separator } from '@k8ordo/ui';"
      name="Separator"
      story="components-layout-separator--block"
    >
      <ComponentExample title={basicUsageTitle()}>
        <ComponentPreview code="">
          <div className={styles.frame} />
        </ComponentPreview>
      </ComponentExample>

      <ComponentExample
        title={text({
          ja: '方向',
          en: 'Orientation',
        })}
      >
        <ComponentPreview
          code={`<Separator orientation="horizontal" />
<Separator orientation="vertical" />`}
        >
          <div className={styles.column}>
            <div className={styles.slot}>
              <Separator orientation="horizontal" />
            </div>
            <div className={styles.verticalSlot}>
              <Separator orientation="vertical" />
            </div>
          </div>
        </ComponentPreview>
      </ComponentExample>

      <ComponentExample
        title={text({
          ja: '色',
          en: 'Colors',
        })}
      >
        <ComponentPreview
          code={`<Separator color="base" />
<Separator color="subtle" />`}
        >
          <div className={styles.column}>
            <div className={styles.slot}>
              <Separator color="base" />
            </div>
            <div className={styles.slot} />
            <div className={styles.slot}>
              <Separator color="subtle" />
            </div>
          </div>
        </ComponentPreview>
      </ComponentExample>
    </ComponentPage>
  );
}
