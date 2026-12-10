import { text } from '@k8ordo/i18n';
import { Switch } from '@k8ordo/ui';

import {
  ComponentExample,
  ComponentPage,
  basicUsageTitle,
} from '../../../../../components/component-page';
import { ComponentPreview } from '../../../../../components/component-preview';
import { pages } from '../../../../../data/components-nav';
import { SwitchControlledPreview } from '../../../../../demos/ui/components/switch-previews';

export default function SwitchPage() {
  return (
    <ComponentPage
      description={pages.Switch.description()}
      importCode="import { Switch } from '@k8ordo/ui';"
      name="Switch"
      story="components-form-switch--default"
    >
      <ComponentExample title={basicUsageTitle()}>
        <ComponentPreview
          code={`<Switch
  disabled={false}
  invalid={false}
  required={false}
  label="Email notifications"
/>`}
        >
          <Switch
            disabled={false}
            invalid={false}
            required={false}
            label="Email notifications"
          />
        </ComponentPreview>
      </ComponentExample>

      <ComponentExample
        title={text({
          ja: 'デフォルトでオン',
          en: 'On by default',
        })}
      >
        <ComponentPreview
          code={`<Switch
  defaultChecked
  disabled={false}
  invalid={false}
  required={false}
  label="Automatic backups"
/>`}
        >
          <Switch
            defaultChecked
            disabled={false}
            invalid={false}
            required={false}
            label="Automatic backups"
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
          code={`const [checked, setChecked] = useState(false);

<Switch
  checked={checked}
  disabled={false}
  invalid={false}
  required={false}
  label="Controlled switch"
  changeAction={(next) => setChecked(next)}
/>`}
        >
          <SwitchControlledPreview />
        </ComponentPreview>
      </ComponentExample>

      <ComponentExample
        title={text({
          ja: '無効',
          en: 'Disabled',
        })}
      >
        <ComponentPreview
          code={`<Switch disabled invalid={false} required={false} label="Airplane mode" />
<Switch defaultChecked disabled invalid={false} required={false} label="Offline sync" />`}
        >
          <Switch
            disabled
            invalid={false}
            required={false}
            label="Airplane mode"
          />
          <Switch
            defaultChecked
            disabled
            invalid={false}
            required={false}
            label="Offline sync"
          />
        </ComponentPreview>
      </ComponentExample>

      <ComponentExample
        title={text({
          ja: '必須',
          en: 'Required',
        })}
      >
        <ComponentPreview code='<Switch label="Two-factor sign-in" required />'>
          <Switch label="Two-factor sign-in" required />
        </ComponentPreview>
      </ComponentExample>

      <ComponentExample
        title={text({
          ja: 'ヘルプテキスト',
          en: 'Help text',
        })}
      >
        <ComponentPreview
          code={`<Switch
  helpText="Turning it off stops sharing at once."
  label="Share with guests"
/>`}
        >
          <Switch
            helpText="Turning it off stops sharing at once."
            label="Share with guests"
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
          code={`<Switch
  errorText="An admin has to approve sharing first."
  label="Share with guests"
/>`}
        >
          <Switch
            errorText="An admin has to approve sharing first."
            label="Share with guests"
          />
        </ComponentPreview>
      </ComponentExample>
    </ComponentPage>
  );
}
