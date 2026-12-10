import { text } from '@k8ordo/i18n';
import { PasswordInput } from '@k8ordo/ui';

import {
  ComponentExample,
  ComponentPage,
  basicUsageTitle,
} from '../../../../../components/component-page';
import { ComponentPreview } from '../../../../../components/component-preview';
import { pages } from '../../../../../data/components-nav';
import { PasswordInputControlledPreview } from '../../../../../demos/ui/components/password-input-previews';

export default function PasswordInputPage() {
  return (
    <ComponentPage
      description={pages.PasswordInput.description()}
      importCode="import { PasswordInput } from '@k8ordo/ui';"
      name="PasswordInput"
      story="components-form-password-input--default"
    >
      <ComponentExample title={basicUsageTitle()}>
        <ComponentPreview
          code={`<PasswordInput
  disabled={false}
  invalid={false}
  required={false}
  placeholder="Enter your password"
/>`}
        >
          <PasswordInput
            disabled={false}
            invalid={false}
            required={false}
            placeholder="Enter your password"
          />
        </ComponentPreview>
      </ComponentExample>

      <ComponentExample
        title={text({
          ja: '制御モード',
          en: 'Controlled',
        })}
      >
        <ComponentPreview
          code={`const [value, setValue] = useState('hunter2');

<PasswordInput
  disabled={false}
  invalid={false}
  required={false}
  onChange={(event) => setValue(event.target.value)}
  value={value}
/>`}
        >
          <PasswordInputControlledPreview />
        </ComponentPreview>
      </ComponentExample>

      <ComponentExample
        title={text({
          ja: '無効',
          en: 'Disabled',
        })}
      >
        <ComponentPreview
          code={`<PasswordInput
  defaultValue="read-only-password"
  disabled
  invalid={false}
  required={false}
/>`}
        >
          <PasswordInput
            defaultValue="read-only-password"
            disabled
            invalid={false}
            required={false}
          />
        </ComponentPreview>
      </ComponentExample>
    </ComponentPage>
  );
}
