import { text } from '@k8ordo/i18n';
import { Textarea } from '@k8ordo/ui';

import {
  ComponentExample,
  ComponentPage,
  basicUsageTitle,
} from '../../../../../components/component-page';
import { ComponentPreview } from '../../../../../components/component-preview';
import { pages } from '../../../../../data/components-nav';

export default function TextareaPage() {
  return (
    <ComponentPage
      description={pages.Textarea.description()}
      importCode="import { Textarea } from '@k8ordo/ui';"
      name="Textarea"
      story="components-form-textarea--default"
    >
      <ComponentExample title={basicUsageTitle()}>
        <ComponentPreview
          code={`<Textarea
  id="textarea-basic"
  aria-describedby={undefined}
  disabled={false}
  invalid={false}
  required={false}
  placeholder="Enter text"
/>`}
        >
          <Textarea
            aria-describedby={undefined}
            id="textarea-basic"
            disabled={false}
            invalid={false}
            required={false}
            placeholder="Enter text"
          />
        </ComponentPreview>
      </ComponentExample>

      <ComponentExample
        title={text({
          ja: '行数',
          en: 'Rows',
        })}
      >
        <ComponentPreview
          code={`<Textarea
  id="textarea-rows"
  aria-describedby={undefined}
  disabled={false}
  invalid={false}
  required={false}
  placeholder="6 rows"
  rows={6}
/>`}
        >
          <Textarea
            aria-describedby={undefined}
            id="textarea-rows"
            disabled={false}
            invalid={false}
            required={false}
            placeholder="6 rows"
            rows={6}
          />
        </ComponentPreview>
      </ComponentExample>

      <ComponentExample
        title={text({
          ja: '高さの自動調整',
          en: 'Auto resize',
        })}
      >
        <ComponentPreview
          code={`<Textarea
  id="textarea-auto"
  aria-describedby={undefined}
  autoResize
  disabled={false}
  invalid={false}
  required={false}
  placeholder="Type to auto-resize"
/>`}
        >
          <Textarea
            autoResize
            aria-describedby={undefined}
            id="textarea-auto"
            disabled={false}
            invalid={false}
            required={false}
            placeholder="Type to auto-resize"
          />
        </ComponentPreview>
      </ComponentExample>

      <ComponentExample
        title={text({
          ja: '無効',
          en: 'Disabled',
        })}
      >
        <ComponentPreview
          code={`<Textarea
  id="textarea-disabled"
  aria-describedby={undefined}
  disabled
  invalid={false}
  required={false}
  placeholder="Disabled"
/>`}
        >
          <Textarea
            aria-describedby={undefined}
            id="textarea-disabled"
            disabled
            invalid={false}
            required={false}
            placeholder="Disabled"
          />
        </ComponentPreview>
      </ComponentExample>

      <ComponentExample
        title={text({
          ja: 'エラー',
          en: 'Invalid',
        })}
      >
        <ComponentPreview
          code={`<Textarea
  id="textarea-invalid"
  aria-describedby={undefined}
  disabled={false}
  invalid
  required={false}
  defaultValue="invalid value"
/>`}
        >
          <Textarea
            defaultValue="invalid value"
            aria-describedby={undefined}
            id="textarea-invalid"
            disabled={false}
            invalid
            required={false}
          />
        </ComponentPreview>
      </ComponentExample>
    </ComponentPage>
  );
}
