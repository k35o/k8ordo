import { text } from '@k8ordo/i18n';
import { Anchor, Heading, Separator } from '@k8ordo/ui';

import { CodeBlock } from '../../../../../components/code-block';
import {
  importTitle,
  propsTitle,
  storybookLink,
  usageTitle,
} from '../../../../../components/component-page';
import { ComponentPreview } from '../../../../../components/component-preview';
import { PageTitle } from '../../../../../components/page-title';
import { PropsTable } from '../../../../../components/props-table';
import { Rich } from '../../../../../components/rich';
import { STORYBOOK_URL } from '../../../../../constants';
import { inheritsOf, propsOf } from '../../../../../data/component-props';
import { pages } from '../../../../../data/components-nav';
import {
  FormControlBasicPreview,
  FormControlDisabledPreview,
  FormControlErrorTextPreview,
  FormControlGroupPreview,
  FormControlHelpTextPreview,
  FormControlRequiredPreview,
} from '../../../../../demos/ui/components/form-control-previews';

import page from '../../../../../styles/page.module.css';

export default function FormControlPage() {
  return (
    <div className={page.page}>
      <PageTitle name="FormControl" />
      <div className={page.stack}>
        <Heading level="h1">FormControl</Heading>
        <p className={page.lead}>
          <Rich>{pages.FormControl.description()}</Rich>
        </p>
        <div>
          <Anchor
            href={`${STORYBOOK_URL}/?path=/story/components-form-form-control--default`}
            openInNewTab
          >
            <Rich>{storybookLink()}</Rich>
          </Anchor>
        </div>
      </div>
      <Separator color="mute" />

      <section className={page.stack}>
        <Heading level="h2">
          <Rich>{importTitle()}</Rich>
        </Heading>
        <CodeBlock code="import { FormControl } from '@k8ordo/ui';" lang="ts" />
      </section>
      <Separator color="mute" />

      <section className={page.stackLg}>
        <div className={page.stack}>
          <Heading level="h2">
            <Rich>{usageTitle()}</Rich>
          </Heading>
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
        </div>

        <div className={page.stack}>
          <Heading level="h3">
            <Rich>{text({ ja: 'ヘルプテキスト', en: 'Help text' })}</Rich>
          </Heading>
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
        </div>

        <div className={page.stack}>
          <Heading level="h3">
            <Rich>{text({ ja: 'エラーテキスト', en: 'Error text' })}</Rich>
          </Heading>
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
        </div>

        <div className={page.stack}>
          <Heading level="h3">
            <Rich>{text({ ja: '必須', en: 'Required' })}</Rich>
          </Heading>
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
        </div>

        <div className={page.stack}>
          <Heading level="h3">
            <Rich>{text({ ja: 'グループ', en: 'Group' })}</Rich>
          </Heading>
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
        </div>

        <div className={page.stack}>
          <Heading level="h3">
            <Rich>{text({ ja: '無効', en: 'Disabled' })}</Rich>
          </Heading>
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
        </div>
      </section>
      <Separator color="mute" />

      <section className={page.stack}>
        <Heading level="h2">
          <Rich>{propsTitle()}</Rich>
        </Heading>
        <PropsTable
          inherits={inheritsOf('FormControl')}
          items={propsOf('FormControl')}
        />
      </section>
    </div>
  );
}
