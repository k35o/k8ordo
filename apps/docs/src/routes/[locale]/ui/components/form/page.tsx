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
  FormActionStatePreview,
  FormBasicPreview,
} from '../../../../../demos/ui/components/form-previews';

import page from '../../../../../styles/page.module.css';

export default function FormPage() {
  return (
    <div className={page.page}>
      <PageTitle name="Form" />
      <div className={page.stack}>
        <Heading level="h1">Form</Heading>
        <p className={page.lead}>
          <Rich>{pages.Form.description()}</Rich>
        </p>
        <div>
          <Anchor
            href={`${STORYBOOK_URL}/?path=/story/components-form-form--with-action`}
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
        <CodeBlock code="import { Form } from '@k8ordo/ui';" lang="ts" />
      </section>
      <Separator color="mute" />

      <section className={page.stackLg}>
        <div className={page.stack}>
          <Heading level="h2">
            <Rich>{usageTitle()}</Rich>
          </Heading>
          <ComponentPreview
            code={`<Form
  action={async (formData) => {
    const name = formData.get('name');
    await save(name);
  }}
>
  <FormControl
    label="Name"
    renderInput={(props) => <TextField {...props} name="name" />}
  />
  <Button type="submit">Submit</Button>
</Form>`}
          >
            <FormBasicPreview />
          </ComponentPreview>
        </div>

        <div className={page.stack}>
          <Heading level="h3">
            <Rich>
              {text({
                ja: '`useActionState`との組み合わせ',
                en: 'With `useActionState`',
              })}
            </Rich>
          </Heading>
          <ComponentPreview
            code={`const [message, formAction] = useActionState(
  async (_prev, formData) => {
    const name = formData.get('name');
    await sleep(1000);
    return \`Hello, \${name}!\`;
  },
  '',
);

return (
  <Form action={formAction}>
    <FormControl
      label="Name"
      renderInput={(props) => <TextField {...props} name="name" />}
    />
    <Button type="submit">Submit</Button>
    <p>{message}</p>
  </Form>
);`}
          >
            <FormActionStatePreview />
          </ComponentPreview>
        </div>
      </section>
      <Separator color="mute" />

      <section className={page.stack}>
        <Heading level="h2">
          <Rich>{propsTitle()}</Rich>
        </Heading>
        <PropsTable inherits={inheritsOf('Form')} items={propsOf('Form')} />
      </section>
    </div>
  );
}
