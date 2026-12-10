import { text } from '@k8ordo/i18n';

import {
  ComponentExample,
  ComponentPage,
  basicUsageTitle,
} from '../../../../../components/component-page';
import { ComponentPreview } from '../../../../../components/component-preview';
import { pages } from '../../../../../data/components-nav';
import {
  FormActionStatePreview,
  FormBasicPreview,
} from '../../../../../demos/ui/components/form-previews';

export default function FormPage() {
  return (
    <ComponentPage
      description={pages.Form.description()}
      importCode="import { Form } from '@k8ordo/ui';"
      name="Form"
      story="components-form-form--with-action"
    >
      <ComponentExample title={basicUsageTitle()}>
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
      </ComponentExample>

      <ComponentExample
        title={text({
          ja: '`useActionState`との併用',
          en: 'With `useActionState`',
        })}
      >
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
      </ComponentExample>
    </ComponentPage>
  );
}
