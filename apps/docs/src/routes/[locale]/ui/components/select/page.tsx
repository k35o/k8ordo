import { text } from '@k8ordo/i18n';
import { Select } from '@k8ordo/ui';

import {
  ComponentExample,
  ComponentPage,
  basicUsageTitle,
} from '../../../../../components/component-page';
import { ComponentPreview } from '../../../../../components/component-preview';
import { Rich } from '../../../../../components/rich';

import page from '../../../../../styles/page.module.css';

const options = [
  { label: 'Apple', value: 'apple' },
  { label: 'Banana', value: 'banana' },
  { label: 'Cherry', value: 'cherry' },
];

export default function SelectPage() {
  return (
    <ComponentPage name="Select" story="components-form-select--default">
      <ComponentExample title={basicUsageTitle()}>
        <ComponentPreview
          code={`const options = [
  { label: 'Apple', value: 'apple' },
  { label: 'Banana', value: 'banana' },
  { label: 'Cherry', value: 'cherry' },
];

<Select id="select-basic" options={options} />`}
        >
          <Select id="select-basic" options={options} />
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
  required
  options={options}
  placeholder="Choose a fruit"
/>`}
        >
          <Select
            id="select-required"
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
  options={options}
/>`}
        >
          <Select
            defaultValue="cherry"
            id="select-default-value"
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
        <ComponentPreview code='<Select id="select-disabled" disabled options={options} />'>
          <Select id="select-disabled" disabled options={options} />
        </ComponentPreview>
      </ComponentExample>

      <ComponentExample
        title={text({
          ja: 'エラー',
          en: 'Invalid',
        })}
      >
        <ComponentPreview code='<Select id="select-invalid" invalid options={options} />'>
          <Select id="select-invalid" invalid options={options} />
        </ComponentPreview>
      </ComponentExample>
    </ComponentPage>
  );
}
