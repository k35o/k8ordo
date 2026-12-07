import { text } from '@k8ordo/i18n';
import { Anchor, Checkbox, Heading, Separator } from '@k8ordo/ui';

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
import { CheckboxControlledPreview } from '../../../../../demos/ui/components/checkbox-previews';

import page from '../../../../../styles/page.module.css';

export default function CheckboxPage() {
  return (
    <div className={page.page}>
      <PageTitle name="Checkbox" />
      <div className={page.stack}>
        <Heading level="h1">Checkbox</Heading>
        <p className={page.lead}>
          <Rich>{pages.Checkbox.description()}</Rich>
        </p>
        <div>
          <Anchor
            href={`${STORYBOOK_URL}/?path=/story/components-form-checkbox--default`}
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
        <CodeBlock code="import { Checkbox } from '@k8ordo/ui';" lang="ts" />
      </section>
      <Separator color="mute" />

      <section className={page.stackLg}>
        <div className={page.stack}>
          <Heading level="h2">
            <Rich>{usageTitle()}</Rich>
          </Heading>
          <ComponentPreview code='<Checkbox label="I agree to the terms" />'>
            <Checkbox label="I agree to the terms" />
          </ComponentPreview>
        </div>

        <div className={page.stack}>
          <Heading level="h3">
            <Rich>
              {text({ ja: '既定でチェック', en: 'Checked by default' })}
            </Rich>
          </Heading>
          <ComponentPreview code='<Checkbox defaultChecked label="Checked by default" />'>
            <Checkbox defaultChecked label="Checked by default" />
          </ComponentPreview>
        </div>

        <div className={page.stack}>
          <Heading level="h3">
            <Rich>{text({ ja: '制御モード', en: 'Controlled' })}</Rich>
          </Heading>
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
        </div>

        <div className={page.stack}>
          <Heading level="h3">
            <Rich>{text({ ja: '無効', en: 'Disabled' })}</Rich>
          </Heading>
          <ComponentPreview
            code={`<Checkbox disabled label="Unchecked disabled" />
<Checkbox defaultChecked disabled label="Checked disabled" />`}
          >
            <Checkbox disabled label="Unchecked disabled" />
            <Checkbox defaultChecked disabled label="Checked disabled" />
          </ComponentPreview>
        </div>

        <div className={page.stack}>
          <Heading level="h3">
            <Rich>{text({ ja: '必須', en: 'Required' })}</Rich>
          </Heading>
          <ComponentPreview code='<Checkbox label="I agree to the terms" required />'>
            <Checkbox label="I agree to the terms" required />
          </ComponentPreview>
        </div>

        <div className={page.stack}>
          <Heading level="h3">
            <Rich>{text({ ja: 'ヘルプテキスト', en: 'Help text' })}</Rich>
          </Heading>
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
        </div>

        <div className={page.stack}>
          <Heading level="h3">
            <Rich>{text({ ja: 'エラーテキスト', en: 'Error text' })}</Rich>
          </Heading>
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
        </div>
      </section>
      <Separator color="mute" />

      <section className={page.stack}>
        <Heading level="h2">
          <Rich>{propsTitle()}</Rich>
        </Heading>
        <PropsTable
          inherits={inheritsOf('Checkbox')}
          items={propsOf('Checkbox')}
        />
      </section>
    </div>
  );
}
