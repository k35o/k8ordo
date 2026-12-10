import { text } from '@k8ordo/i18n';
import { CheckboxCard } from '@k8ordo/ui';

import {
  ComponentExample,
  ComponentPage,
  basicUsageTitle,
} from '../../../../../components/component-page';
import { ComponentPreview } from '../../../../../components/component-preview';
import { pages } from '../../../../../data/components-nav';
import { CheckboxCardControlledPreview } from '../../../../../demos/ui/components/checkbox-card-previews';

import styles from '../../../../../styles/pages/ui/components/checkbox-card.module.css';

const options = [
  {
    value: 'history',
    label: 'Version history',
    description: 'Keep every change and roll back when needed.',
  },
  {
    value: 'comments',
    label: 'Inline comments',
    description: 'Leave feedback directly on each section.',
  },
  {
    value: 'share',
    label: 'Share links',
    description: 'Publish read-only share links in seconds.',
  },
] as const;

export default function CheckboxCardPage() {
  return (
    <ComponentPage
      description={pages.CheckboxCard.description()}
      importCode="import { CheckboxCard } from '@k8ordo/ui';"
      name="CheckboxCard"
      story="components-form-checkbox-card--default"
    >
      <ComponentExample title={basicUsageTitle()}>
        <ComponentPreview
          code={`import { CheckboxCard } from '@k8ordo/ui';
import { useState } from 'react';

const options = [
  {
    value: 'history',
    label: 'Version history',
    description: 'Keep every change and roll back when needed.',
  },
  {
    value: 'comments',
    label: 'Inline comments',
    description: 'Leave feedback directly on each section.',
  },
  {
    value: 'share',
    label: 'Share links',
    description: 'Publish read-only share links in seconds.',
  },
];

const [value, setValue] = useState(['comments']);

<p id="features-label">Choose features to enable</p>
<CheckboxCard
  disabled={false}
  invalid={false}
  aria-labelledby="features-label"
  changeAction={setValue}
  options={options}
  value={value}
/>`}
        >
          <CheckboxCardControlledPreview />
        </ComponentPreview>
      </ComponentExample>

      <ComponentExample
        title={text({
          ja: 'デフォルト値',
          en: 'Default value',
        })}
      >
        <ComponentPreview
          code={`const options = [
  {
    value: 'history',
    label: 'Version history',
    description: 'Keep every change and roll back when needed.',
  },
  {
    value: 'comments',
    label: 'Inline comments',
    description: 'Leave feedback directly on each section.',
  },
  {
    value: 'share',
    label: 'Share links',
    description: 'Publish read-only share links in seconds.',
  },
];

<p id="features-default-label">Choose features to enable</p>
<CheckboxCard
  defaultValue={['history', 'share']}
  disabled={false}
  invalid={false}
  aria-labelledby="features-default-label"
  options={options}
/>`}
        >
          <div className={styles.frame}>
            <p className={styles.groupLabel} id="features-default-label">
              Choose features to enable
            </p>
            <CheckboxCard
              defaultValue={['history', 'share']}
              disabled={false}
              invalid={false}
              aria-labelledby="features-default-label"
              options={options}
            />
          </div>
        </ComponentPreview>
      </ComponentExample>
    </ComponentPage>
  );
}
