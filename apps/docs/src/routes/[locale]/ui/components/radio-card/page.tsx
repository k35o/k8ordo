import { text } from '@k8ordo/i18n';
import { RadioCard } from '@k8ordo/ui';

import {
  ComponentExample,
  ComponentPage,
  basicUsageTitle,
} from '../../../../../components/component-page';
import { ComponentPreview } from '../../../../../components/component-preview';
import { Rich } from '../../../../../components/rich';
import { pages } from '../../../../../data/components-nav';
import {
  RadioCardControlledPreview,
  RadioCardFormPreview,
} from '../../../../../demos/ui/components/radio-card-previews';

import styles from '../../../../../styles/pages/ui/components/radio-card.module.css';

const options = [
  {
    value: 'starter',
    label: 'Starter',
    description: 'A minimal setup for personal use and small prototypes.',
  },
  {
    value: 'pro',
    label: 'Pro',
    description: 'A standard setup for continuous updates and production use.',
  },
  {
    value: 'team',
    label: 'Team',
    description: 'For teams that need reviews and collaborative editing.',
  },
] as const;

export default function RadioCardPage() {
  return (
    <ComponentPage
      description={pages.RadioCard.description()}
      importCode="import { RadioCard } from '@k8ordo/ui';"
      name="RadioCard"
      story="components-form-radio-card--default"
    >
      <ComponentExample title={basicUsageTitle()}>
        <ComponentPreview
          code={`import { RadioCard } from '@k8ordo/ui';
import { useState } from 'react';

const options = [
  { value: 'starter', label: 'Starter', description: '...' },
  { value: 'pro', label: 'Pro', description: '...' },
  { value: 'team', label: 'Team', description: '...' },
];

const [value, setValue] = useState('pro');

<p id="plan-label">Choose a plan</p>
<RadioCard
  disabled={false}
  invalid={false}
  aria-labelledby="plan-label"
  changeAction={(value) => setValue(value)}
  options={options}
  value={value}
/>`}
        >
          <RadioCardControlledPreview />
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
  { value: 'starter', label: 'Starter', description: '...' },
  { value: 'pro', label: 'Pro', description: '...' },
  { value: 'team', label: 'Team', description: '...' },
];

<p id="plan-default-label">Choose a plan</p>
<RadioCard
  defaultValue="starter"
  disabled={false}
  invalid={false}
  aria-labelledby="plan-default-label"
  options={options}
/>`}
        >
          <div className={styles.frame}>
            <p className={styles.groupLabel} id="plan-default-label">
              Choose a plan
            </p>
            <RadioCard
              defaultValue="starter"
              disabled={false}
              invalid={false}
              aria-labelledby="plan-default-label"
              options={options}
            />
          </div>
        </ComponentPreview>
      </ComponentExample>

      <ComponentExample
        title={text({
          ja: 'フォームでの送信',
          en: 'In a form',
        })}
      >
        <p className={styles.note}>
          <Rich>
            {text({
              ja: '中身は本物の`input[type=radio]`です。`name`を渡すと、ブラウザが同じ名前のラジオを1つのグループにします。選んだ値は`FormData`からそのまま取り出せます。',
              en: 'The cards are real `input[type=radio]` elements. With `name`, the browser groups the radios that share it, and the chosen value comes straight out of `FormData`.',
            })}
          </Rich>
        </p>
        <ComponentPreview
          code={`const [submitted, setSubmitted] = useState<string | null>(null);

<Form
  action={(formData) => {
    const plan = formData.get('plan');
    setSubmitted(typeof plan === 'string' ? plan : null);
  }}
>
  <p id="plan-form-label">Choose a plan</p>
  <RadioCard
    defaultValue="pro"
    disabled={false}
    invalid={false}
    aria-labelledby="plan-form-label"
    name="plan"
    options={options}
  />
  <Button type="submit">Submit</Button>
</Form>`}
        >
          <RadioCardFormPreview />
        </ComponentPreview>
      </ComponentExample>
    </ComponentPage>
  );
}
