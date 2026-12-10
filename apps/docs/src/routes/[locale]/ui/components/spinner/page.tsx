import { text } from '@k8ordo/i18n';
import { Spinner } from '@k8ordo/ui';

import {
  ComponentExample,
  ComponentPage,
  basicUsageTitle,
} from '../../../../../components/component-page';
import { ComponentPreview } from '../../../../../components/component-preview';
import { pages } from '../../../../../data/components-nav';

export default function SpinnerPage() {
  return (
    <ComponentPage
      description={pages.Spinner.description()}
      importCode="import { Spinner } from '@k8ordo/ui';"
      name="Spinner"
      story="components-feedback-spinner--default"
    >
      <ComponentExample title={basicUsageTitle()}>
        <ComponentPreview code="<Spinner />">
          <Spinner />
        </ComponentPreview>
      </ComponentExample>

      <ComponentExample
        title={text({
          ja: 'サイズ',
          en: 'Sizes',
        })}
      >
        <ComponentPreview
          code={`<Spinner size="sm" />
<Spinner size="md" />
<Spinner size="lg" />`}
        >
          <Spinner size="sm" />
          <Spinner size="md" />
          <Spinner size="lg" />
        </ComponentPreview>
      </ComponentExample>
    </ComponentPage>
  );
}
