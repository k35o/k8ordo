import { text } from '@k8ordo/i18n';
import { Checkbox } from '@k8ordo/ui';

import {
  ComponentExample,
  ComponentPage,
  basicUsageTitle,
} from '../../../../../components/component-page';
import { ComponentPreview } from '../../../../../components/component-preview';
import { pages } from '../../../../../data/components-nav';
import { CheckboxControlledPreview } from '../../../../../demos/ui/components/checkbox-previews';

export default function CheckboxPage() {
  return (
    <ComponentPage
      description={pages.Checkbox.description()}
      importCode="import { Checkbox } from '@k8ordo/ui';"
      name="Checkbox"
      story="components-form-checkbox--default"
    >
      <ComponentExample title={basicUsageTitle()}>
        <ComponentPreview code='<Checkbox label="I agree to the terms" />'>
          <Checkbox label="I agree to the terms" />
        </ComponentPreview>
      </ComponentExample>

      <ComponentExample
        title={text({
          ja: 'デフォルトでチェック',
          en: 'Checked by default',
        })}
      >
        <ComponentPreview code='<Checkbox defaultChecked label="Checked by default" />'>
          <Checkbox defaultChecked label="Checked by default" />
        </ComponentPreview>
      </ComponentExample>

      <ComponentExample
        title={text({
          ja: '制御モード',
          en: 'Controlled',
        })}
      >
        <ComponentPreview
          code={`const [checked, setChecked] = useState(false);

<Checkbox
  checked={checked}
  label="Controlled checkbox"
  changeAction={(checked) => setChecked(checked)}
/>`}
        >
          <CheckboxControlledPreview />
        </ComponentPreview>
      </ComponentExample>

      <ComponentExample
        title={text({
          ja: '無効',
          en: 'Disabled',
        })}
      >
        <ComponentPreview
          code={`<Checkbox disabled label="Unchecked disabled" />
<Checkbox defaultChecked disabled label="Checked disabled" />`}
        >
          <Checkbox disabled label="Unchecked disabled" />
          <Checkbox defaultChecked disabled label="Checked disabled" />
        </ComponentPreview>
      </ComponentExample>

      <ComponentExample
        title={text({
          ja: '必須',
          en: 'Required',
        })}
      >
        <ComponentPreview code='<Checkbox label="I agree to the terms" required />'>
          <Checkbox label="I agree to the terms" required />
        </ComponentPreview>
      </ComponentExample>

      <ComponentExample
        title={text({
          ja: 'ヘルプテキスト',
          en: 'Help text',
        })}
      >
        <ComponentPreview
          code={`<Checkbox
  helpText="You can turn this off in settings."
  label="Email me about new releases"
/>`}
        >
          <Checkbox
            helpText="You can turn this off in settings."
            label="Email me about new releases"
          />
        </ComponentPreview>
      </ComponentExample>

      <ComponentExample
        title={text({
          ja: 'エラーテキスト',
          en: 'Error text',
        })}
      >
        <ComponentPreview
          code={`<Checkbox
  errorText="Agree to the terms to continue."
  label="I agree to the terms"
/>`}
        >
          <Checkbox
            errorText="Agree to the terms to continue."
            label="I agree to the terms"
          />
        </ComponentPreview>
      </ComponentExample>
    </ComponentPage>
  );
}
