import { text } from '@k8ordo/i18n';
import { Anchor, Heading, Separator, Switch } from '@k8ordo/ui';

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
import { SwitchControlledPreview } from '../../../../../demos/ui/components/switch-previews';

import page from '../../../../../styles/page.module.css';

export default function SwitchPage() {
  return (
    <div className={page.page}>
      <PageTitle name="Switch" />
      <div className={page.stack}>
        <Heading level="h1">Switch</Heading>
        <p className={page.lead}>
          <Rich>{pages.Switch.description()}</Rich>
        </p>
        <div>
          <Anchor
            href={`${STORYBOOK_URL}/?path=/story/components-form-switch--default`}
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
        <CodeBlock code="import { Switch } from '@k8ordo/ui';" lang="ts" />
      </section>
      <Separator color="mute" />

      <section className={page.stackLg}>
        <div className={page.stack}>
          <Heading level="h2">
            <Rich>{usageTitle()}</Rich>
          </Heading>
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
        </div>

        <div className={page.stack}>
          <Heading level="h3">
            <Rich>{text({ ja: '既定でオン', en: 'On by default' })}</Rich>
          </Heading>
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
        </div>

        <div className={page.stack}>
          <Heading level="h3">
            <Rich>{text({ ja: '制御モード', en: 'Controlled' })}</Rich>
          </Heading>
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
        </div>

        <div className={page.stack}>
          <Heading level="h3">
            <Rich>{text({ ja: '無効', en: 'Disabled' })}</Rich>
          </Heading>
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
        </div>

        <div className={page.stack}>
          <Heading level="h3">
            <Rich>{text({ ja: '必須', en: 'Required' })}</Rich>
          </Heading>
          <ComponentPreview code='<Switch label="Two-factor sign-in" required />'>
            <Switch label="Two-factor sign-in" required />
          </ComponentPreview>
        </div>

        <div className={page.stack}>
          <Heading level="h3">
            <Rich>{text({ ja: 'ヘルプテキスト', en: 'Help text' })}</Rich>
          </Heading>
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
        </div>

        <div className={page.stack}>
          <Heading level="h3">
            <Rich>{text({ ja: 'エラーテキスト', en: 'Error text' })}</Rich>
          </Heading>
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
        </div>
      </section>
      <Separator color="mute" />

      <section className={page.stack}>
        <Heading level="h2">
          <Rich>{propsTitle()}</Rich>
        </Heading>
        <PropsTable inherits={inheritsOf('Switch')} items={propsOf('Switch')} />
      </section>
    </div>
  );
}
