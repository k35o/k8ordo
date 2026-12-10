import { text } from '@k8ordo/i18n';

import {
  ComponentExample,
  ComponentPage,
  basicUsageTitle,
} from '../../../../../components/component-page';
import { ComponentPreview } from '../../../../../components/component-preview';
import { pages } from '../../../../../data/components-nav';
import {
  FormControlBasicPreview,
  FormControlDisabledPreview,
  FormControlErrorTextPreview,
  FormControlGroupPreview,
  FormControlHelpTextPreview,
  FormControlRequiredPreview,
} from '../../../../../demos/ui/components/form-control-previews';

export default function FormControlPage() {
  return (
    <ComponentPage
      description={pages.FormControl.description()}
      importCode="import { FormControl } from '@k8ordo/ui';"
      name="FormControl"
      story="components-form-form-control--default"
    >
      <ComponentExample title={basicUsageTitle()}>
        <ComponentPreview
          code={`<FormControl
  label="Name"
  renderInput={(props) => (
    <TextField
      {...props}
      placeholder="Enter your name"
    />
  )}
/>`}
        >
          <FormControlBasicPreview />
        </ComponentPreview>
      </ComponentExample>

      <ComponentExample
        title={text({
          ja: 'ヘルプテキスト',
          en: 'Help text',
        })}
      >
        <ComponentPreview
          code={`<FormControl
  helpText="Please enter a valid email address."
  label="Email"
  renderInput={(props) => (
    <TextField
      {...props}
      placeholder="you@example.com"
    />
  )}
/>`}
        >
          <FormControlHelpTextPreview />
        </ComponentPreview>
      </ComponentExample>

      <ComponentExample
        title={text({
          ja: 'エラーテキスト',
          en: 'Error text',
        })}
      >
        <ComponentPreview
          code={`<FormControl
  errorText="This field is required."
  label="Email"
  renderInput={(props) => (
    <TextField {...props} />
  )}
/>`}
        >
          <FormControlErrorTextPreview />
        </ComponentPreview>
      </ComponentExample>

      <ComponentExample
        title={text({
          ja: '必須',
          en: 'Required',
        })}
      >
        <ComponentPreview
          code={`<FormControl
  required
  label="Username"
  renderInput={(props) => (
    <TextField
      {...props}
      placeholder="Required field"
    />
  )}
/>`}
        >
          <FormControlRequiredPreview />
        </ComponentPreview>
      </ComponentExample>

      <ComponentExample
        title={text({
          ja: 'グループ',
          en: 'Group',
        })}
      >
        <ComponentPreview
          code={`<FormControl
  label="Plan"
  labelAs="group"
  renderInput={(props) => (
    <Radio
      {...props}
      options={[
        { value: 'free', label: 'Free' },
        { value: 'pro', label: 'Pro' },
      ]}
    />
  )}
/>`}
        >
          <FormControlGroupPreview />
        </ComponentPreview>
      </ComponentExample>

      <ComponentExample
        title={text({
          ja: '無効',
          en: 'Disabled',
        })}
      >
        <ComponentPreview
          code={`<FormControl
  disabled
  label="Username"
  renderInput={(props) => (
    <TextField
      {...props}
      placeholder="Disabled field"
    />
  )}
/>`}
        >
          <FormControlDisabledPreview />
        </ComponentPreview>
      </ComponentExample>
    </ComponentPage>
  );
}
