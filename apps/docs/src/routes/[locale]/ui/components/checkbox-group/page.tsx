import { text } from '@k8ordo/i18n';
import { CheckboxGroup } from '@k8ordo/ui';

import {
  ComponentExample,
  ComponentPage,
  basicUsageTitle,
} from '../../../../../components/component-page';
import { ComponentPreview } from '../../../../../components/component-preview';
import { pages } from '../../../../../data/components-nav';
import { CheckboxGroupControlledPreview } from '../../../../../demos/ui/components/checkbox-group-previews';

import styles from '../../../../../styles/pages/ui/components/checkbox-group.module.css';

const FRAMEWORKS = [
  { value: 'react', label: 'React' },
  { value: 'vue', label: 'Vue' },
  { value: 'svelte', label: 'Svelte' },
] as const;

const FRAMEWORKS_CODE = `const FRAMEWORKS = [
  { value: 'react', label: 'React' },
  { value: 'vue', label: 'Vue' },
  { value: 'svelte', label: 'Svelte' },
];`;

export default function CheckboxGroupPage() {
  return (
    <ComponentPage
      description={pages.CheckboxGroup.description()}
      importCode="import { CheckboxGroup } from '@k8ordo/ui';"
      name="CheckboxGroup"
      story="components-form-checkbox-group--default"
    >
      <ComponentExample title={basicUsageTitle()}>
        <ComponentPreview
          code={`${FRAMEWORKS_CODE}

const [value, setValue] = useState(['react']);

<p id="frameworks-label">Frameworks</p>
<CheckboxGroup
  aria-labelledby="frameworks-label"
  name="frameworks"
  changeAction={setValue}
  options={FRAMEWORKS}
  value={value}
/>`}
        >
          <CheckboxGroupControlledPreview />
        </ComponentPreview>
      </ComponentExample>

      <ComponentExample
        title={text({
          ja: 'デフォルト値',
          en: 'Default value',
        })}
      >
        <ComponentPreview
          code={`<p id="frameworks-default-label">Frameworks</p>
<CheckboxGroup
  aria-labelledby="frameworks-default-label"
  defaultValue={['vue']}
  name="frameworks-default"
  options={FRAMEWORKS}
/>`}
        >
          <div>
            <p className={styles.groupLabel} id="frameworks-default-label">
              Frameworks
            </p>
            <CheckboxGroup
              aria-labelledby="frameworks-default-label"
              defaultValue={['vue']}
              name="frameworks-default"
              options={FRAMEWORKS}
            />
          </div>
        </ComponentPreview>
      </ComponentExample>

      <ComponentExample
        title={text({
          ja: '無効',
          en: 'Disabled',
        })}
      >
        <ComponentPreview
          code={`<p id="frameworks-disabled-label">Frameworks</p>
<CheckboxGroup
  aria-labelledby="frameworks-disabled-label"
  defaultValue={['vue']}
  disabled
  name="frameworks-disabled"
  options={FRAMEWORKS}
/>`}
        >
          <div>
            <p className={styles.groupLabel} id="frameworks-disabled-label">
              Frameworks
            </p>
            <CheckboxGroup
              aria-labelledby="frameworks-disabled-label"
              defaultValue={['vue']}
              disabled
              name="frameworks-disabled"
              options={FRAMEWORKS}
            />
          </div>
        </ComponentPreview>
      </ComponentExample>
    </ComponentPage>
  );
}
