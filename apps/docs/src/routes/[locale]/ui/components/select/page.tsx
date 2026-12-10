import { text } from '@k8ordo/i18n';
import { Select } from '@k8ordo/ui';

import {
  ComponentExample,
  ComponentPage,
  basicUsageTitle,
} from '../../../../../components/component-page';
import { ComponentPreview } from '../../../../../components/component-preview';
import { Rich } from '../../../../../components/rich';
import { pages } from '../../../../../data/components-nav';

import page from '../../../../../styles/page.module.css';

const options = [
  { label: 'Apple', value: 'apple' },
  { label: 'Banana', value: 'banana' },
  { label: 'Cherry', value: 'cherry' },
];

export default function SelectPage() {
  return (
    <ComponentPage
      description={pages.Select.description()}
      importCode="import { Select } from '@k8ordo/ui';"
      name="Select"
      story="components-form-select--default"
    >
      <ComponentExample title={basicUsageTitle()}>
        <ComponentPreview
          code={`const options = [
  { label: 'Apple', value: 'apple' },
  { label: 'Banana', value: 'banana' },
  { label: 'Cherry', value: 'cherry' },
];

<Select
  id="select-basic"
  aria-describedby={undefined}
  disabled={false}
  invalid={false}
  required={false}
  options={options}
/>`}
        >
          <Select
            aria-describedby={undefined}
            id="select-basic"
            disabled={false}
            invalid={false}
            required={false}
            options={options}
          />
        </ComponentPreview>
      </ComponentExample>

      <ComponentExample
        title={text({
          ja: '必須',
          en: 'Required',
        })}
      >
        <p className={page.mute}>
          <Rich>
            {text({
              ja: '`placeholder`を渡すと、値が空文字の選択肢を先頭に置きます。空の選択肢が無い`<select>`はいつもどれかが選ばれているので、`required`はこの選択肢があるときだけ働きます。この選択肢も選べるので、任意のフィールドは未選択に戻せます。',
              en: '`placeholder` puts an option whose value is the empty string first. A `<select>` without one always has a choice selected, so `required` takes effect only with it. The option stays selectable, so an optional field can go back to no choice.',
            })}
          </Rich>
        </p>
        <ComponentPreview
          code={`<Select
  id="select-required"
  aria-describedby={undefined}
  disabled={false}
  invalid={false}
  required
  options={options}
  placeholder="Choose a fruit"
/>`}
        >
          <Select
            aria-describedby={undefined}
            id="select-required"
            disabled={false}
            invalid={false}
            required
            options={options}
            placeholder="Choose a fruit"
          />
        </ComponentPreview>
      </ComponentExample>

      <ComponentExample
        title={text({
          ja: 'デフォルト値',
          en: 'Default value',
        })}
      >
        <ComponentPreview
          code={`<Select
  id="select-default-value"
  defaultValue="cherry"
  aria-describedby={undefined}
  disabled={false}
  invalid={false}
  required={false}
  options={options}
/>`}
        >
          <Select
            defaultValue="cherry"
            aria-describedby={undefined}
            id="select-default-value"
            disabled={false}
            invalid={false}
            required={false}
            options={options}
          />
        </ComponentPreview>
      </ComponentExample>

      <ComponentExample
        title={text({
          ja: '無効',
          en: 'Disabled',
        })}
      >
        <ComponentPreview
          code={`<Select
  id="select-disabled"
  aria-describedby={undefined}
  disabled
  invalid={false}
  required={false}
  options={options}
/>`}
        >
          <Select
            aria-describedby={undefined}
            id="select-disabled"
            disabled
            invalid={false}
            required={false}
            options={options}
          />
        </ComponentPreview>
      </ComponentExample>

      <ComponentExample
        title={text({
          ja: 'エラー',
          en: 'Invalid',
        })}
      >
        <ComponentPreview
          code={`<Select
  id="select-invalid"
  aria-describedby={undefined}
  disabled={false}
  invalid
  required={false}
  options={options}
/>`}
        >
          <Select
            aria-describedby={undefined}
            id="select-invalid"
            disabled={false}
            invalid
            required={false}
            options={options}
          />
        </ComponentPreview>
      </ComponentExample>
    </ComponentPage>
  );
}
