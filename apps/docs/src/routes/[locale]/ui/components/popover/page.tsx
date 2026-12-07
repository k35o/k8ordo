import { text } from '@k8ordo/i18n';
import { Anchor, Heading, Separator } from '@k8ordo/ui';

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
import { propsOf } from '../../../../../data/component-props';
import { pages } from '../../../../../data/components-nav';
import {
  PopoverBasicPreview,
  PopoverPlacementPreview,
} from '../../../../../demos/ui/components/popover-previews';

import page from '../../../../../styles/page.module.css';

export default function PopoverPage() {
  return (
    <div className={page.page}>
      <PageTitle name="Popover" />
      <div className={page.stack}>
        <Heading level="h1">Popover</Heading>
        <p className={page.lead}>
          <Rich>{pages.Popover.description()}</Rich>
        </p>
        <div>
          <Anchor
            href={`${STORYBOOK_URL}/?path=/story/components-overlays-popover--default`}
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
        <CodeBlock code="import { Popover } from '@k8ordo/ui';" lang="ts" />
      </section>
      <Separator color="mute" />

      <section className={page.stackLg}>
        <div className={page.stack}>
          <Heading level="h2">
            <Rich>{usageTitle()}</Rich>
          </Heading>
          <ComponentPreview
            code={`<Popover.Root>
  <Popover.Trigger
    renderItem={(props) => (
      <Button {...props} type="button">
        Open Popover
      </Button>
    )}
  />
  <Popover.Content label="Details">
    <p className={styles.body}>Popover content goes here.</p>
  </Popover.Content>
</Popover.Root>`}
          >
            <PopoverBasicPreview />
          </ComponentPreview>
        </div>

        <div className={page.stack}>
          <Heading level="h3">
            <Rich>{text({ ja: '配置', en: 'Placement' })}</Rich>
          </Heading>
          <ComponentPreview
            code={`<Popover.Root placement="top">
  <Popover.Trigger
    renderItem={(props) => (
      <Button {...props} type="button">Top</Button>
    )}
  />
  <Popover.Content label="Top placement">
    <p className={styles.body}>Top placement</p>
  </Popover.Content>
</Popover.Root>`}
          >
            <PopoverPlacementPreview />
          </ComponentPreview>
        </div>
      </section>
      <Separator color="mute" />

      <section className={page.stack}>
        <Heading level="h2">
          <Rich>{propsTitle()}</Rich>
        </Heading>
        <Heading level="h3">Popover.Root</Heading>
        <PropsTable items={propsOf('Popover.Root')} />
        <Heading level="h3">Popover.Trigger</Heading>
        <PropsTable items={propsOf('Popover.Trigger')} />
        <Heading level="h3">Popover.Content</Heading>
        <PropsTable items={propsOf('Popover.Content')} />
      </section>
    </div>
  );
}
