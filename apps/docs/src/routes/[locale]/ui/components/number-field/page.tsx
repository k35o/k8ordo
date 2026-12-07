import { text } from '@k8ordo/i18n';
import { Anchor, Heading, NumberField, Separator } from '@k8ordo/ui';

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

import page from '../../../../../styles/page.module.css';

export default function NumberFieldPage() {
  return (
    <div className={page.page}>
      <PageTitle name="NumberField" />
      <div className={page.stack}>
        <Heading level="h1">NumberField</Heading>
        <p className={page.lead}>
          <Rich>{pages.NumberField.description()}</Rich>
        </p>
        <div>
          <Anchor
            href={`${STORYBOOK_URL}/?path=/story/components-form-number-field--default`}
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
        <CodeBlock code="import { NumberField } from '@k8ordo/ui';" lang="ts" />
      </section>
      <Separator color="mute" />

      <section className={page.stackLg}>
        <div className={page.stack}>
          <Heading level="h2">
            <Rich>{usageTitle()}</Rich>
          </Heading>
          <ComponentPreview
            code={`<NumberField
  disabled={false}
  invalid={false}
  required={false}
/>`}
          >
            <NumberField disabled={false} invalid={false} required={false} />
          </ComponentPreview>
        </div>

        <div className={page.stack}>
          <Heading level="h3">
            <Rich>
              {text({ ja: 'ステップと小数の桁数', en: 'Step and precision' })}
            </Rich>
          </Heading>
          <ComponentPreview
            code={`<NumberField
  disabled={false}
  invalid={false}
  required={false}
  precision={2}
  step={0.25}
/>`}
          >
            <NumberField
              disabled={false}
              invalid={false}
              required={false}
              precision={2}
              step={0.25}
            />
          </ComponentPreview>
        </div>

        <div className={page.stack}>
          <Heading level="h3">
            <Rich>{text({ ja: '最小値と最大値', en: 'Min and max' })}</Rich>
          </Heading>
          <p className={page.mute}>
            <Rich>
              {text({
                ja: '範囲の外の値は、フォーカスを外したときと`Enter`を押したときに範囲に収めます。`Enter`でフォームを送信するときも、範囲に収めた値が送られます。',
                en: 'An out-of-range value is clamped into range when the field is left and when `Enter` is pressed in it, so a form submitted with `Enter` sends the clamped value.',
              })}
            </Rich>
          </p>
          <ComponentPreview
            code={`<NumberField
  disabled={false}
  invalid={false}
  required={false}
  max={10}
  min={0}
  step={1}
/>`}
          >
            <NumberField
              disabled={false}
              invalid={false}
              required={false}
              max={10}
              min={0}
              step={1}
            />
          </ComponentPreview>
        </div>

        <div className={page.stack}>
          <Heading level="h3">
            <Rich>{text({ ja: '無効', en: 'Disabled' })}</Rich>
          </Heading>
          <ComponentPreview
            code={`<NumberField
  disabled
  invalid={false}
  required={false}
/>`}
          >
            <NumberField disabled invalid={false} required={false} />
          </ComponentPreview>
        </div>

        <div className={page.stack}>
          <Heading level="h3">
            <Rich>{text({ ja: 'エラー', en: 'Invalid' })}</Rich>
          </Heading>
          <ComponentPreview
            code={`<NumberField
  disabled={false}
  invalid
  required={false}
/>`}
          >
            <NumberField disabled={false} invalid required={false} />
          </ComponentPreview>
        </div>
      </section>
      <Separator color="mute" />

      <section className={page.stack}>
        <Heading level="h2">
          <Rich>{propsTitle()}</Rich>
        </Heading>
        <PropsTable
          inherits={inheritsOf('NumberField')}
          items={propsOf('NumberField')}
        />
      </section>
    </div>
  );
}
