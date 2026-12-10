import { text } from '@k8ordo/i18n';

import {
  ComponentExample,
  ComponentPage,
  basicUsageTitle,
} from '../../../../../components/component-page';
import { ComponentPreview } from '../../../../../components/component-preview';
import { pages } from '../../../../../data/components-nav';
import {
  AutocompleteBasicPreview,
  AutocompleteDisabledPreview,
  AutocompleteInvalidPreview,
  AutocompleteMultiplePreview,
  AutocompleteRequiredPreview,
} from '../../../../../demos/ui/components/autocomplete-previews';

export default function AutocompletePage() {
  return (
    <ComponentPage
      description={pages.Autocomplete.description()}
      importCode="import { Autocomplete } from '@k8ordo/ui';"
      name="Autocomplete"
      story="components-form-autocomplete--default"
    >
      <ComponentExample title={basicUsageTitle()}>
        <ComponentPreview
          code={`const [value, setValue] = useState<string[]>([]);

const options = [
  { label: 'Apple', value: 'apple' },
  { label: 'Banana', value: 'banana' },
  { label: 'Cherry', value: 'cherry' },
  { label: 'Grape', value: 'grape' },
  { label: 'Orange', value: 'orange' },
];

<Autocomplete
  id="autocomplete-basic"
  aria-describedby={undefined}
  disabled={false}
  invalid={false}
  required={false}
  changeAction={setValue}
  options={options}
  value={value}
/>`}
        >
          <AutocompleteBasicPreview />
        </ComponentPreview>
      </ComponentExample>

      <ComponentExample
        title={text({
          ja: '必須',
          en: 'Required',
        })}
      >
        <ComponentPreview
          code={`<Autocomplete
  id="autocomplete-required"
  aria-describedby={undefined}
  disabled={false}
  invalid={false}
  required
  changeAction={setValue}
  options={options}
  value={value}
/>`}
        >
          <AutocompleteRequiredPreview />
        </ComponentPreview>
      </ComponentExample>

      <ComponentExample
        title={text({
          ja: '複数選択',
          en: 'Multiple selection',
        })}
      >
        <ComponentPreview
          code={`const [value, setValue] = useState<string[]>(['apple', 'cherry']);

<Autocomplete
  id="autocomplete-multiple"
  aria-describedby={undefined}
  disabled={false}
  invalid={false}
  required={false}
  changeAction={setValue}
  options={options}
  value={value}
/>`}
        >
          <AutocompleteMultiplePreview />
        </ComponentPreview>
      </ComponentExample>

      <ComponentExample
        title={text({
          ja: '無効',
          en: 'Disabled',
        })}
      >
        <ComponentPreview
          code={`<Autocomplete
  id="autocomplete-disabled"
  aria-describedby={undefined}
  disabled
  invalid={false}
  required={false}
  changeAction={setValue}
  options={options}
  value={['apple']}
/>`}
        >
          <AutocompleteDisabledPreview />
        </ComponentPreview>
      </ComponentExample>

      <ComponentExample
        title={text({
          ja: 'エラー',
          en: 'Invalid',
        })}
      >
        <ComponentPreview
          code={`<Autocomplete
  id="autocomplete-invalid"
  aria-describedby={undefined}
  disabled={false}
  invalid
  required={false}
  changeAction={setValue}
  options={options}
  value={value}
/>`}
        >
          <AutocompleteInvalidPreview />
        </ComponentPreview>
      </ComponentExample>
    </ComponentPage>
  );
}
