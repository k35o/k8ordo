import { text } from '@k8ordo/i18n';
import { Anchor, Heading, Separator, Skeleton } from '@k8ordo/ui';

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

export default function SkeletonPage() {
  return (
    <div className={page.page}>
      <PageTitle name="Skeleton" />
      <div className={page.stack}>
        <Heading level="h1">Skeleton</Heading>
        <p className={page.lead}>
          <Rich>{pages.Skeleton.description()}</Rich>
        </p>
        <div>
          <Anchor
            href={`${STORYBOOK_URL}/?path=/story/components-feedback-skeleton--default`}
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
        <CodeBlock code="import { Skeleton } from '@k8ordo/ui';" lang="ts" />
      </section>
      <Separator color="mute" />

      <section className={page.stackLg}>
        <div className={page.stack}>
          <Heading level="h2">
            <Rich>{usageTitle()}</Rich>
          </Heading>
          <ComponentPreview code="<Skeleton />">
            <Skeleton />
          </ComponentPreview>
        </div>

        <div className={page.stack}>
          <Heading level="h3">
            <Rich>{text({ ja: '形', en: 'Shapes' })}</Rich>
          </Heading>
          <ComponentPreview
            code={`<Skeleton shape="rect" />
<Skeleton shape="circle" />`}
          >
            <Skeleton shape="rect" />
            <Skeleton shape="circle" />
          </ComponentPreview>
        </div>

        <div className={page.stack}>
          <Heading level="h3">
            <Rich>{text({ ja: 'サイズ', en: 'Sizes' })}</Rich>
          </Heading>
          <ComponentPreview
            code={`<Skeleton size="sm" />
<Skeleton size="md" />
<Skeleton size="lg" />`}
          >
            <Skeleton size="sm" />
            <Skeleton size="md" />
            <Skeleton size="lg" />
          </ComponentPreview>
        </div>

        <div className={page.stack}>
          <Heading level="h3">
            <Rich>{text({ ja: 'アニメーション', en: 'Animation' })}</Rich>
          </Heading>
          <ComponentPreview
            code={`<Skeleton animate />
<Skeleton animate={false} />`}
          >
            <Skeleton animate />
            <Skeleton animate={false} />
          </ComponentPreview>
        </div>
      </section>
      <Separator color="mute" />

      <section className={page.stack}>
        <Heading level="h2">
          <Rich>{propsTitle()}</Rich>
        </Heading>
        <PropsTable
          inherits={inheritsOf('Skeleton')}
          items={propsOf('Skeleton')}
        />
      </section>
    </div>
  );
}
