import { text } from '@k8ordo/i18n';
import { Code } from '@k8ordo/ui';

import {
  ComponentExample,
  ComponentPage,
  basicUsageTitle,
} from '../../../../../components/component-page';
import { ComponentPreview } from '../../../../../components/component-preview';
import { pages } from '../../../../../data/components-nav';

export default function CodePage() {
  return (
    <ComponentPage
      description={pages.Code.description()}
      importCode="import { Code } from '@k8ordo/ui';"
      name="Code"
      story="components-data-display-code--default"
    >
      <ComponentExample title={basicUsageTitle()}>
        <ComponentPreview
          code={`<p>
  Use the <Code>console.log()</Code> function
  to output values.
</p>`}
        >
          <p>
            Use the <Code>console.log()</Code> function to output values.
          </p>
        </ComponentPreview>
      </ComponentExample>

      <ComponentExample
        title={text({
          ja: '色の値の見本',
          en: 'Color values',
        })}
      >
        <ComponentPreview
          code={`<Code>#ff6347</Code>
<Code>#3498db</Code>
<Code>background: #22c55e</Code>`}
        >
          <Code>#ff6347</Code>
          <Code>#3498db</Code>
          <Code>background: #22c55e</Code>
        </ComponentPreview>
      </ComponentExample>
    </ComponentPage>
  );
}
