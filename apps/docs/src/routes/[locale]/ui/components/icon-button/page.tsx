import { text } from '@k8ordo/i18n';
import { Anchor, Heading, IconButton, Separator } from '@k8ordo/ui';
import { XIcon } from '@k8ordo/ui/icons';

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

export default function IconButtonPage() {
  return (
    <div className={page.page}>
      <PageTitle name="IconButton" />
      <div className={page.stack}>
        <Heading level="h1">IconButton</Heading>
        <p className={page.lead}>
          <Rich>{pages.IconButton.description()}</Rich>
        </p>
        <div>
          <Anchor
            href={`${STORYBOOK_URL}/?path=/story/components-buttons-icon-button--large`}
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
        <CodeBlock code="import { IconButton } from '@k8ordo/ui';" lang="ts" />
      </section>
      <Separator color="mute" />

      <section className={page.stackLg}>
        <div className={page.stack}>
          <Heading level="h2">
            <Rich>{usageTitle()}</Rich>
          </Heading>
          <ComponentPreview
            code={`import { XIcon } from '@k8ordo/ui/icons';

<IconButton label="Close">
  <XIcon size="sm" />
</IconButton>`}
          >
            <IconButton label="Close">
              <XIcon size="sm" />
            </IconButton>
          </ComponentPreview>
        </div>

        <div className={page.stack}>
          <Heading level="h3">
            <Rich>{text({ ja: 'サイズ', en: 'Sizes' })}</Rich>
          </Heading>
          <ComponentPreview
            code={`<IconButton label="Close" size="sm">
  <XIcon size="sm" />
</IconButton>
<IconButton label="Close" size="md">
  <XIcon size="sm" />
</IconButton>
<IconButton label="Close" size="lg">
  <XIcon size="sm" />
</IconButton>`}
          >
            <IconButton label="Close" size="sm">
              <XIcon size="sm" />
            </IconButton>
            <IconButton label="Close" size="md">
              <XIcon size="sm" />
            </IconButton>
            <IconButton label="Close" size="lg">
              <XIcon size="sm" />
            </IconButton>
          </ComponentPreview>
        </div>

        <div className={page.stack}>
          <Heading level="h3">
            <Rich>
              {text({ ja: 'バリアントと色', en: 'Variants and colors' })}
            </Rich>
          </Heading>
          <ComponentPreview
            code={`<IconButton label="Close">
  <XIcon size="sm" />
</IconButton>
<IconButton color="base" label="Close" variant="solid">
  <XIcon size="sm" />
</IconButton>
<IconButton color="primary" label="Close" variant="solid">
  <XIcon size="sm" />
</IconButton>
<IconButton color="secondary" label="Close" variant="solid">
  <XIcon size="sm" />
</IconButton>`}
          >
            <IconButton label="Close">
              <XIcon size="sm" />
            </IconButton>
            <IconButton color="base" label="Close" variant="solid">
              <XIcon size="sm" />
            </IconButton>
            <IconButton color="primary" label="Close" variant="solid">
              <XIcon size="sm" />
            </IconButton>
            <IconButton color="secondary" label="Close" variant="solid">
              <XIcon size="sm" />
            </IconButton>
          </ComponentPreview>
        </div>

        <div className={page.stack}>
          <Heading level="h3">
            <Rich>{text({ ja: '無効', en: 'Disabled' })}</Rich>
          </Heading>
          <ComponentPreview
            code={`<IconButton disabled label="Close">
  <XIcon size="sm" />
</IconButton>`}
          >
            <IconButton disabled label="Close">
              <XIcon size="sm" />
            </IconButton>
          </ComponentPreview>
        </div>

        <div className={page.stack}>
          <Heading level="h3">
            <Rich>{text({ ja: 'リンク', en: 'As a link' })}</Rich>
          </Heading>
          <ComponentPreview
            code={`<IconButton href="https://example.com" label="Close">
  <XIcon size="sm" />
</IconButton>`}
          >
            <IconButton href="https://example.com" label="Close">
              <XIcon size="sm" />
            </IconButton>
          </ComponentPreview>
        </div>
      </section>
      <Separator color="mute" />

      <section className={page.stack}>
        <Heading level="h2">
          <Rich>{propsTitle()}</Rich>
        </Heading>
        <PropsTable
          inherits={inheritsOf('IconButton')}
          items={propsOf('IconButton')}
        />
      </section>
    </div>
  );
}
