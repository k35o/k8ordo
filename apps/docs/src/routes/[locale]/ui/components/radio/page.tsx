import { text } from '@k8ordo/i18n';
import { Radio } from '@k8ordo/ui';

import {
  ComponentExample,
  ComponentPage,
  basicUsageTitle,
} from '../../../../../components/component-page';
import { ComponentPreview } from '../../../../../components/component-preview';
import { pages } from '../../../../../data/components-nav';
import { RadioControlledPreview } from '../../../../../demos/ui/components/radio-previews';

import styles from '../../../../../styles/pages/ui/components/radio.module.css';

const options = [
  { label: 'React', value: 'react' },
  { label: 'Vue', value: 'vue' },
  { label: 'Svelte', value: 'svelte' },
] as const;

export default function RadioPage() {
  return (
    <ComponentPage
      description={pages.Radio.description()}
      importCode="import { Radio } from '@k8ordo/ui';"
      name="Radio"
      story="components-form-radio--default"
    >
      <ComponentExample title={basicUsageTitle()}>
        <ComponentPreview
          code={`import { Radio } from '@k8ordo/ui';

const options = [
  { label: 'React', value: 'react' },
  { label: 'Vue', value: 'vue' },
  { label: 'Svelte', value: 'svelte' },
];

<p id="radio-label">Framework</p>
<Radio
  defaultValue="vue"
  disabled={false}
  aria-labelledby="radio-label"
  options={options}
/>`}
        >
          <div className={styles.frame}>
            <p className={styles.groupLabel} id="radio-label">
              Framework
            </p>
            <Radio
              defaultValue="vue"
              disabled={false}
              aria-labelledby="radio-label"
              options={options}
            />
          </div>
        </ComponentPreview>
      </ComponentExample>

      <ComponentExample
        title={text({
          ja: '制御モード',
          en: 'Controlled',
        })}
      >
        <ComponentPreview
          code={`const [value, setValue] = useState('react');

<p id="radio-controlled-label">Framework</p>
<Radio
  disabled={false}
  aria-labelledby="radio-controlled-label"
  changeAction={(value) => setValue(value)}
  options={options}
  value={value}
/>`}
        >
          <RadioControlledPreview />
        </ComponentPreview>
      </ComponentExample>

      <ComponentExample
        title={text({
          ja: '無効',
          en: 'Disabled',
        })}
      >
        <ComponentPreview
          code={`<p id="radio-disabled-label">Framework</p>
<Radio
  defaultValue="vue"
  disabled
  aria-labelledby="radio-disabled-label"
  options={options}
/>`}
        >
          <div className={styles.frame}>
            <p className={styles.groupLabel} id="radio-disabled-label">
              Framework
            </p>
            <Radio
              defaultValue="vue"
              disabled
              aria-labelledby="radio-disabled-label"
              options={options}
            />
          </div>
        </ComponentPreview>
      </ComponentExample>
    </ComponentPage>
  );
}
