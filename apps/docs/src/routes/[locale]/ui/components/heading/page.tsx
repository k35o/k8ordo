import { text } from '@k8ordo/i18n';
import { Heading } from '@k8ordo/ui';

import {
  ComponentExample,
  ComponentPage,
  basicUsageTitle,
} from '../../../../../components/component-page';
import { ComponentPreview } from '../../../../../components/component-preview';
import { pages } from '../../../../../data/components-nav';

import page from '../../../../../styles/page.module.css';
import styles from '../../../../../styles/pages/ui/components/heading.module.css';

export default function HeadingPage() {
  return (
    <ComponentPage
      description={pages.Heading.description()}
      importCode="import { Heading } from '@k8ordo/ui';"
      name="Heading"
      story="components-data-display-heading--h-1"
    >
      <ComponentExample title={basicUsageTitle()}>
        <ComponentPreview code='<Heading level="h2">Section Title</Heading>'>
          <Heading level="h2">Section Title</Heading>
        </ComponentPreview>
      </ComponentExample>

      <ComponentExample
        title={text({
          ja: 'レベル',
          en: 'Levels',
        })}
      >
        <ComponentPreview
          code={`<Heading level="h1">Heading 1</Heading>
<Heading level="h2">Heading 2</Heading>
<Heading level="h3">Heading 3</Heading>
<Heading level="h4">Heading 4</Heading>
<Heading level="h5">Heading 5</Heading>
<Heading level="h6">Heading 6</Heading>`}
        >
          <div className={page.stack}>
            <Heading level="h1">Heading 1</Heading>
            <Heading level="h2">Heading 2</Heading>
            <Heading level="h3">Heading 3</Heading>
            <Heading level="h4">Heading 4</Heading>
            <Heading level="h5">Heading 5</Heading>
            <Heading level="h6">Heading 6</Heading>
          </div>
        </ComponentPreview>
      </ComponentExample>

      <ComponentExample
        title={text({
          ja: '行数の制限',
          en: 'Line clamp',
        })}
      >
        <ComponentPreview
          code={`<Heading lineClamp={1} level="h3">
  This is a very long heading text that will be
  truncated to a single line using line clamp
</Heading>`}
        >
          <div className={styles.frame}>
            <Heading lineClamp={1} level="h3">
              This is a very long heading text that will be truncated to a
              single line using line clamp
            </Heading>
          </div>
        </ComponentPreview>
      </ComponentExample>
    </ComponentPage>
  );
}
