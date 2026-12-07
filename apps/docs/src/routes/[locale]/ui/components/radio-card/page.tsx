import { text } from '@k8ordo/i18n';
import { Anchor, Heading, RadioCard, Separator } from '@k8ordo/ui';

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
  RadioCardControlledPreview,
  RadioCardFormPreview,
} from '../../../../../demos/ui/components/radio-card-previews';

import page from '../../../../../styles/page.module.css';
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
    <div className={page.page}>
      <PageTitle name="RadioCard" />
      <div className={page.stack}>
        <Heading level="h1">RadioCard</Heading>
        <p className={page.lead}>
          <Rich>{pages.RadioCard.description()}</Rich>
        </p>
        <div>
          <Anchor
            href={`${STORYBOOK_URL}/?path=/story/components-form-radio-card--default`}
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
        <CodeBlock code="import { RadioCard } from '@k8ordo/ui';" lang="ts" />
      </section>
      <Separator color="mute" />

      <section className={page.stackLg}>
        <div className={page.stack}>
          <Heading level="h2">
            <Rich>{usageTitle()}</Rich>
          </Heading>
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
        </div>

        <div className={page.stack}>
          <Heading level="h3">
            <Rich>{text({ ja: '既定値', en: 'Default value' })}</Rich>
          </Heading>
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
        </div>

        <div className={page.stack}>
          <Heading level="h3">
            <Rich>{text({ ja: 'フォームでの送信', en: 'In a form' })}</Rich>
          </Heading>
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
        </div>
      </section>
      <Separator color="mute" />

      <section className={page.stack}>
        <Heading level="h2">
          <Rich>{propsTitle()}</Rich>
        </Heading>
        <PropsTable
          inherits={inheritsOf('RadioCard')}
          items={propsOf('RadioCard')}
        />
      </section>
    </div>
  );
}
