import { text } from '@k8ordo/i18n';
import { Anchor, Badge, Heading, Separator } from '@k8ordo/ui';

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

export default function BadgePage() {
  return (
    <div className={page.page}>
      <PageTitle name="Badge" />
      <div className={page.stack}>
        <Heading level="h1">Badge</Heading>
        <p className={page.lead}>
          <Rich>{pages.Badge.description()}</Rich>
        </p>
        <div>
          <Anchor
            href={`${STORYBOOK_URL}/?path=/story/components-data-display-badge--default`}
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
        <CodeBlock code="import { Badge } from '@k8ordo/ui';" lang="ts" />
      </section>
      <Separator color="mute" />

      <section className={page.stackLg}>
        <div className={page.stack}>
          <Heading level="h2">
            <Rich>{usageTitle()}</Rich>
          </Heading>
          <ComponentPreview code='<Badge label="New" />'>
            <Badge label="New" />
          </ComponentPreview>
        </div>

        <div className={page.stack}>
          <Heading level="h3">
            <Rich>{text({ ja: 'トーン', en: 'Tones' })}</Rich>
          </Heading>
          <ComponentPreview
            code={`<Badge label="Neutral" />
<Badge label="Info" tone="info" />
<Badge label="Success" tone="success" />
<Badge label="Warning" tone="warning" />
<Badge label="Error" tone="error" />`}
          >
            <Badge label="Neutral" />
            <Badge label="Info" tone="info" />
            <Badge label="Success" tone="success" />
            <Badge label="Warning" tone="warning" />
            <Badge label="Error" tone="error" />
          </ComponentPreview>
        </div>

        <div className={page.stack}>
          <Heading level="h3">
            <Rich>{text({ ja: 'バリアント', en: 'Variants' })}</Rich>
          </Heading>
          <ComponentPreview
            code={`<Badge label="Solid" tone="success" />
<Badge label="Outline" tone="success" variant="outline" />`}
          >
            <Badge label="Solid" tone="success" />
            <Badge label="Outline" tone="success" variant="outline" />
          </ComponentPreview>
        </div>

        <div className={page.stack}>
          <Heading level="h3">
            <Rich>{text({ ja: 'インタラクティブ', en: 'Interactive' })}</Rich>
          </Heading>
          <ComponentPreview
            code={`<Badge interactive label="Neutral Solid" />
<Badge interactive label="Neutral Outline" variant="outline" />
<Badge interactive label="Info Solid" tone="info" />
<Badge interactive label="Info Outline" tone="info" variant="outline" />
<Badge interactive label="Success Solid" tone="success" />
<Badge interactive label="Success Outline" tone="success" variant="outline" />
<Badge interactive label="Warning Solid" tone="warning" />
<Badge interactive label="Warning Outline" tone="warning" variant="outline" />
<Badge interactive label="Error Solid" tone="error" />
<Badge interactive label="Error Outline" tone="error" variant="outline" />`}
          >
            <Badge interactive label="Neutral Solid" />
            <Badge interactive label="Neutral Outline" variant="outline" />
            <Badge interactive label="Info Solid" tone="info" />
            <Badge
              interactive
              label="Info Outline"
              tone="info"
              variant="outline"
            />
            <Badge interactive label="Success Solid" tone="success" />
            <Badge
              interactive
              label="Success Outline"
              tone="success"
              variant="outline"
            />
            <Badge interactive label="Warning Solid" tone="warning" />
            <Badge
              interactive
              label="Warning Outline"
              tone="warning"
              variant="outline"
            />
            <Badge interactive label="Error Solid" tone="error" />
            <Badge
              interactive
              label="Error Outline"
              tone="error"
              variant="outline"
            />
          </ComponentPreview>
        </div>
      </section>
      <Separator color="mute" />

      <section className={page.stack}>
        <Heading level="h2">
          <Rich>{propsTitle()}</Rich>
        </Heading>
        <PropsTable inherits={inheritsOf('Badge')} items={propsOf('Badge')} />
      </section>
    </div>
  );
}
