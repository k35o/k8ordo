import { text } from '@k8ordo/i18n';
import { Anchor, Avatar, Heading, Separator } from '@k8ordo/ui';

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

export default function AvatarPage() {
  return (
    <div className={page.page}>
      <PageTitle name="Avatar" />
      <div className={page.stack}>
        <Heading level="h1">Avatar</Heading>
        <p className={page.lead}>
          <Rich>{pages.Avatar.description()}</Rich>
        </p>
        <div>
          <Anchor
            href={`${STORYBOOK_URL}/?path=/story/components-data-display-avatar--default`}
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
        <CodeBlock code="import { Avatar } from '@k8ordo/ui';" lang="ts" />
      </section>
      <Separator color="mute" />

      <section className={page.stackLg}>
        <div className={page.stack}>
          <Heading level="h2">
            <Rich>{usageTitle()}</Rich>
          </Heading>
          <ComponentPreview code='<Avatar name="Ada Lovelace" />'>
            <Avatar name="Ada Lovelace" />
          </ComponentPreview>
        </div>

        <div className={page.stack}>
          <Heading level="h3">
            <Rich>{text({ ja: '画像あり', en: 'With an image' })}</Rich>
          </Heading>
          <ComponentPreview code='<Avatar alt="k8o" src="/k8o.jpg" />'>
            <Avatar alt="k8o" src="/k8o.jpg" />
          </ComponentPreview>
        </div>

        <div className={page.stack}>
          <Heading level="h3">
            <Rich>{text({ ja: 'サイズ', en: 'Sizes' })}</Rich>
          </Heading>
          <ComponentPreview
            code={`<Avatar name="Small" size="sm" />
<Avatar name="Medium" size="md" />
<Avatar name="Large" size="lg" />`}
          >
            <Avatar name="Small" size="sm" />
            <Avatar name="Medium" size="md" />
            <Avatar name="Large" size="lg" />
          </ComponentPreview>
        </div>
      </section>
      <Separator color="mute" />

      <section className={page.stack}>
        <Heading level="h2">
          <Rich>{propsTitle()}</Rich>
        </Heading>
        <PropsTable inherits={inheritsOf('Avatar')} items={propsOf('Avatar')} />
      </section>
    </div>
  );
}
