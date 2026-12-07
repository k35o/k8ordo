import { text } from '@k8ordo/i18n';
import { Anchor, Code, Heading, Separator } from '@k8ordo/ui';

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

export default function CodePage() {
  return (
    <div className={page.page}>
      <PageTitle name="Code" />
      <div className={page.stack}>
        <Heading level="h1">Code</Heading>
        <p className={page.lead}>
          <Rich>{pages.Code.description()}</Rich>
        </p>
        <div>
          <Anchor
            href={`${STORYBOOK_URL}/?path=/story/components-data-display-code--default`}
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
        <CodeBlock code="import { Code } from '@k8ordo/ui';" lang="ts" />
      </section>
      <Separator color="mute" />

      <section className={page.stackLg}>
        <div className={page.stack}>
          <Heading level="h2">
            <Rich>{usageTitle()}</Rich>
          </Heading>
          <ComponentPreview
            code={`<p>
  Use the <Code>console.log()</Code> function
  to output values.
</p>`}
          >
            <p>
              Use the <Code>console.log()</Code> function to output values.
            </p>
          </ComponentPreview>
        </div>

        <div className={page.stack}>
          <Heading level="h3">
            <Rich>{text({ ja: '色の値の見本', en: 'Color values' })}</Rich>
          </Heading>
          <ComponentPreview
            code={`<Code>#ff6347</Code>
<Code>#3498db</Code>
<Code>background: #22c55e</Code>`}
          >
            <Code>#ff6347</Code>
            <Code>#3498db</Code>
            <Code>background: #22c55e</Code>
          </ComponentPreview>
        </div>
      </section>
      <Separator color="mute" />

      <section className={page.stack}>
        <Heading level="h2">
          <Rich>{propsTitle()}</Rich>
        </Heading>
        <PropsTable inherits={inheritsOf('Code')} items={propsOf('Code')} />
      </section>
    </div>
  );
}
