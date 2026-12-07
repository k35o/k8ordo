import { text } from '@k8ordo/i18n';
import { Anchor, Badge, Heading, Separator, Stack } from '@k8ordo/ui';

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
import styles from '../../../../../styles/pages/ui/components/stack.module.css';

const sampleItems = ['Active', 'Pending', 'Error'] as const;
const SAMPLE_TONE = ['success', 'warning', 'error'] as const;

export default function StackPage() {
  return (
    <div className={page.page}>
      <PageTitle name="Stack" />
      <div className={page.stack}>
        <Heading level="h1">Stack</Heading>
        <p className={page.lead}>
          <Rich>{pages.Stack.description()}</Rich>
        </p>
        <div>
          <Anchor
            href={`${STORYBOOK_URL}/?path=/story/components-layout-stack--default`}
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
        <CodeBlock code="import { Stack } from '@k8ordo/ui';" lang="ts" />
      </section>
      <Separator color="mute" />

      <section className={page.stackLg}>
        <div className={page.stack}>
          <Heading level="h2">
            <Rich>{usageTitle()}</Rich>
          </Heading>
          <ComponentPreview
            code={`<Stack direction="row" gap="sm">
  <Badge label="Active" tone="success" />
  <Badge label="Pending" tone="warning" />
  <Badge label="Error" tone="error" />
</Stack>`}
          >
            <Stack direction="row" gap="sm">
              {sampleItems.map((label, i) => (
                <Badge key={label} label={label} tone={SAMPLE_TONE[i]} />
              ))}
            </Stack>
          </ComponentPreview>
        </div>

        <div className={page.stack}>
          <Heading level="h3">
            <Rich>{text({ ja: '方向', en: 'Direction' })}</Rich>
          </Heading>
          <ComponentPreview
            code={`<Stack direction="column" gap="sm">…</Stack>
<Stack direction="row" gap="sm">…</Stack>`}
          >
            <Stack direction="column" gap="md">
              <Stack direction="column" gap="sm">
                {sampleItems.map((label, i) => (
                  <Badge key={label} label={label} tone={SAMPLE_TONE[i]} />
                ))}
              </Stack>
              <Stack direction="row" gap="sm">
                {sampleItems.map((label, i) => (
                  <Badge key={label} label={label} tone={SAMPLE_TONE[i]} />
                ))}
              </Stack>
            </Stack>
          </ComponentPreview>
        </div>

        <div className={page.stack}>
          <Heading level="h3">
            <Rich>{text({ ja: '間隔', en: 'Gap' })}</Rich>
          </Heading>
          <ComponentPreview code='<Stack direction="row" gap="none|sm|md|lg|xl">…</Stack>'>
            <Stack direction="column" gap="md">
              {(['none', 'sm', 'md', 'lg', 'xl'] as const).map((g) => (
                <Stack direction="row" gap={g} key={g}>
                  <Badge label={`gap=${g}`} tone="neutral" variant="outline" />
                  <Badge label="A" tone="info" />
                  <Badge label="B" tone="info" />
                  <Badge label="C" tone="info" />
                </Stack>
              ))}
            </Stack>
          </ComponentPreview>
        </div>

        <div className={page.stack}>
          <Heading level="h3">
            <Rich>{text({ ja: '整列と配分', en: 'Align and justify' })}</Rich>
          </Heading>
          <ComponentPreview code='<Stack direction="row" align="center" justify="between">…</Stack>'>
            <div className={styles.surface}>
              <Stack align="center" direction="row" gap="md" justify="between">
                <Badge label="L" tone="info" />
                <Badge label="C" tone="success" />
                <Badge label="R" tone="warning" />
              </Stack>
            </div>
          </ComponentPreview>
        </div>
      </section>
      <Separator color="mute" />

      <section className={page.stack}>
        <Heading level="h2">
          <Rich>{propsTitle()}</Rich>
        </Heading>
        <PropsTable inherits={inheritsOf('Stack')} items={propsOf('Stack')} />
      </section>
    </div>
  );
}
