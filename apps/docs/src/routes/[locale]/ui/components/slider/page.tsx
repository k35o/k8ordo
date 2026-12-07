import { text } from '@k8ordo/i18n';
import { Anchor, Heading, Separator, Slider } from '@k8ordo/ui';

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
import styles from '../../../../../styles/pages/ui/components/slider.module.css';

export default function SliderPage() {
  return (
    <div className={page.page}>
      <PageTitle name="Slider" />
      <div className={page.stack}>
        <Heading level="h1">Slider</Heading>
        <p className={page.lead}>
          <Rich>{pages.Slider.description()}</Rich>
        </p>
        <div>
          <Anchor
            href={`${STORYBOOK_URL}/?path=/story/components-form-slider--default`}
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
        <CodeBlock code="import { Slider } from '@k8ordo/ui';" lang="ts" />
      </section>
      <Separator color="mute" />

      <section className={page.stackLg}>
        <div className={page.stack}>
          <Heading level="h2">
            <Rich>{usageTitle()}</Rich>
          </Heading>
          <ComponentPreview
            code={`<Slider
  defaultValue={50}
  disabled={false}
  invalid={false}
/>`}
          >
            <div className={styles.frame}>
              <Slider defaultValue={50} disabled={false} invalid={false} />
            </div>
          </ComponentPreview>
        </div>

        <div className={page.stack}>
          <Heading level="h3">
            <Rich>
              {text({
                ja: '最小値、最大値、ステップ',
                en: 'Min, max and step',
              })}
            </Rich>
          </Heading>
          <ComponentPreview
            code={`<Slider
  defaultValue={20}
  disabled={false}
  invalid={false}
  max={50}
  min={10}
  step={5}
/>`}
          >
            <div className={styles.frame}>
              <Slider
                defaultValue={20}
                disabled={false}
                invalid={false}
                max={50}
                min={10}
                step={5}
              />
            </div>
          </ComponentPreview>
        </div>

        <div className={page.stack}>
          <Heading level="h3">
            <Rich>{text({ ja: '無効', en: 'Disabled' })}</Rich>
          </Heading>
          <ComponentPreview
            code={`<Slider
  defaultValue={30}
  disabled
  invalid={false}
/>`}
          >
            <div className={styles.frame}>
              <Slider defaultValue={30} disabled invalid={false} />
            </div>
          </ComponentPreview>
        </div>
      </section>
      <Separator color="mute" />

      <section className={page.stack}>
        <Heading level="h2">
          <Rich>{propsTitle()}</Rich>
        </Heading>
        <PropsTable inherits={inheritsOf('Slider')} items={propsOf('Slider')} />
      </section>
    </div>
  );
}
